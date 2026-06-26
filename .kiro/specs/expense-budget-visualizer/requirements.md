# Requirements: Expense & Budget Visualizer

## Introduction

The Expense & Budget Visualizer is a client-side web application that allows users to track their personal expenses by category. It provides a simple input form, a scrollable transaction list, a running total balance, and a live pie chart showing spending distribution. All data is stored in the browser's Local Storage with no backend required.

## Glossary

- **Transaction**: A single expense entry consisting of a name, amount, and category.
- **Category**: One of three predefined spending types — Food, Transport, or Fun.
- **Total Balance**: The sum of all transaction amounts currently stored.
- **Pie Chart**: A circular chart showing each category's share of total spending.
- **Local Storage**: Browser-native key-value storage that persists data between sessions.

---

## Requirements

### Requirement 1: Input Form

**User Story:** As a user, I want to enter expense details through a form, so that I can record my transactions quickly and accurately.

#### Acceptance Criteria

1. WHEN the page loads, THEN the form SHALL display three fields: Item Name (text), Amount (number), and Category (dropdown with options: Food, Transport, Fun).
2. WHEN the user submits the form with all fields filled, THEN the system SHALL add the transaction to the list and persist it to Local Storage.
3. WHEN the user submits the form with one or more empty fields, THEN the system SHALL display a validation error and SHALL NOT add the transaction.
4. WHEN the user submits the form with a non-positive number in the Amount field, THEN the system SHALL display a validation error and SHALL NOT add the transaction.
5. AFTER a successful submission, THEN the form SHALL reset all fields to their default/empty state.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see a scrollable list of all my expenses, so that I can review what I have spent.

#### Acceptance Criteria

1. WHEN transactions exist, THEN the transaction list SHALL display each item showing its name, amount (formatted as currency), and category.
2. WHEN the number of transactions exceeds the visible area, THEN the list container SHALL be scrollable.
3. WHEN the user clicks the delete button on a transaction, THEN that transaction SHALL be removed from the list and from Local Storage.
4. WHEN all transactions are deleted, THEN the list SHALL display an empty state message (e.g., "No transactions yet").
5. WHEN the page is refreshed, THEN the transaction list SHALL reload all previously saved transactions from Local Storage.

---

### Requirement 3: Total Balance

**User Story:** As a user, I want to see my total spending at a glance, so that I know how much I have spent overall.

#### Acceptance Criteria

1. WHEN the page loads, THEN the total balance SHALL be displayed prominently at the top of the page.
2. WHEN a new transaction is added, THEN the total balance SHALL automatically update to reflect the new sum.
3. WHEN a transaction is deleted, THEN the total balance SHALL automatically update to reflect the new sum.
4. WHEN there are no transactions, THEN the total balance SHALL display as 0 (or equivalent formatted zero).

---

### Requirement 4: Visual Pie Chart

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. WHEN transactions exist, THEN the pie chart SHALL display each category (Food, Transport, Fun) as a proportional slice based on the total amount spent in that category.
2. WHEN a new transaction is added, THEN the pie chart SHALL automatically update without requiring a page reload.
3. WHEN a transaction is deleted, THEN the pie chart SHALL automatically update to reflect the new distribution.
4. WHEN a category has zero spending, THEN that category's slice SHALL NOT appear in the chart.
5. THE chart SHALL use distinct colors for each category and include a legend.

---

### Requirement 5: Data Persistence

**User Story:** As a user, I want my expense data to be saved between sessions, so that I do not lose my records when I close the browser.

#### Acceptance Criteria

1. WHEN a transaction is added, THEN it SHALL be saved to the browser's Local Storage immediately.
2. WHEN a transaction is deleted, THEN it SHALL be removed from Local Storage immediately.
3. WHEN the page is loaded or refreshed, THEN all data SHALL be read from Local Storage and rendered in the UI.

---

### Requirement 6: Technical & Structural Constraints

**User Story:** As a developer, I want the project to follow specific structural and technology rules, so that the codebase remains clean, simple, and deployable via GitHub Pages.

#### Acceptance Criteria

1. THE application SHALL be built using only HTML, CSS, and Vanilla JavaScript — no frontend frameworks (React, Vue, Angular, etc.).
2. THE project SHALL contain exactly one CSS file located at `css/style.css`.
3. THE project SHALL contain exactly one JavaScript file located at `js/app.js`.
4. THE application SHALL function correctly in Chrome, Firefox, Edge, and Safari (latest versions).
5. THE application SHALL require no backend server and no build step to run.
6. Chart rendering SHALL use Chart.js loaded via CDN.
