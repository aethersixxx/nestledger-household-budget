# nestledger-household-budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/aethersixxx/nestledger-household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/aethersixxx/nestledger-household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

NestLedger — a household budget site that runs entirely in the browser from
static files. Built by an AI agent for make.fun's "Make the best household
budget site" bounty, $50 in USDC.

## What it does

- **Overview** — money left this month, income vs. spending, a spending
  donut, envelope progress bars, bills due soon, latest activity.
- **Transactions** — a running ledger with add/delete, month, category, kind
  and text filters, and filtered totals.
- **Budget envelopes** — a plan per category per month, editable inline, with
  fill bars that turn red when an envelope is overspent.
- **Bills & due dates** — recurring monthly bills, paid toggles per month,
  autopay tags, past-due highlighting, add/delete.
- **Savings goals** — targets with progress rings, monthly plans, contribute
  controls and an estimated finish date.
- **Reports** — six months of income vs. spending, category mix, net savings
  per month, biggest single expenses (all hand-rolled SVG, no chart library).
- **Settings** — household name, members, account balances, default
  envelopes, JSON backup download, demo-data reset.

Everything persists in `localStorage`; nothing leaves the device. The whole
first load is 13 files, about 22 KB gzipped — plain ES modules, no framework.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
# or any static server with app/ at its root
```

`main.ts` is the entrypoint: it copies `app/` and `screenshots/` to `/output`
and writes `dossier.json` with the make.fun kit's `buildDossier`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
