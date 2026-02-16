import { useEffect, useMemo, useState } from 'react'
import { THEMES, wordsByTheme } from '../data/words'
import { useRecorder } from '../hooks/useRecorder'
import { useTts } from '../hooks/useTts'
import type { ThemeId, WordItem } from '../types'
import { WordIcon } from './WordIcon'

type Props = {
  remainingDailySeconds: number
  onComplete: (usedSeconds: number, learnedWords: string[]) => void
  onCancel: (usedSeconds: number) => void
}

type Phase = 'listen' | 'quiz' | 'mimic'

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

export function LessonPage({ remainingDailySeconds, onComplete, onCancel }: Props) {
  const [theme] = useState<ThemeId>(() => THEMES[Math.floor(Math.random() * THEMES.length)].id)
  const words = useMemo(() => shuffle(wordsByTheme(theme)).slice(0, 10), [theme])
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('listen')
  const [feedback, setFeedback] = useState('')
  const [learned, setLearned] = useState<Set<string>>(new Set())
  const [elapsed, setElapsed] = useState(0)
  const [shouldFinish, setShouldFinish] = useState(false)

  const limitSeconds = Math.min(180, remainingDailySeconds)
  const word = words[index]
  const choices = useMemo(() => {
    if (!word) return [] as WordItem[]
    const pool = words.filter((w) => w.id !== word.id)
    return shuffle([word, ...shuffle(pool).slice(0, 2)])
  }, [word, words])

  const { speak } = useTts()
  const recorder = useRecorder()

  useEffect(() => {
    if (!word || phase !== 'listen') return
    const id = window.setTimeout(() => {
      speak(word.word)
    }, 300)
    return () => window.clearTimeout(id)
  }, [word, phase, speak])

  useEffect(() => {
    const ticker = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1
        if (next >= limitSeconds) setShouldFinish(true)
        return next
      })
    }, 1000)

    return () => window.clearInterval(ticker)
  }, [limitSeconds])

  if (!word || limitSeconds <= 0) {
    return (
      <main className="page">
        <h2>⏰ きょうのじかんはおしまい</h2>
        <button className="big-button" onClick={() => onCancel(0)}>
          🏠 ホームへ
        </button>
      </main>
    )
  }

  const remaining = Math.max(0, limitSeconds - elapsed)

  const nextWord = () => {
    recorder.reset()
    setFeedback('')

    if (shouldFinish || index >= words.length - 1) {
      onComplete(Math.min(elapsed, limitSeconds), Array.from(learned))
      return
    }

    setIndex((prev) => prev + 1)
    setPhase('listen')
  }

  return (
    <main className="page">
      <header className="lesson-header">
        <div>テーマ: {THEMES.find((t) => t.id === theme)?.emoji}</div>
        <div>のこり {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</div>
      </header>

      {phase === 'listen' && (
        <section className="panel">
          <WordIcon word={word} size={130} />
          <button className="big-button" onClick={() => speak(word.word)}>
            🔊 きいてみよう
          </button>
          <button className="card-button" onClick={() => setPhase('quiz')}>
            つぎへ ▶️
          </button>
        </section>
      )}

      {phase === 'quiz' && (
        <section className="panel">
          <p className="hint">おなじ え を えらぼう</p>
          <div className="choices">
            {choices.map((choice) => (
              <button
                key={choice.id}
                className="choice"
                onClick={() => {
                  if (choice.id === word.id) {
                    setFeedback('✨ すごい！')
                    setLearned((prev) => new Set([...prev, word.word]))
                    window.setTimeout(() => setPhase('mimic'), 500)
                  } else {
                    setFeedback('😊 もういちど！')
                  }
                }}
              >
                <WordIcon word={choice} />
              </button>
            ))}
          </div>
          {feedback && <p className="hint">{feedback}</p>}
        </section>
      )}

      {phase === 'mimic' && (
        <section className="panel">
          <p className="hint">🎤 まねっこタイム（スキップOK）</p>
          <div className="grid-buttons">
            {recorder.status !== 'recording' ? (
              <button className="card-button" onClick={recorder.start}>
                ⏺️ ろくおん
              </button>
            ) : (
              <button className="card-button" onClick={recorder.stop}>
                ⏹️ とめる
              </button>
            )}
            <button className="card-button" onClick={nextWord}>
              ⏭️ スキップ/つぎへ
            </button>
          </div>
          {recorder.error && <p className="hint">{recorder.error}</p>}
          {recorder.audioUrl && <audio controls src={recorder.audioUrl} className="audio" />}
        </section>
      )}

      <button className="text-button" onClick={() => onCancel(Math.min(elapsed, limitSeconds))}>
        レッスンをやめる
      </button>
    </main>
  )
}
