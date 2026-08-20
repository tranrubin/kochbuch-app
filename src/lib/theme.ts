import type { ColorToken } from '../types'

export const ACCENT_BG: Record<ColorToken, string> = {
  mint: 'bg-mint-200',
  peach: 'bg-peach-200',
  lavender: 'bg-lavender-200',
  sky: 'bg-sky-200',
  blush: 'bg-blush-200',
}

export const ACCENT_SOFT: Record<ColorToken, string> = {
  mint: 'bg-mint-100',
  peach: 'bg-peach-100',
  lavender: 'bg-lavender-100',
  sky: 'bg-sky-100',
  blush: 'bg-blush-100',
}

export const ACCENT_GRADIENT: Record<ColorToken, string> = {
  mint: 'from-mint-100 via-mint-50 to-sky-50',
  peach: 'from-peach-100 via-peach-50 to-blush-50',
  lavender: 'from-lavender-100 via-lavender-50 to-sky-50',
  sky: 'from-sky-100 via-sky-50 to-mint-50',
  blush: 'from-blush-100 via-blush-50 to-lavender-50',
}

export const DIFFICULTY_LABEL: Record<string, string> = {
  easy: 'Einfach',
  medium: 'Mittel',
  hard: 'Aufwendig',
}
