import { useEffect, useRef, useState } from 'react'

type Props = {
  remainingSeconds: number
  onStartLesson: () => void
  onGoStickers: () => void
  onGoParent: () => void
}

export function HomePage({ remainingSeconds, onStartLesson, onGoStickers, onGoParent }: Props) {
  const [gateProgress, setGateProgress] = useState(0)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [])

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${String(s).padStart(2, '0')}`
  }

  const handleGateStart = () => {
    let elapsed = 0
    timerRef.current = window.setInterval(() => {
      elapsed += 100
      const p = Math.min(100, Math.round((elapsed / 3000) * 100))
      setGateProgress(p)
      if (elapsed >= 3000) {
        if (timerRef.current) window.clearInterval(timerRef.current)
        onGoParent()
      }
    }, 100)
  }

  const handleGateEnd = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    setGateProgress(0)
  }

  return (
    <main className="page">
      <h1 className="title">🌟 English Playtime</h1>
      <p className="sub">きょうの のこりじかん: {formatTime(remainingSeconds)}</p>

      <button className="big-button" onClick={onStartLesson} disabled={remainingSeconds <= 0}>
        ▶️ 今日の3分
      </button>
      {remainingSeconds <= 0 && <p className="hint">きょうはおしまい！またあした🎈</p>}

      <div className="grid-buttons">
        <button className="card-button" onClick={onGoStickers}>
          🧸 シール帳
        </button>
        <button
          className="card-button"
          onMouseDown={handleGateStart}
          onMouseUp={handleGateEnd}
          onMouseLeave={handleGateEnd}
          onTouchStart={handleGateStart}
          onTouchEnd={handleGateEnd}
        >
          👨‍👩‍👧 親向け
          <span className="gate-bar" style={{ width: `${gateProgress}%` }} />
        </button>
      </div>
    </main>
  )
}
