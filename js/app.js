/**
 * Expense & Budget Visualizer
 * app.js — Vanilla JavaScript, no frameworks
 * Data persisted via localStorage
 */

'use strict';

// ============================================================
// Constants
// ============================================================
const STORAGE_KEY = 'expense_visualizer_transactions';

const CATEGORY_COLORS = {
  Food:      '#f97316',
  Transport: '#3b82f6',
  Fun:       '#a855f7',
};

// ============================================================
// State
// ============================================================
let transactions = [];   // Array of { id, name, amount, category }
let chartInstance = null; // Chart.js instance

// ============================================================
// DOM references
// ============================================================
const form            = document.getElementById('transactionForm');
const itemNameInput   = document.getElementById('itemName');
const amountInput     = document.getElementById('amount');
const categorySelect  = document.getElementById('category');
const nameError       = document.getElementById('nameError');
const amountError     = document.getElementById('amountError');
const categoryError   = document.getElementById('categoryError');
const transactionList = document.getElementById('transactionList');
const emptyState      = document.getElementById('emptyState');
const totalBalance    = document.getElementById('totalBalance');
const chartCanvas     = document.getElementById('spendingChart');
const chartEmpty      = document.getElementById('chartEmpty');
const chartWrapper    = chartCanvas.parentElement; // .chart-wrapper

// ============================================================
// Local Storage helpers
// ============================================================

/** Load transactions array from localStorage. Returns [] on parse error. */
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Persist current transactions array to localStorage. */
function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// ============================================================
// Formatting helpers
// ============================================================

/** Format a number as Indonesian Rupiah string (e.g. Rp 15.000) */
function formatRupiah(amount) {
  return 'Rp ' + Number(amount).toLocaleString('id-ID');
}

/** Generate a simple unique id. */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// ============================================================
// Validation
// ============================================================

/** Clear all inline error messages and error styles. */
function clearErrors() {
  nameError.textContent     = '';
  amountError.textContent   = '';
  categoryError.textContent = '';
  itemNameInput.classList.remove('input-error');
  amountInput.classList.remove('input-error');
  categorySelect.classList.remove('input-error');
}

/**
 * Validate the form fields.
 * Returns true when all fields are valid; false otherwise.
 * Side-effect: populates error message spans.
 */
function validateForm() {
  clearErrors();
  let valid = true;

  const name   = itemNameInput.value.trim();
  const amount = amountInput.value.trim();
  const cat    = categorySelect.value;

  if (!name) {
    nameError.textContent = 'Item name is required.';
    itemNameInput.classList.add('input-error');
    valid = false;
  }

  if (!amount) {
    amountError.textContent = 'Amount is required.';
    amountInput.classList.add('input-error');
    valid = false;
  } else if (isNaN(Number(amount)) || Number(amount) <= 0) {
    amountError.textContent = 'Amount must be a positive number.';
    amountInput.classList.add('input-error');
    valid = false;
  }

  if (!cat) {
    categoryError.textContent = 'Please select a category.';
    categorySelect.classList.add('input-error');
    valid = false;
  }

  return valid;
}

// ============================================================
// Render helpers
// ============================================================

/** Build and return a <li> element for one transaction. */
function buildTransactionItem(tx) {
  const li = document.createElement('li');
  li.className    = 'transaction-item';
  li.dataset.id   = tx.id;

  li.innerHTML = `
    <span class="category-dot ${tx.category}"></span>
    <div class="transaction-info">
      <div class="transaction-name">${escapeHtml(tx.name)}</div>
      <div class="transaction-category">${tx.category}</div>
    </div>
    <span class="transaction-amount">${formatRupiah(tx.amount)}</span>
    <button class="btn-delete" aria-label="Delete ${escapeHtml(tx.name)}" title="Delete">✕</button>
  `;

  // Attach delete handler
  li.querySelector('.btn-delete').addEventListener('click', () => {
    deleteTransaction(tx.id);
  });

  return li;
}

/** Escape special HTML characters to prevent XSS. */
function escapeHtml(str) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(str).replace(/[&<>"']/g, (ch) => map[ch]);
}

/** Re-render the full transaction list from the transactions array. */
function renderTransactionList() {
  transactionList.innerHTML = '';

  if (transactions.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  // Display most-recent first
  [...transactions].reverse().forEach((tx) => {
    transactionList.appendChild(buildTransactionItem(tx));
  });
}

/** Recalculate and update the total balance display. */
function renderBalance() {
  const total = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  totalBalance.textContent = formatRupiah(total);
}

/** Build or update the Chart.js pie chart. */
function renderChart() {
  // Aggregate totals per category
  const totals = { Food: 0, Transport: 0, Fun: 0 };
  transactions.forEach((tx) => {
    totals[tx.category] = (totals[tx.category] || 0) + tx.amount;
  });

  // Filter out zero-spend categories
  const labels  = Object.keys(totals).filter((k) => totals[k] > 0);
  const data    = labels.map((k) => totals[k]);
  const colors  = labels.map((k) => CATEGORY_COLORS[k]);

  const hasData = data.length > 0;
  chartWrapper.classList.toggle('hidden', !hasData);
  chartEmpty.classList.toggle('hidden', hasData);

  if (!hasData) {
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
    return;
  }

  if (chartInstance) {
    // Update existing chart
    chartInstance.data.labels          = labels;
    chartInstance.data.datasets[0].data   = data;
    chartInstance.data.datasets[0].backgroundColor = colors;
    chartInstance.update();
  } else {
    // Create new chart
    chartInstance = new Chart(chartCanvas, {
      type: 'pie',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderColor: '#ffffff',
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 16,
              font: { size: 13 },
              usePointStyle: true,
              pointStyleWidth: 10,
            },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const val = ctx.parsed;
                const ttl = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = ttl > 0 ? ((val / ttl) * 100).toFixed(1) : 0;
                return ` ${formatRupiah(val)}  (${pct}%)`;
              },
            },
          },
        },
      },
    });
  }
}

/** Master render: update list, balance, and chart. */
function renderAll() {
  renderTransactionList();
  renderBalance();
  renderChart();
}

// ============================================================
// CRUD operations
// ============================================================

/** Add a new transaction. */
function addTransaction(name, amount, category) {
  const tx = {
    id:       uid(),
    name:     name.trim(),
    amount:   Math.round(Number(amount) * 100) / 100,
    category,
  };
  transactions.push(tx);
  saveToStorage();
  renderAll();
}

/** Delete a transaction by id. */
function deleteTransaction(id) {
  transactions = transactions.filter((tx) => tx.id !== id);
  saveToStorage();
  renderAll();
}

// ============================================================
// Event listeners
// ============================================================

form.addEventListener('submit', (e) => {
  e.preventDefault();

  if (!validateForm()) return;

  addTransaction(
    itemNameInput.value,
    amountInput.value,
    categorySelect.value
  );

  // Reset form
  form.reset();
  clearErrors();
});

// ============================================================
// Init
// ============================================================
(function init() {
  transactions = loadFromStorage();
  renderAll();
}());
