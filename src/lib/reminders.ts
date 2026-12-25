import type { Invoice, ReminderStage } from '../types'

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Days after which each escalation stage starts (counted from the due date). */
export const STAGE_THRESHOLDS = { gentle: 7, firm: 14, final: 30 } as const

/** Parse a YYYY-MM-DD string (or a Date) to a UTC midnight timestamp, ignoring time of day. */
function toDayNumber(value: string | Date): number {
  if (value instanceof Date) {
    return Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()) / MS_PER_DAY
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) throw new Error(`Invalid date "${value}", expected YYYY-MM-DD`)
  const [, y, m, d] = match
  return Date.UTC(Number(y), Number(m) - 1, Number(d)) / MS_PER_DAY
}

/** Whole calendar days between the due date and today. Negative = not yet due. */
export function daysPastDue(dueDate: string, today: string | Date): number {
  return toDayNumber(today) - toDayNumber(dueDate)
}

/**
 * Which reminder (if any) an invoice should get today.
 *
 * - paid             → none
 * - before due date  → upcoming
 * - 0–6 days late    → due
 * - 7–13 days late   → gentle
 * - 14–29 days late  → firm
 * - 30+ days late    → final
 */
export function reminderStage(
  invoice: Pick<Invoice, 'dueDate' | 'status'>,
  today: string | Date,
): ReminderStage {
  if (invoice.status === 'paid') return 'none'
  const days = daysPastDue(invoice.dueDate, today)
  if (days < 0) return 'upcoming'
  if (days >= STAGE_THRESHOLDS.final) return 'final'
  if (days >= STAGE_THRESHOLDS.firm) return 'firm'
  if (days >= STAGE_THRESHOLDS.gentle) return 'gentle'
  return 'due'
}

export const STAGE_LABELS: Record<ReminderStage, string> = {
  upcoming: 'Upcoming',
  due: 'Due',
  gentle: 'Gentle (+7)',
  firm: 'Firm (+14)',
  final: 'Final (+30)',
  none: 'No reminder',
}
