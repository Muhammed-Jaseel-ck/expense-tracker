# FlowLedger — Redux Expense Tracker

A React + JavaScript income and expense tracker built with Redux Toolkit (`@reduxjs/toolkit` and `react-redux`).

## Features
- **Current Balance Overview**: Live overall balance, total income, total expenses, and expense ratio.
- **Multiple Income Sources**: Record income by source (`Work / Salary`, `Gift`, `Freelance`, `Bonus`, `Investment`, `Refund / Cashback`, or custom `Other Income`).
- **Expense Tracking**: Log categorized expenses (`Food & Dining`, `Housing & Rent`, `Transport`, `Shopping`, `Bills & Utilities`, `Health`, `Entertainment`, `Other Expense`).
- **Date Entry & Day Check**: Choose any date when adding entries and inspect any specific day (`All Days`, `Today`, `Yesterday`, date picker, or active day chips) with a dedicated day summary.
- **Delete & Undo**: Delete any transaction with one click and undo accidental removals, with `localStorage` persistence.
- **Installable PWA**: Works offline with a service worker (`vite-plugin-pwa`) and can be installed as a standalone app from Chrome, Edge, or mobile browsers.

## Scripts
- `npm run dev` — Start local development server
- `npm test` — Run Vitest unit and integration tests
- `npm run lint` — Run Oxlint checks
- `npm run build` — Build production bundle
