import { useMemo, useState } from 'react'
import './styles.css'
import { HomePage } from './components/HomePage'
import { LessonPage } from './components/LessonPage'
import { ParentPage } from './components/ParentPage'
import { StickersPage } from './components/StickersPage'
import type { AppRoute } from './types'
import { addUsedSeconds, getRemainingSeconds, loadState, markStudyComplete, resetAllData, resetDailyUsageIfNeeded, saveState } from './lib/storage'

function todayString() {
  return new Date().toISOString().slice(0, 10)
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home')
  const [state, setState] = useState(() => loadState())

  const safeState = useMemo(() => resetDailyUsageIfNeeded(state), [state])

  const updateState = (next: typeof safeState) => {
    setState(next)
    saveState(next)
  }

  const remainingSeconds = getRemainingSeconds(safeState)

  return (
    <div className="app-shell">
      {route === 'home' && (
        <HomePage
          remainingSeconds={remainingSeconds}
          onStartLesson={() => setRoute('lesson')}
          onGoStickers={() => setRoute('stickers')}
          onGoParent={() => setRoute('parent')}
        />
      )}

      {route === 'lesson' && (
        <LessonPage
          remainingDailySeconds={remainingSeconds}
          onComplete={(usedSeconds, learnedWords) => {
            const withUsage = addUsedSeconds(safeState, usedSeconds)
            const withStudy = markStudyComplete(withUsage, learnedWords)
            updateState(withStudy)
            setRoute('home')
          }}
          onCancel={(usedSeconds) => {
            const withUsage = addUsedSeconds(safeState, usedSeconds)
            updateState(withUsage)
            setRoute('home')
          }}
        />
      )}

      {route === 'stickers' && <StickersPage count={safeState.stickerCount} onBack={() => setRoute('home')} />}

      {route === 'parent' && (
        <ParentPage
          didToday={safeState.lastStudyDate === todayString()}
          streak={safeState.streak}
          uniqueWords={safeState.learnedWords.length}
          dailyLimitMinutes={safeState.dailyLimitMinutes}
          onSetDailyLimit={(minutes) => updateState({ ...safeState, dailyLimitMinutes: minutes })}
          onReset={() => {
            const fresh = resetAllData()
            setState(fresh)
            setRoute('home')
          }}
          onBack={() => setRoute('home')}
        />
      )}
    </div>
  )
}
