import { useState } from 'react'

type Props = {
  didToday: boolean
  streak: number
  uniqueWords: number
  dailyLimitMinutes: number
  onSetDailyLimit: (minutes: number) => void
  onReset: () => void
  onBack: () => void
}

export function ParentPage({
  didToday,
  streak,
  uniqueWords,
  dailyLimitMinutes,
  onSetDailyLimit,
  onReset,
  onBack,
}: Props) {
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <main className="page parent">
      <h2>👨‍👩‍👧 親向け</h2>

      <div className="panel">
        <p>今日やったか: {didToday ? '○' : '×'}</p>
        <p>連続日数: {streak}日</p>
        <p>ユニーク単語数: {uniqueWords}語</p>
      </div>

      <div className="panel">
        <label htmlFor="limit">1日の上限時間: {dailyLimitMinutes}分</label>
        <input
          id="limit"
          type="range"
          min={1}
          max={30}
          value={dailyLimitMinutes}
          onChange={(e) => onSetDailyLimit(Number(e.target.value))}
        />
      </div>

      <div className="panel">
        {!confirmReset ? (
          <button className="card-button" onClick={() => setConfirmReset(true)}>
            データリセット
          </button>
        ) : (
          <div className="grid-buttons">
            <button className="card-button" onClick={onReset}>
              はい、リセット
            </button>
            <button className="card-button" onClick={() => setConfirmReset(false)}>
              キャンセル
            </button>
          </div>
        )}
      </div>

      <button className="card-button" onClick={onBack}>
        戻る
      </button>
    </main>
  )
}
