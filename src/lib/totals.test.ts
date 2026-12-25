import { describe, expect, it } from 'vitest'
import { computeTotals } from './totals'
import sample from '../data/sample-invoices.json'
import type { Invoice } from '../types'

const inv = (amount: number, dueDate: string, status: Invoice['status']): Invoice => ({
  id: String(amount),
  client: 'C',
  invoiceNumber: 'N',
  amount,
  dueDate,
  status,
})

describe('computeTotals', () => {
  it('splits outstanding, overdue and recovered', () => {
    const totals = computeTotals(
      [
        inv(100, '2027-01-05', 'open'), // upcoming: outstanding only
        inv(200, '2026-12-26', 'open'), // due today: not yet overdue
        inv(300, '2026-12-01', 'open'), // overdue
        inv(400, '2026-11-01', 'paid'), // recovered
      ],
      '2026-12-26',
    )
    expect(totals).toEqual({ outstanding: 600, overdue: 300, recovered: 400 })
  })

  it('computes sample-data totals', () => {
    const totals = computeTotals(sample.invoices as Invoice[], sample.asOf)
    expect(totals.outstanding).toBeCloseTo(30640.75)
    expect(totals.overdue).toBeCloseTo(24900.75)
    expect(totals.recovered).toBeCloseTo(11190)
  })
})
