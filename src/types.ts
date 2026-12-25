export type InvoiceStatus = 'open' | 'paid'

export interface Invoice {
  id: string
  client: string
  invoiceNumber: string
  amount: number
  /** ISO calendar date, YYYY-MM-DD */
  dueDate: string
  status: InvoiceStatus
}

export type ReminderStage = 'upcoming' | 'due' | 'gentle' | 'firm' | 'final' | 'none'
