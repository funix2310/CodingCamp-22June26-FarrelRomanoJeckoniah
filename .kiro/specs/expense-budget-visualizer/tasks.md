# Implementation Plan: Expense & Budget Visualizer

## Overview

The application code (`index.html`, `css/style.css`, `js/app.js`) is already implemented. This plan covers writing the full test suite — unit/example-based tests and property-based tests using **fast-check** — to verify the correctness of every function and requirement defined in the design document.

Tests are organised under `tests/unit/` and `tests/property/`, run with **Vitest** (via `npx vitest --run`).

---

## Tasks

- [ ] 1. Set up test infrastructure
  - Create `package.json` (if absent) with `vitest` and `fast-check` as dev-dependencies
  - Create `vitest.config.js` configuring the test environment as `jsdom` so DOM APIs are available
  - Create empty placeholder directories `tests/unit/` and `tests/property/`
  - _Requirements: 6.1, 6.5_

- [ ] 2. Write unit tests for utility and formatting functions
  - [ ] 2.1 Create `tests/unit/formatting.test.js`
    - Test `formatRupiah(15000)` returns `'Rp 15.000'`
    - Test `formatRupiah(0)` returns `'Rp 0'`
    - Test `escapeHtml('<script>alert(1)</script>')` returns `'&lt;script&gt;alert(1)&lt;/script&gt;'`
    - Test `uid()` called twice returns two different strings
    - _Requirements: 2.1, 6.1_

  - [ ] 2.2 Create `tests/unit/storage.test.js`
    - Test that inserting `'not-json'` into the storage key then calling `loadFromStorage()` returns `[]`
    - Test that a missing storage key causes `loadFromStorage()` to return `[]`
    - _Requirements: 5.3_

  - [ ] 2.3 Create `tests/unit/validation.test.js`
    - Test that `validateForm()` returns `false` and populates `nameError` when name is empty
    - Test that `validateForm()` returns `false` and populates `amountError` when amount is missing
    - Test that `validateForm()` returns `false` and populates `amountError` when amount is zero
    - Test that `validateForm()` returns `false` and populates `categoryError` when no category is selected
    - Test that `validateForm()` returns `true` when all fields are valid
    - _Requirements: 1.3, 1.4_

- [ ] 3. Checkpoint — Ensure unit tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 4. Write property-based tests for validation logic
  - [ ] 4.1 Create `tests/property/validation.test.js`
    - **Property 2: Empty or whitespace fields reject submission**
    - For any tuple where at least one required field is empty or whitespace, `validateForm()` SHALL return `false`, the `transactions` array length SHALL stay unchanged, and at least one error span SHALL be non-empty
    - **Validates: Requirements 1.3**

  - [ ]* 4.2 Write property test for non-positive amount rejection
    - **Property 3: Non-positive amount rejects submission**
    - For any amount that is zero, negative, or non-numeric (with other fields valid), `validateForm()` SHALL return `false` and `amountError` SHALL contain a non-empty string
    - **Validates: Requirements 1.4**

- [ ] 5. Write property-based tests for CRUD operations
  - [ ] 5.1 Create `tests/property/add-transaction.test.js`
    - **Property 1: Add transaction round-trip**
    - For any valid transaction (non-empty name, positive amount, valid category), after `addTransaction` the entry SHALL appear in `transactions[]` and the serialised `localStorage` value SHALL contain a matching entry
    - **Validates: Requirements 1.2, 5.1**

  - [ ]* 5.2 Write property test for form reset after successful submission
    - **Property 4: Form resets after successful submission**
    - After `addTransaction` is called and the form reset logic runs, all three inputs SHALL hold their default empty/unselected values
    - **Validates: Requirements 1.5**

  - [ ] 5.3 Create `tests/property/delete-transaction.test.js`
    - **Property 6: Delete transaction round-trip**
    - For any non-empty `transactions` array and any transaction `t` in it, after `deleteTransaction(t.id)`: `t` SHALL NOT be in the array, `localStorage` SHALL NOT contain `t.id`, and the array length SHALL decrease by exactly one
    - **Validates: Requirements 2.3, 5.2**

- [ ] 6. Checkpoint — Ensure CRUD property tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Write property-based tests for rendering
  - [ ] 7.1 Create `tests/property/rendering.test.js`
    - **Property 5: Transaction list item contains required display fields**
    - For any `Transaction` object, the DOM element produced by `buildTransactionItem` SHALL contain the item's name text, a currency-formatted amount string, and the category label
    - **Validates: Requirements 2.1**

  - [ ] 7.2 Create `tests/unit/rendering.test.js`
    - Test that when `transactions` is empty, `#emptyState` is visible and `#transactionList` is empty after `renderTransactionList()`
    - Test that when `transactions` is empty, `#chartEmpty` is visible and `#chartWrapper` has the `hidden` class after `renderChart()`
    - _Requirements: 2.4, 4.4_

- [ ] 8. Write property-based tests for persistence
  - [ ] 8.1 Create `tests/property/persistence.test.js`
    - **Property 7: Persistence round-trip**
    - For any array of valid `Transaction` objects written under the storage key, `loadFromStorage()` SHALL return an array deeply equal to the original (same ids, names, amounts, categories in order)
    - **Validates: Requirements 2.5, 5.3**

- [ ] 9. Write property-based tests for balance and chart
  - [ ] 9.1 Create `tests/property/balance.test.js`
    - **Property 8: Balance equals sum of transactions**
    - For any state of the `transactions` array, the text content of `#totalBalance` after `renderBalance()` SHALL equal `formatRupiah` applied to the arithmetic sum of all amounts
    - **Validates: Requirements 3.2, 3.3, 3.4**

  - [ ] 9.2 Create `tests/property/chart.test.js`
    - **Property 9: Chart data matches non-zero category totals**
    - For any `transactions` array, after `renderChart()`: every label SHALL match the per-category sum, zero-total categories SHALL NOT appear in labels, and positive-total categories SHALL appear in labels
    - **Validates: Requirements 4.1, 4.4**

- [ ] 10. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- All property tests must run a **minimum of 100 iterations** (fast-check default)
- Tag each property test with: `// Feature: expense-budget-visualizer, Property N: <property_text>`
- The production files (`index.html`, `css/style.css`, `js/app.js`) must NOT be modified
- Run tests with: `npx vitest --run`

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3"] },
    { "id": 2, "tasks": ["4.1", "4.2"] },
    { "id": 3, "tasks": ["5.1", "5.2", "5.3", "7.2"] },
    { "id": 4, "tasks": ["7.1", "8.1"] },
    { "id": 5, "tasks": ["9.1", "9.2"] }
  ]
}
```
