import type { Invoice } from '../types'
import { daysPastDue } from './reminders'

export interface Totals {
  outstanding: number
  overdue: number
  recovered: number
}

/** Outstanding = all open; overdue = open and past due date; recovered = paid. */
export function computeTotals(invoices: Invoice[], today: string | Date): Totals {
  const totals: Totals = { outstanding: 0, overdue: 0, recovered: 0 }
  for (const inv of invoices) {
    if (inv.status === 'paid') {
      totals.recovered += inv.amount
    } else {
      totals.outstanding += inv.amount
      if (daysPastDue(inv.dueDate, today) > 0) totals.overdue += inv.amount
    }
  }
  return totals
}
