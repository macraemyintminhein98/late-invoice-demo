# late-invoice-demo

Demo app for an **Automated Late-Invoice Follow-Up / AR Recovery** service for trade contractors and small B2B firms: read a business's unpaid invoices and chase each one politely until it is paid.

Static Vite + React + TypeScript. Runs entirely in the browser on bundled **sample data** — no backend, no network calls, no analytics, no API keys. Reminder drafts are only displayed with a Copy button; **nothing is ever sent**.

## Run

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build to dist/
npm run preview   # serve the built app
```

## Test

```bash
npm test          # vitest, single run
npm run test:watch
```

## What's inside

| Path | Purpose |
| --- | --- |
| `src/data/sample-invoices.json` | SAMPLE invoices (fictional) with a fixed `asOf` date so the demo is stable |
| `src/lib/reminders.ts` | `reminderStage(invoice, today)` — pure function, see rules below |
| `src/lib/drafts.ts` | `draftReminder(invoice, stage)` — short, polite text per stage with invoice #, amount, due date and a `[PAYMENT LINK]` placeholder |
| `src/lib/totals.ts` | `computeTotals` — outstanding, overdue, recovered |
| `src/App.tsx` | Dashboard, invoice list, draft viewer, offer section |

### Reminder stages

| Days past due date | Stage |
| --- | --- |
| invoice paid | `none` |
| before due date | `upcoming` |
| 0–6 | `due` |
| 7–13 | `gentle` (+7) |
| 14–29 | `firm` (+14) |
| 30+ | `final` (+30) |

The "As of" date picker in the UI lets you move "today" to see invoices move between stages.

### Totals

- **Outstanding** — sum of all open invoices
- **Overdue** — open invoices past their due date
- **Recovered** — paid invoices

All figures are computed from the sample data and labelled as such.

## Contact

"Book a demo" is a plain `mailto:` link to macrae@macraemyint.com.
