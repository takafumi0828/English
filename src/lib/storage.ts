import type { AppState } from '../types'

const STORAGE_KEY = 'english-kids-app-state'
const CURRENT_VERSION = 1

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

export function createDefaultState(): AppState {
  return {
    version: CURRENT_VERSION,
    learnedWords: [],
    stickerCount: 0,
    streak: 0,
    lastStudyDate: null,
    dailyLimitMinutes: 10,
    todayUsage: {
      date: today(),
      usedSeconds: 0,
    },
  }
}

function normalizeState(raw: unknown): AppState {
  const fallback = createDefaultState()
  if (!raw || typeof raw !== 'object') return fallback

  const data = raw as Partial<AppState>
  const version = data.version ?? 0

  if (version !== CURRENT_VERSION) {
    return {
      ...fallback,
      learnedWords: Array.isArray((data as Partial<AppState>).learnedWords)
        ? Array.from(new Set((data as Partial<AppState>).learnedWords?.filter((x): x is string => typeof x === 'string') ?? []))
        : fallback.learnedWords,
      stickerCount: Number.isFinite(data.stickerCount) ? Math.max(0, Number(data.stickerCount)) : fallback.stickerCount,
      streak: Number.isFinite(data.streak) ? Math.max(0, Number(data.streak)) : fallback.streak,
      lastStudyDate: typeof data.lastStudyDate === 'string' ? data.lastStudyDate : null,
      dailyLimitMinutes: Number.isFinite(data.dailyLimitMinutes)
        ? Math.min(60, Math.max(1, Number(data.dailyLimitMinutes)))
        : fallback.dailyLimitMinutes,
      todayUsage:
        data.todayUsage && typeof data.todayUsage.date === 'string' && Number.isFinite(data.todayUsage.usedSeconds)
          ? { date: data.todayUsage.date, usedSeconds: Math.max(0, Number(data.todayUsage.usedSeconds)) }
          : fallback.todayUsage,
      version: CURRENT_VERSION,
    }
  }

  return {
    version: CURRENT_VERSION,
    learnedWords: Array.isArray(data.learnedWords)
      ? Array.from(new Set(data.learnedWords.filter((x): x is string => typeof x === 'string')))
      : fallback.learnedWords,
    stickerCount: Number.isFinite(data.stickerCount) ? Math.max(0, Number(data.stickerCount)) : fallback.stickerCount,
    streak: Number.isFinite(data.streak) ? Math.max(0, Number(data.streak)) : fallback.streak,
    lastStudyDate: typeof data.lastStudyDate === 'string' ? data.lastStudyDate : null,
    dailyLimitMinutes: Number.isFinite(data.dailyLimitMinutes)
      ? Math.min(60, Math.max(1, Number(data.dailyLimitMinutes)))
      : fallback.dailyLimitMinutes,
    todayUsage:
      data.todayUsage && typeof data.todayUsage.date === 'string' && Number.isFinite(data.todayUsage.usedSeconds)
        ? { date: data.todayUsage.date, usedSeconds: Math.max(0, Number(data.todayUsage.usedSeconds)) }
        : fallback.todayUsage,
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultState()
    const parsed = JSON.parse(raw) as unknown
    const state = normalizeState(parsed)
    return resetDailyUsageIfNeeded(state)
  } catch {
    return createDefaultState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function resetDailyUsageIfNeeded(state: AppState): AppState {
  const now = today()
  if (state.todayUsage.date === now) return state
  return {
    ...state,
    todayUsage: {
      date: now,
      usedSeconds: 0,
    },
  }
}

export function markStudyComplete(state: AppState, newlyLearnedWords: string[]): AppState {
  const unique = new Set([...state.learnedWords, ...newlyLearnedWords])
  const currentDay = today()

  let newStreak = state.streak
  if (!state.lastStudyDate) {
    newStreak = 1
  } else if (state.lastStudyDate === currentDay) {
    newStreak = state.streak
  } else {
    const prev = new Date(state.lastStudyDate)
    const curr = new Date(currentDay)
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24))
    newStreak = diffDays === 1 ? state.streak + 1 : 1
  }

  return {
    ...state,
    learnedWords: Array.from(unique),
    stickerCount: state.stickerCount + 1,
    lastStudyDate: currentDay,
    streak: newStreak,
  }
}

export function addUsedSeconds(state: AppState, deltaSeconds: number): AppState {
  return {
    ...state,
    todayUsage: {
      ...state.todayUsage,
      usedSeconds: Math.max(0, state.todayUsage.usedSeconds + Math.max(0, Math.round(deltaSeconds))),
    },
  }
}

export function getRemainingSeconds(state: AppState): number {
  const dailyLimitSeconds = state.dailyLimitMinutes * 60
  return Math.max(0, dailyLimitSeconds - state.todayUsage.usedSeconds)
}

export function resetAllData(): AppState {
  const fresh = createDefaultState()
  saveState(fresh)
  return fresh
}
