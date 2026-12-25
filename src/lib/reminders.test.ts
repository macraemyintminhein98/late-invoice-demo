import { describe, expect, it } from 'vitest'
import { daysPastDue, reminderStage } from './reminders'
import type { Invoice } from '../types'

const TODAY = '2026-12-26'
const open = (dueDate: string): Invoice => ({
  id: 'x',
  client: 'Test Client',
  invoiceNumber: 'INV-1',
  amount: 100,
  dueDate,
  status: 'open',
})

describe('daysPastDue', () => {
  it('counts whole calendar days', () => {
    expect(daysPastDue('2026-12-19', TODAY)).toBe(7)
    expect(daysPastDue('2027-01-02', TODAY)).toBe(-7)
    expect(daysPastDue(TODAY, TODAY)).toBe(0)
  })

  it('handles month and year boundaries', () => {
    expect(daysPastDue('2026-11-26', TODAY)).toBe(30)
    expect(daysPastDue('2026-12-31', '2027-01-01')).toBe(1)
  })

  it('accepts a Date for today and ignores time of day', () => {
    expect(daysPastDue('2026-12-19', new Date(2026, 11, 26, 23, 59))).toBe(7)
  })

  it('rejects malformed dates', () => {
    expect(() => daysPastDue('12/26/2026', TODAY)).toThrow()
  })
})

describe('reminderStage', () => {
  it('returns upcoming before the due date', () => {
    expect(reminderStage(open('2026-12-27'), TODAY)).toBe('upcoming')
    expect(reminderStage(open('2027-02-01'), TODAY)).toBe('upcoming')
  })

  it('returns due on the due date and up to 6 days after', () => {
    expect(reminderStage(open('2026-12-26'), TODAY)).toBe('due')
    expect(reminderStage(open('2026-12-20'), TODAY)).toBe('due') // +6
  })

  it('returns gentle from +7 to +13', () => {
    expect(reminderStage(open('2026-12-19'), TODAY)).toBe('gentle') // +7
    expect(reminderStage(open('2026-12-13'), TODAY)).toBe('gentle') // +13
  })

  it('returns firm from +14 to +29', () => {
    expect(reminderStage(open('2026-12-12'), TODAY)).toBe('firm') // +14
    expect(reminderStage(open('2026-11-27'), TODAY)).toBe('firm') // +29
  })

  it('returns final from +30 onwards', () => {
    expect(reminderStage(open('2026-11-26'), TODAY)).toBe('final') // +30
    expect(reminderStage(open('2026-06-01'), TODAY)).toBe('final')
  })

  it('returns none for a paid invoice, whatever its due date', () => {
    for (const due of ['2027-01-10', '2026-12-26', '2026-12-19', '2026-12-12', '2026-11-26']) {
      expect(reminderStage({ dueDate: due, status: 'paid' }, TODAY)).toBe('none')
    }
  })
})
