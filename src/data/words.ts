import type { ThemeId, WordItem } from '../types'

const colors = ['red', 'blue', 'yellow', 'green', 'black', 'white', 'pink', 'orange', 'purple', 'brown']
const numbers = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const animals = ['dog', 'cat', 'bird', 'fish', 'lion', 'tiger', 'bear', 'elephant', 'monkey', 'rabbit']

const palette = ['#ef4444', '#3b82f6', '#eab308', '#22c55e', '#111827', '#f3f4f6', '#ec4899', '#f97316', '#8b5cf6', '#92400e']
const numberPalette = ['#0284c7', '#0369a1', '#0891b2', '#0d9488', '#059669', '#65a30d', '#ca8a04', '#ea580c', '#dc2626', '#7c3aed']
const animalPalette = ['#a16207', '#6b7280', '#0ea5e9', '#14b8a6', '#f59e0b', '#f97316', '#84cc16', '#8b5cf6', '#ec4899', '#22c55e']

const iconTypes: WordItem['icon'][] = ['circle', 'square', 'triangle', 'paw', 'fish', 'leaf', 'star']

function buildWords(list: string[], theme: ThemeId, colorset: string[]): WordItem[] {
  return list.map((word, index) => ({
    id: `${theme}-${word}`,
    word,
    theme,
    color: colorset[index % colorset.length],
    icon: iconTypes[index % iconTypes.length],
  }))
}

export const WORDS: WordItem[] = [
  ...buildWords(colors, 'colors', palette),
  ...buildWords(numbers, 'numbers', numberPalette),
  ...buildWords(animals, 'animals', animalPalette),
]

export const THEMES: { id: ThemeId; label: string; emoji: string }[] = [
  { id: 'colors', label: 'Colors', emoji: '🎨' },
  { id: 'numbers', label: 'Numbers', emoji: '🔢' },
  { id: 'animals', label: 'Animals', emoji: '🐾' },
]

export function wordsByTheme(theme: ThemeId): WordItem[] {
  return WORDS.filter((word) => word.theme === theme)
}
