type Props = {
  count: number
  onBack: () => void
}

const stickers = ['⭐', '🌈', '🦄', '🍎', '🎈', '🧩', '🚀', '🐻', '🍀', '🎵']

export function StickersPage({ count, onBack }: Props) {
  const unlockedOutfit = count >= 30

  return (
    <main className="page">
      <h2>🧸 シール帳</h2>
      <p className="hint">あつめたシール: {count}</p>

      <div className="sticker-grid">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="sticker-cell">
            {stickers[idx % stickers.length]}
          </div>
        ))}
      </div>

      <div className="panel">
        <p>キャラ: {unlockedOutfit ? '🧒🟣 衣装アンロック！' : '🧒🔵 30まいで衣装ゲット！'}</p>
      </div>

      <button className="card-button" onClick={onBack}>
        🏠 ホームへ
      </button>
    </main>
  )
}
