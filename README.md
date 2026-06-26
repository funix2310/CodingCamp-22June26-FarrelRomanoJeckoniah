# 💰 Expense & Budget Visualizer

A simple, clean client-side web app to track your personal expenses. Built with pure HTML, CSS, and Vanilla JavaScript — no frameworks, no backend.

## Features

- **Add Transactions** — Enter an item name, amount, and category (Food, Transport, Fun)
- **Input Validation** — All fields are required; amount must be a positive number
- **Transaction List** — Scrollable list showing name, amount, and category with delete support
- **Total Balance** — Automatically updates as you add or remove transactions
- **Pie Chart** — Live spending distribution by category using Chart.js
- **Persistent Storage** — All data saved to browser Local Storage; survives page refreshes

## Tech Stack

| Layer       | Technology              |
|-------------|-------------------------|
| Structure   | HTML5                   |
| Styling     | CSS3 (custom properties, grid, flexbox) |
| Logic       | Vanilla JavaScript (ES6+) |
| Charts      | Chart.js 4 (CDN)        |
| Storage     | Browser localStorage    |

## Project Structure

```
expense-budget-visualizer/
├── index.html        # Main HTML file
├── css/
│   └── style.css     # All styles (single file)
├── js/
│   └── app.js        # All JavaScript logic (single file)
└── README.md
```

## How to Run

1. Clone or download the repository
2. Open `index.html` in any modern browser
3. No build step or server required

## Deployment (GitHub Pages)

1. Push the project to a GitHub repository
2. Go to **Settings → Pages**
3. Set source to `main` branch, `/ (root)` folder
4. Your app will be live at `https://<username>.github.io/<repo-name>/`

## Browser Compatibility

Works in all modern browsers: Chrome, Firefox, Edge, Safari.

---

*Built for CodingCamp — June 2026*
