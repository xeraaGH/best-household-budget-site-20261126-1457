# Hearth & Ledger — The Marlowe Family Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/xeraaGH/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/xeraaGH/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

A household budget site for the fictional Marlowe family (Dana, Priya & June, Portland, Oregon) for November 2026 — built for the make.fun bounty [Make the best household budget site](https://make.fun/c/best-household-budget-site-20261126-1457).

## What it does

- **Dashboard** — November at a glance: $6,850 income, $4,021.73 spending, $2,828.27 remaining, a 41.3% savings rate, category breakdown bars, upcoming bills and recent transactions.
- **Transactions** — all 29 seeded November transactions (salary, mortgage, groceries, utilities, school, dining…). Add income or expense, edit and delete, filter by month and category, search by note, running balance. Persists in localStorage, with a Reset demo data button.
- **Budgets** — a monthly limit per category (Groceries $900, Dining $320, Transport $260, Utilities $410, Housing $1,850, Fun $200, Kids $350, Health $180) with progress bars, spent-vs-limit, over-budget warnings, and editable limits.
- **Bills** — eight recurring bills with due dates and amounts, next-due ordering, and a paid/unpaid toggle that updates the dashboard.
- **Goals** — savings goals with progress (Emergency fund $5,000 of $8,000; Family trip $1,240 of $2,000; New fridge $430 of $900) and add-to-goal.
- **Reports** — October vs November comparison by category, top spending categories, a weekly spending SVG bar chart, biggest transactions, and a plain-English insight line computed from the data.

## How to run

No build step, no network requests, no external fonts, images or libraries — everything is static files under `app/`.

```sh
node serve.ts
# open http://localhost:8080
```

Or serve `app/` with any static HTTP server. The site works on desktop and on a phone (single-column layout under ~700px).

## Layout

- `app/index.html` — page shell, navigation, footer
- `app/style.css` — warm deep-green / cream / amber design
- `app/data.js` — the Marlowe family's seed data for November 2026 (plus October for comparison)
- `app/main.js` — hash router, views, and all interactions
- `main.ts` — hand-in program: copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `serve.ts` — tiny static server for local development
- `screenshots/` — renders of the site in a browser
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged

## License

MIT — see `LICENSE`.
