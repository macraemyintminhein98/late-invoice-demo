import { describe, expect, it } from 'vitest'
import { draftReminder, PAYMENT_LINK_PLACEHOLDER } from './drafts'
import type { Invoice, ReminderStage } from '../types'

const invoice: Invoice = {
  id: '1',
  client: 'Acme Co',
  invoiceNumber: 'INV-2001',
  amount: 1234.5,
  dueDate: '2026-12-01',
  status: 'open',
}

const stages: ReminderStage[] = ['upcoming', 'due', 'gentle', 'firm', 'final']

describe('draftReminder', () => {
  it.each(stages)('%s draft includes invoice #, amount, due date and payment link', (stage) => {
    const draft = draftReminder(invoice, stage, { business: 'Test Biz' })
    expect(draft).not.toBeNull()
    const text = `${draft!.subject}\n${draft!.body}`
    expect(text).toContain('INV-2001')
    expect(text).toContain('$1,234.50')
    expect(draft!.body).toContain('Dec 1, 2026')
    expect(draft!.body).toContain(PAYMENT_LINK_PLACEHOLDER)
    expect(draft!.body).toContain('Test Biz')
  })

  it('produces a distinct message for each stage', () => {
    const bodies = new Set(stages.map((s) => draftReminder(invoice, s)!.body))
    expect(bodies.size).toBe(stages.length)
  })

  it('returns null when no reminder applies', () => {
    expect(draftReminder({ ...invoice, status: 'paid' }, 'none')).toBeNull()
  })
})
