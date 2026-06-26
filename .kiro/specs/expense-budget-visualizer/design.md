# Design: Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a fully client-side single-page application (SPA) with no build step or backend. It runs directly in the browser from static files and is deployable on GitHub Pages.

The application lets users record personal expenses, view them in a scrollable list, track their total spending in real time, and visualize category distribution through a live pie chart. All state is kept in the browser's `localStorage` under a single JSON key.

The tech stack is intentionally minimal:

- **HTML** (`index.html`) — structural skeleton, already authored.
- **CSS** (`css/style.css`) — all visual rules, already authored.
- **JavaScript** (`js/app.js`) — all application logic, already authored.
- **Chart.js 4.4.3** — loaded via CDN; used only for pie-chart rendering.

Because the entire feature is already implemented, this design document serves as a forward reference for testing, maintenance, and future iterations.

---

## Architecture

The application follows a **unidirectional data-flow** pattern inside a single JS module:

```
User Action
    │
    ▼
Event Handler (form submit / delete click)
    │
    ▼
Validation (validateForm)
    │
    ▼
CRUD Operation (addTransaction / deleteTransaction)
    │  mutates `transactions[]`
    │  calls saveToStorage()
    ▼
renderAll()
    ├── renderTransactionList()
    ├── renderBalance()
    └── renderChart()
```

There is **no framework**, no virtual DOM, and no module bundler. All state lives in the module-level `transactions` array, which is the single source of truth at runtime. `localStorage` is the persistence layer.

### Key Design Decisions

| Decision | Rationale |
|---|---|
| Single JS file (`app.js`) | Keeps deployment simple; no bundler required |
| Whole-array re-render on every mutation | Simplest correct approach for small data sets |
| Chart.js CDN | No npm, no install step; works offline-first via browser cache |
| `id` generated with `Date.now() + Math.random()` | Sufficient uniqueness without a UUID library |
| Amounts stored as numbers, rounded to 2 decimal places | Prevents floating-point drift in running totals |

---

## Components and Interfaces

The application has no formal component boundaries (no framework), but functionally it is organised into these logical units:

### 1. Storage Module

| Function | Signature | Description |
|---|---|---|
| `loadFromStorage` | `() → Transaction[]` | Reads and JSON-parses the `localStorage` key; returns `[]` on missing or corrupt data |
| `saveToStorage` | `() → void` | Serialises `transactions[]` to JSON and writes it to `localStorage` |

### 2. Validation Module

| Function | Signature | Description |
|---|---|---|
| `clearErrors` | `() → void` | Clears all inline error messages and removes `input-error` CSS class |
| `validateForm` | `() → boolean` | Validates name (non-empty), amount (positive number), category (selected); populates error spans; returns validity |

### 3. Render Module

| Function | Signature | Description |
|---|---|---|
| `buildTransactionItem` | `(tx: Transaction) → HTMLLIElement` | Builds a list item DOM node for one transaction |
| `renderTransactionList` | `() → void` | Clears and rebuilds the `<ul>` from `transactions[]`, most-recent first |
| `renderBalance` | `() → void` | Sums all amounts and updates the `#totalBalance` text node |
| `renderChart` | `() → void` | Aggregates per-category totals; creates or updates the Chart.js pie chart |
| `renderAll` | `() → void` | Calls all three render functions in sequence |

### 4. CRUD Module

| Function | Signature | Description |
|---|---|---|
| `addTransaction` | `(name: string, amount: string, category: string) → void` | Creates a new `Transaction`, pushes to array, persists, re-renders |
| `deleteTransaction` | `(id: string) → void` | Filters the transaction out of the array, persists, re-renders |

### 5. Utility Functions

| Function | Description |
|---|---|
| `formatRupiah(amount)` | Formats a number as Indonesian Rupiah string using `toLocaleString('id-ID')` |
| `uid()` | Returns a short collision-resistant string ID |
| `escapeHtml(str)` | Escapes `& < > " '` to prevent XSS when injecting user input into `innerHTML` |

### DOM / HTML Interface

The JavaScript interacts with these fixed element IDs defined in `index.html`:

| ID | Type | Role |
|---|---|---|
| `transactionForm` | `<form>` | Listens for `submit` event |
| `itemName` | `<input type="text">` | Item name input |
| `amount` | `<input type="number">` | Amount input |
| `category` | `<select>` | Category dropdown |
| `nameError` / `amountError` / `categoryError` | `<span>` | Inline validation messages |
| `transactionList` | `<ul>` | Receives rendered `<li>` items |
| `emptyState` | `<p>` | Shown when list is empty |
| `totalBalance` | `<span>` | Displays formatted total |
| `spendingChart` | `<canvas>` | Chart.js rendering target |
| `chartEmpty` | `<p>` | Shown when no chart data exists |

---

## Data Models

### Transaction Object

```js
{
  id:       string,   // uid() — e.g. "lf2k3a8bxyz"
  name:     string,   // trimmed item name
  amount:   number,   // positive, rounded to 2 decimal places
  category: "Food" | "Transport" | "Fun"
}
```

### localStorage Schema

Key: `expense_visualizer_transactions`
Value: JSON-serialised `Transaction[]`

```json
[
  { "id": "lf2k3a8bxyz", "name": "Lunch",    "amount": 15000, "category": "Food" },
  { "id": "lf2k3b1abc", "name": "Bus ticket", "amount": 4000,  "category": "Transport" }
]
```

On parse error, the storage helper returns `[]` and the app starts with an empty state.

### Category Colour Mapping

```js
const CATEGORY_COLORS = {
  Food:      '#f97316',  // orange  (matches --color-food in CSS)
  Transport: '#3b82f6',  // blue    (matches --color-transport)
  Fun:       '#a855f7',  // purple  (matches --color-fun)
};
```

These colours are intentionally kept in sync between `app.js` and `style.css`.

### Chart Data Shape (passed to Chart.js)

```js
{
  labels:   string[],   // e.g. ["Food", "Transport"]
  datasets: [{
    data:            number[],   // per-category totals
    backgroundColor: string[],  // matching CATEGORY_COLORS entries
    borderColor:     '#ffffff',
    borderWidth:     2,
  }]
}
```

Only categories with `amount > 0` appear in `labels` and `data`.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Add transaction round-trip

*For any* valid transaction (non-empty name, positive amount, one of the three valid categories), after calling `addTransaction`, the transaction SHALL appear in the `transactions` array and the serialised `localStorage` value SHALL contain an entry matching that transaction's name, amount, and category.

**Validates: Requirements 1.2, 5.1**

---

### Property 2: Empty or whitespace fields reject submission

*For any* form submission where at least one of the required fields (name, amount, category) is empty or whitespace-only, the `validateForm` function SHALL return `false`, the `transactions` array SHALL remain unchanged (same length), and at least one error-message element SHALL contain a non-empty string.

**Validates: Requirements 1.3**

---

### Property 3: Non-positive amount rejects submission

*For any* amount value that is zero, negative, or non-numeric, the `validateForm` function SHALL return `false` when other fields are valid, the `transactions` array SHALL remain unchanged, and `amountError` SHALL contain a non-empty error string.

**Validates: Requirements 1.4**

---

### Property 4: Form resets after successful submission

*For any* valid transaction submission, after `addTransaction` is called and the form reset logic runs, the `itemName`, `amount`, and `category` inputs SHALL all hold their default empty/unselected values.

**Validates: Requirements 1.5**

---

### Property 5: Transaction list item contains required display fields

*For any* `Transaction` object, the DOM element produced by `buildTransactionItem` SHALL contain the item's name text, a currency-formatted amount string, and the category label.

**Validates: Requirements 2.1**

---

### Property 6: Delete transaction round-trip

*For any* non-empty `transactions` array and any transaction `t` within it, after calling `deleteTransaction(t.id)`: (a) `t` SHALL NOT appear in the `transactions` array, (b) the serialised `localStorage` value SHALL NOT contain `t.id`, and (c) the array length SHALL decrease by exactly one.

**Validates: Requirements 2.3, 5.2**

---

### Property 7: Persistence round-trip

*For any* array of valid `Transaction` objects written to `localStorage` under the storage key, calling `loadFromStorage()` SHALL return an array that is deeply equal to the original (same ids, names, amounts, and categories in the same order).

**Validates: Requirements 2.5, 5.3**

---

### Property 8: Balance equals sum of transactions

*For any* state of the `transactions` array (empty, one item, many items), the text content of `#totalBalance` after `renderBalance()` SHALL equal `formatRupiah` applied to the arithmetic sum of all `amount` values in the array.

**Validates: Requirements 3.2, 3.3, 3.4**

---

### Property 9: Chart data matches non-zero category totals

*For any* `transactions` array, after `renderChart()` executes: (a) every category label present in the chart SHALL have a corresponding data value equal to the sum of all transactions in that category, (b) categories whose total equals zero SHALL NOT appear in the chart labels, and (c) categories with a positive total SHALL appear in the chart labels.

**Validates: Requirements 4.1, 4.4**

---

## Error Handling

### Validation Errors

All validation is performed client-side inside `validateForm()` before any state mutation occurs. The strategy is fail-fast with inline feedback:

1. **Missing name** — `nameError` span is populated; `input-error` class added to the input.
2. **Missing amount** — `amountError` span is populated; `input-error` class added to the input.
3. **Non-positive or non-numeric amount** — same as above with the message "Amount must be a positive number."
4. **No category selected** — `categoryError` span is populated; `input-error` class added to the select.

Multiple errors can be shown simultaneously. Errors are cleared on the next form submission attempt via `clearErrors()`.

### localStorage Errors

`loadFromStorage()` wraps the `JSON.parse` call in a `try/catch`. If the stored value is missing, null, or corrupt JSON, the function returns an empty array `[]` and the app starts fresh. `saveToStorage()` does not currently catch errors; `localStorage` write errors (e.g., quota exceeded) are silently ignored. If the app is extended, a `try/catch` should be added to `saveToStorage()` with a user-facing notification.

### Chart.js Errors

If `Chart.js` fails to load from CDN (offline, blocked), the `spendingChart` canvas will remain blank. The application continues to function without the chart — transactions, the list, and the balance still work. No explicit error state is shown for the chart CDN failure; this is an acceptable trade-off for a static-site deployment.

### XSS Prevention

User-supplied strings (transaction names) are never inserted into `innerHTML` without first passing through `escapeHtml()`, which escapes `& < > " '`. This prevents stored XSS from user-provided data.

---

## Testing Strategy

### PBT Applicability Assessment

This feature contains pure functions (`validateForm`, `buildTransactionItem`, `loadFromStorage`, `formatRupiah`, `renderBalance` logic, chart aggregation logic) with clear input/output behaviour and meaningful input variation. Property-based testing **is applicable** for the core logic layer. The rendering and localStorage integration tests use example-based tests.

### Property-Based Testing

**Library**: [fast-check](https://fast-check.dev/) (JavaScript, runs in Node.js; no build step needed — can be run via `npx fast-check` or in a test harness like Vitest/Jest).

Each property test must run a **minimum of 100 iterations**.

Tag format for each test:
```
// Feature: expense-budget-visualizer, Property N: <property_text>
```

| Property | Function under test | Generator inputs |
|---|---|---|
| P1: Add round-trip | `addTransaction` + `loadFromStorage` | `fc.string({ minLength: 1 })`, `fc.float({ min: 0.01, max: 1_000_000 })`, `fc.constantFrom('Food','Transport','Fun')` |
| P2: Empty fields reject | `validateForm` | `fc.tuple(fc.string(), fc.string(), fc.string())` with at least one empty/whitespace value |
| P3: Non-positive amount rejects | `validateForm` | `fc.oneof(fc.constant(0), fc.float({ max: -0.01 }), fc.constant('abc'))` |
| P4: Form reset | `addTransaction` + DOM reset | Same generators as P1 |
| P5: List item rendering | `buildTransactionItem` | Full `Transaction` arbitrary |
| P6: Delete round-trip | `deleteTransaction` + `loadFromStorage` | Array of transactions + pick-one index |
| P7: Persistence round-trip | `loadFromStorage` | Array of valid `Transaction` arbitraries |
| P8: Balance sum | `renderBalance` | Array of positive amounts |
| P9: Chart data | `renderChart` aggregation | Arbitrary transaction arrays with varied category distributions |

### Unit / Example-Based Tests

Unit tests cover specific examples and edge cases not well-served by randomisation:

- **Empty list empty state**: after deleting the last transaction, `#emptyState` is visible and `#transactionList` is empty.
- **Currency formatting**: `formatRupiah(15000)` returns `'Rp 15.000'`; `formatRupiah(0)` returns `'Rp 0'`.
- **XSS escaping**: `escapeHtml('<script>alert(1)</script>')` returns `'&lt;script&gt;alert(1)&lt;/script&gt;'`.
- **UID uniqueness**: calling `uid()` twice in rapid succession returns different strings.
- **localStorage corrupt data**: inserting `'not-json'` into the storage key then calling `loadFromStorage()` returns `[]`.
- **Chart empty state**: when `transactions` is empty, `#chartEmpty` is visible and `#chartWrapper` has the `hidden` class.

### Smoke Tests

Manual / one-time checks:
- Open `index.html` directly in Chrome, Firefox, Edge, and Safari — verify the page loads and all three form fields are present.
- Confirm `index.html` references a Chart.js CDN `<script>` tag.
- Confirm only `css/style.css` and `js/app.js` exist (no bundled output files).
- Confirm the page works with no internet connection (all JS logic is local; Chart.js may not render if not cached).

### Test Organisation

```
tests/
├── unit/
│   ├── formatting.test.js     ← formatRupiah, escapeHtml, uid
│   ├── validation.test.js     ← validateForm unit examples
│   └── storage.test.js        ← loadFromStorage corrupt-data example
└── property/
    ├── add-transaction.test.js   ← P1, P4
    ├── validation.test.js        ← P2, P3
    ├── rendering.test.js         ← P5
    ├── delete-transaction.test.js ← P6
    ├── persistence.test.js        ← P7
    ├── balance.test.js            ← P8
    └── chart.test.js              ← P9
```

> **Note**: Because the application has no build step, test files can be run via a lightweight test runner (e.g., `vitest --run` or `jest`) invoked with `npx` — no `package.json` changes are required to the production app.
