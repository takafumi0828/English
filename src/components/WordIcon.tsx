import type { WordItem } from '../types'

type Props = {
  word: WordItem
  size?: number
}

export function WordIcon({ word, size = 84 }: Props) {
  const s = size
  const c = word.color

  return (
    <svg width={s} height={s} viewBox="0 0 100 100" role="img" aria-label={word.word}>
      <rect x="2" y="2" width="96" height="96" rx="24" fill="#fff" stroke="#d1d5db" strokeWidth="2" />
      {word.icon === 'circle' && <circle cx="50" cy="50" r="28" fill={c} />}
      {word.icon === 'square' && <rect x="25" y="25" width="50" height="50" rx="8" fill={c} />}
      {word.icon === 'triangle' && <path d="M50 20 L78 75 L22 75 Z" fill={c} />}
      {word.icon === 'paw' && (
        <g fill={c}>
          <circle cx="35" cy="36" r="7" />
          <circle cx="50" cy="30" r="7" />
          <circle cx="65" cy="36" r="7" />
          <ellipse cx="50" cy="60" rx="20" ry="16" />
        </g>
      )}
      {word.icon === 'fish' && (
        <g fill={c}>
          <ellipse cx="46" cy="50" rx="22" ry="14" />
          <polygon points="68,50 82,40 82,60" />
          <circle cx="37" cy="48" r="2.5" fill="#111" />
        </g>
      )}
      {word.icon === 'leaf' && <path d="M25 60 C25 30, 70 20, 75 58 C60 78, 40 78, 25 60Z" fill={c} />}
      {word.icon === 'star' && <path d="M50 18 L58 38 L80 40 L63 55 L68 77 L50 65 L32 77 L37 55 L20 40 L42 38 Z" fill={c} />}
    </svg>
  )
}
