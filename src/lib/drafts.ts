import type { Invoice, ReminderStage } from '../types'
import { formatDate, formatMoney } from './format'

export const PAYMENT_LINK_PLACEHOLDER = '[PAYMENT LINK]'

export interface Draft {
  subject: string
  body: string
}

/**
 * Draft reminder text for an invoice at a given stage. Returns null when no
 * reminder applies (paid). This only produces text — nothing is ever sent.
 */
export function draftReminder(
  invoice: Invoice,
  stage: ReminderStage,
  options: { business?: string; currency?: string } = {},
): Draft | null {
  if (stage === 'none') return null
  const business = options.business ?? 'our team'
  const num = invoice.invoiceNumber
  const amount = formatMoney(invoice.amount, options.currency)
  const due = formatDate(invoice.dueDate)
  const pay = `You can pay here: ${PAYMENT_LINK_PLACEHOLDER}`
  const signoff = `Thank you,\n${business}`

  switch (stage) {
    case 'upcoming':
      return {
        subject: `Upcoming: invoice ${num} due ${due}`,
        body: `Hi ${invoice.client},\n\nA friendly heads-up that invoice ${num} for ${amount} is due on ${due}.\n\n${pay}\n\n${signoff}`,
      }
    case 'due':
      return {
        subject: `Invoice ${num} is now due`,
        body: `Hi ${invoice.client},\n\nJust a reminder that invoice ${num} for ${amount} was due on ${due}. If it's already on its way, please disregard this note.\n\n${pay}\n\n${signoff}`,
      }
    case 'gentle':
      return {
        subject: `Reminder: invoice ${num} is past due`,
        body: `Hi ${invoice.client},\n\nWe haven't yet received payment for invoice ${num} (${amount}), which was due on ${due}. Could you take a quick look when you have a moment?\n\n${pay}\n\n${signoff}`,
      }
    case 'firm':
      return {
        subject: `Second reminder: invoice ${num} — ${amount} outstanding`,
        body: `Hi ${invoice.client},\n\nInvoice ${num} for ${amount} is now more than two weeks past its due date of ${due}. Please arrange payment, or reply to let us know if there's an issue we can help resolve.\n\n${pay}\n\n${signoff}`,
      }
    case 'final':
      return {
        subject: `Final reminder: invoice ${num} — ${amount} overdue`,
        body: `Hi ${invoice.client},\n\nThis is our final reminder that invoice ${num} for ${amount}, due on ${due}, remains unpaid after more than 30 days. Please arrange payment this week, or contact us to agree a payment plan.\n\n${pay}\n\n${signoff}`,
      }
  }
}
