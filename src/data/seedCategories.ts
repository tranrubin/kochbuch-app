import type { Category } from '../types'

export const seedCategories: Category[] = [
  { id: 'breakfast', name: 'Frühstück', emoji: '🍳', isCustom: false, accent: 'peach', order: 0 },
  { id: 'lunch', name: 'Mittag', emoji: '🍲', isCustom: false, accent: 'mint', order: 1 },
  { id: 'dinner', name: 'Abend', emoji: '🍝', isCustom: false, accent: 'lavender', order: 2 },
  { id: 'drinks', name: 'Getränke', emoji: '🥤', isCustom: false, accent: 'sky', order: 3 },
  { id: 'desserts', name: 'Dessert', emoji: '🍰', isCustom: false, accent: 'blush', order: 4 },
]
