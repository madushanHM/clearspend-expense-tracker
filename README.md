# ClearSpend — Personal Expense Tracker

A responsive, browser-based personal finance tracker built with **HTML, CSS, and vanilla JavaScript**. Track income, expenses, budgets, and spending trends without creating an account or using a backend.

**[Try the live app](https://madushanhm.github.io/clearspend-expense-tracker/)**

## Features

- Add, edit, and delete income and expense transactions
- View current balance, total income, and total expenses
- Search and filter transactions
- Create and remove custom categories without deleting historical transactions
- Visualize expenses by category and over the past six months
- Set a monthly spending budget with a progress indicator
- Switch between light mode and a pure-black OLED dark mode
- Select from nine display currencies: USD, LKR, EUR, GBP, INR, SGD, AUD, CAD, and JPY
- Export transactions to CSV
- Download a JSON backup and restore transactions, categories, budget, and display currency
- Use a responsive interface on mobile and desktop

> **Currency note:** Changing the display currency changes symbols and number formatting; it does not convert amounts using live exchange rates.

## Live demo

https://madushanhm.github.io/clearspend-expense-tracker/

## Tech stack

| Technology | Usage |
| --- | --- |
| HTML5 | Semantic page structure, forms, and tables |
| CSS3 | Responsive layout, charts, and light/OLED-black themes |
| Vanilla JavaScript | Application state, event handling, validation, and rendering |
| Web Storage API | Persistent browser-local data and preferences |
| Intl.NumberFormat | Locale-aware currency formatting |
| Blob and File APIs | CSV export and JSON backup/restore |
| GitHub Pages | Static site hosting |

No framework, paid API, backend, or build step is required.

## Run locally

1. Clone or download this repository.
2. Open `index.html` in a modern browser.

For local development, you can also start a static server from the project folder:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## How to use

1. Select a display currency if you prefer something other than USD.
2. Enter a description, amount, transaction type, category, and date.
3. Add the transaction to update the totals and charts.
4. Set a monthly budget to track your spending.
5. Search, filter, edit, or delete transactions as needed.
6. Use **Download backup** to save a JSON copy before clearing browser data or moving devices.
7. Use **Choose backup file** to restore that copy. **Restoring replaces existing transactions, categories, budget, and display currency in the current browser.**

## Project structure

```text
clearspend-expense-tracker/
├── index.html    # UI and form structure
├── styles.css    # Responsive styles and themes
├── app.js        # State, validation, rendering, and import/export
├── README.md     # Project documentation
└── LICENSE       # MIT license
```

## Data and privacy

ClearSpend is a client-side application. Transactions and settings are stored in the current browser's `localStorage`, not sent to a ClearSpend server.

- Data does **not** automatically sync across devices or browsers.
- Clearing site data or using private browsing may remove saved information.
- Keep a JSON backup if you want to preserve or move your data.
- CSV export contains transaction records; JSON backup additionally preserves custom categories, budget, and currency settings.
- Backups contain financial information, so store them securely.

## Testing

The interface has been manually checked on Android for currency selection, custom categories, JSON backup/restore, and OLED-black appearance. These checks are not a substitute for automated or cross-browser testing.

Recommended regression checks before each release:

- Add, edit, and delete both income and expense transactions.
- Confirm balance, category chart, and six-month totals update correctly.
- Check search and type filtering.
- Save and reload the budget, theme, currency, and custom categories.
- Export CSV and back up/restore JSON.
- Test narrow mobile layouts and desktop layouts.
- Verify invalid input and canceled restore do not overwrite saved data.

## Limitations

- No user accounts, cloud synchronization, or multi-device live sync.
- Currency selection is **display formatting only**, not currency conversion.
- Data is local to each browser unless manually backed up.
- Automated browser test coverage is not yet included.

## Learning outcomes

This project demonstrates DOM manipulation, event handling, form validation, array methods, data visualization with HTML/CSS, responsive layouts, local persistence, file handling, and iterative feature development.

## License

MIT — see [LICENSE](LICENSE).
