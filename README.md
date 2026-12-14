# ClearSpend — Personal Expense Tracker

A responsive, browser-based expense tracker built using **HTML, CSS, and vanilla JavaScript**. No backend, subscriptions, or API keys required.

## Features
- Add income and expense transactions with a date and category
- Automatically calculate income, expenses, and balance
- Visualize spending by category
- Search and filter transactions
- Delete transactions with confirmation
- Export transactions as CSV
- Save transactions locally with `localStorage`
- Responsive layout for mobile and desktop

## Getting started
1. Download or clone this repository.
2. Open `index.html` in your browser.
3. Add your first transaction.

For a local development server, use VS Code's Live Server extension or `python -m http.server 8000` in this folder, then open `http://localhost:8000`.

## Project structure
- `index.html` — page structure and form elements
- `styles.css` — layout, colors, responsive design
- `app.js` — application logic, rendering, storage, export

## What I learned
- DOM manipulation and event listeners
- Form validation and array methods (`filter`, `reduce`, `sort`)
- Browser localStorage and JSON
- Responsive CSS Grid and Flexbox
- CSV generation and safe DOM rendering

## Customization
The app defaults to USD. To display Sri Lankan rupees, change `const CURRENCY = 'USD';` to `const CURRENCY = 'LKR';` in `app.js`.

## Limitations and future improvements
- Data is stored **only in the current browser**. Clearing browser data removes it; use CSV export for backups.
- No cloud synchronization or user accounts.
- Next improvements: monthly budget goals, edit transaction, unit tests, import/export backup.

## License
MIT — see `LICENSE`.
