import { describe, expect, it } from 'vitest'
import { addUsedSeconds, createDefaultState, getRemainingSeconds, markStudyComplete, resetDailyUsageIfNeeded } from '../lib/storage'

describe('storage helpers', () => {
  it('adds used seconds and respects remaining time', () => {
    const base = createDefaultState()
    const next = addUsedSeconds(base, 120)
    expect(next.todayUsage.usedSeconds).toBe(120)
    expect(getRemainingSeconds(next)).toBe(base.dailyLimitMinutes * 60 - 120)
  })

  it('increments sticker and streak on study complete', () => {
    const base = createDefaultState()
    const next = markStudyComplete(base, ['red'])
    expect(next.stickerCount).toBe(1)
    expect(next.streak).toBe(1)
    expect(next.learnedWords).toContain('red')
  })

  it('resets daily usage when date is old', () => {
    const base = createDefaultState()
    const stale = {
      ...base,
      todayUsage: {
        date: '2000-01-01',
        usedSeconds: 100,
      },
    }
    const next = resetDailyUsageIfNeeded(stale)
    expect(next.todayUsage.usedSeconds).toBe(0)
  })
})
