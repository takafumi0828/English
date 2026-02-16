export type ThemeId = 'colors' | 'numbers' | 'animals'

export type WordItem = {
  id: string
  word: string
  theme: ThemeId
  color: string
  icon: 'circle' | 'square' | 'triangle' | 'paw' | 'fish' | 'leaf' | 'star'
}

export type AppRoute = 'home' | 'lesson' | 'stickers' | 'parent'

export type AppStateV1 = {
  version: 1
  learnedWords: string[]
  stickerCount: number
  streak: number
  lastStudyDate: string | null
  dailyLimitMinutes: number
  todayUsage: {
    date: string
    usedSeconds: number
  }
}

export type AppState = AppStateV1
