[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/lindltaylor55-hash/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/lindltaylor55-hash/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# The Harlow Household Budget

A working household budget site for a fictional family of four — the Harlows — tracking November 2026. It is a plain static site: no server, no accounts, no tracking, and no network requests. Everything runs in the browser, and every edit is saved in localStorage on the device.

## What it does

- **Dashboard** — income vs spending, savings rate, budget health, upcoming bills, recent transactions, and a spending-by-category chart.
- **Transactions** — the full list with add, edit and delete, a category filter and search. Totals everywhere update as you change things.
- **Budgets** — a monthly limit per category with progress bars, remaining amounts, and limits you can change.
- **Goals** — savings goals with progress and a way to add funds.
- **Bills** — recurring bills with due days and paid/unpaid toggles.
- **Reports** — spending by category (a donut chart and a ranked list) and a six-month income-vs-spending bar chart, both drawn on canvas.
- **Planner** — a 50/30/20 split calculator and an emergency-fund calculator with live answers.

The figures are real seed data for November 2026: $7,650 of household income, 28 transactions, 12 category budgets, 4 savings goals and 8 recurring bills. A reset button in the footer restores the starting figures.

## Run it

Serve the `app/` folder with any static server and open it in a browser:

```sh
node serve.ts
```

Then open `http://localhost:8080`. Or serve `app/` with any other static file server — the site has no build step and makes no network requests, so it works offline too.

## Layout

- `app/index.html` — the page shell, header, navigation and footer.
- `app/main.js` — the hash router: one route per page.
- `app/views.js` — one render function per page, plus each page's controls.
- `app/data.js` — the seed figures: categories, income, transactions, budgets, goals and bills.
- `app/store.js` — localStorage persistence and the totals every page needs.
- `app/charts.js` — the canvas donut and bar charts, drawn by hand.
- `app/planner.js` — the 50/30/20 and emergency-fund calculators.
- `app/styles.css` — the whole look: warm paper, deep green, one-column on a phone.
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the output directory and writes `dossier.json`.
- `screenshots/` — renders of the site running in a browser (dashboard, budgets, and a phone view).
