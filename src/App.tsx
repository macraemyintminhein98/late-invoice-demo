import { useMemo, useState } from 'react'
import sample from './data/sample-invoices.json'
import type { Invoice } from './types'
import { daysPastDue, reminderStage, STAGE_LABELS } from './lib/reminders'
import { draftReminder } from './lib/drafts'
import { computeTotals } from './lib/totals'
import { formatDate, formatMoney } from './lib/format'
import { CopyButton } from './components/CopyButton'

const invoices = sample.invoices as Invoice[]
const DEMO_EMAIL = 'macrae@macraemyint.com'
const DEMO_MAILTO = `mailto:${DEMO_EMAIL}?subject=${encodeURIComponent('Book a demo: late-invoice follow-up')}`

function dueLabel(days: number): string {
  if (days < 0) return `in ${-days} day${days === -1 ? '' : 's'}`
  if (days === 0) return 'today'
  return `${days} day${days === 1 ? '' : 's'} late`
}

export default function App() {
  const [today, setToday] = useState(sample.asOf)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const rows = useMemo(
    () =>
      invoices
        .map((inv) => ({ inv, stage: reminderStage(inv, today), days: daysPastDue(inv.dueDate, today) }))
        .sort((a, b) => Number(a.inv.status === 'paid') - Number(b.inv.status === 'paid') || b.days - a.days),
    [today],
  )
  const totals = useMemo(() => computeTotals(invoices, today), [today])
  const selected = rows.find((r) => r.inv.id === selectedId) ?? null
  const draft = selected ? draftReminder(selected.inv, selected.stage, { business: sample.business, currency: sample.currency }) : null

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">AR</span>
            <span>Late-Invoice Follow-Up</span>
          </div>
          <a className="btn btn-primary btn-sm" href={DEMO_MAILTO}>Book a demo</a>
        </div>
      </header>

      <main id="main" className="container">
        <div className="sample-banner" role="note">
          <strong>SAMPLE DATA.</strong> Fictional clients and amounts for demonstration. Reminder drafts are shown for
          copying only — nothing is ever sent from this page.
        </div>

        <section aria-labelledby="totals-heading" className="section">
          <div className="section-head">
            <h1 id="totals-heading">{sample.business}</h1>
            <label className="date-field">
              <span>As of</span>
              <input type="date" value={today} onChange={(e) => e.target.value && setToday(e.target.value)} />
            </label>
          </div>
          <div className="stats">
            <Stat label="Outstanding" value={totals.outstanding} currency={sample.currency} />
            <Stat label="Overdue" value={totals.overdue} currency={sample.currency} tone="warn" />
            <Stat label="Recovered" value={totals.recovered} currency={sample.currency} tone="good" />
          </div>
          <p className="muted small">Totals computed from sample data.</p>
        </section>

        <section aria-labelledby="invoices-heading" className="section">
          <h2 id="invoices-heading">Invoices <span className="tag">SAMPLE</span></h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Client</th>
                  <th scope="col">Invoice #</th>
                  <th scope="col" className="num">Amount</th>
                  <th scope="col">Due date</th>
                  <th scope="col">Status</th>
                  <th scope="col">Reminder</th>
                  <th scope="col"><span className="visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ inv, stage, days }) => (
                  <tr key={inv.id} className={inv.id === selectedId ? 'is-selected' : undefined}>
                    <td data-label="Client">{inv.client}</td>
                    <td data-label="Invoice #">{inv.invoiceNumber}</td>
                    <td data-label="Amount" className="num">{formatMoney(inv.amount, sample.currency)}</td>
                    <td data-label="Due date">
                      {formatDate(inv.dueDate)}
                      {inv.status === 'open' && <span className="muted small block">{dueLabel(days)}</span>}
                    </td>
                    <td data-label="Status">
                      <span className={`pill pill-${inv.status}`}>{inv.status === 'paid' ? 'Paid' : 'Open'}</span>
                    </td>
                    <td data-label="Reminder">
                      <span className={`stage stage-${stage}`}>{STAGE_LABELS[stage]}</span>
                    </td>
                    <td className="actions">
                      {stage !== 'none' && (
                        <button
                          type="button"
                          className="btn btn-link"
                          aria-pressed={inv.id === selectedId}
                          onClick={() => setSelectedId(inv.id === selectedId ? null : inv.id)}
                        >
                          {inv.id === selectedId ? 'Hide draft' : 'View draft'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="draft-heading" className="section" aria-live="polite">
          <h2 id="draft-heading">Reminder draft</h2>
          {selected && draft ? (
            <div className="card draft">
              <div className="draft-head">
                <div>
                  <div className="muted small">
                    {selected.inv.client} · {selected.inv.invoiceNumber} · {STAGE_LABELS[selected.stage]}
                  </div>
                  <div className="draft-subject">{draft.subject}</div>
                </div>
                <CopyButton
                  text={`Subject: ${draft.subject}\n\n${draft.body}`}
                  label={`Copy reminder draft for ${selected.inv.invoiceNumber}`}
                />
              </div>
              <pre className="draft-body">{draft.body}</pre>
              <p className="muted small">Draft only. Copy it into your own email — this demo never sends anything.</p>
            </div>
          ) : (
            <p className="muted">Select “View draft” on an open invoice to see its reminder text.</p>
          )}
        </section>

        <section aria-labelledby="offer-heading" className="section offer">
          <h2 id="offer-heading">We chase your unpaid invoices for you</h2>
          <p>
            Built for trade contractors and small B2B firms. We read your unpaid invoices and follow up on each one —
            politely, on schedule, until it's paid — so you can get back to the work.
          </p>
          <ul className="offer-list">
            <li>Friendly reminders before and on the due date</li>
            <li>Escalating follow-ups at 7, 14 and 30 days</li>
            <li>Every message in your name and your tone</li>
            <li>A clear view of what's outstanding, overdue and recovered</li>
          </ul>
          <a className="btn btn-primary" href={DEMO_MAILTO}>Book a demo</a>
          <p className="muted small">Opens your email app to {DEMO_EMAIL}.</p>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container muted small">Demo app · runs entirely in your browser on sample data · no data leaves this page</div>
      </footer>
    </>
  )
}

function Stat({ label, value, currency, tone }: { label: string; value: number; currency: string; tone?: 'warn' | 'good' }) {
  return (
    <div className={`card stat${tone ? ` stat-${tone}` : ''}`}>
      <div className="stat-label">{label} <span className="tag">SAMPLE</span></div>
      <div className="stat-value">{formatMoney(value, currency)}</div>
    </div>
  )
}
