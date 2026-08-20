import type { ColorToken, Recipe } from '../types'

const ACCENTS: ColorToken[] = ['mint', 'peach', 'lavender', 'sky', 'blush']

export function pickAccent(seed: string): ColorToken {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  return ACCENTS[hash % ACCENTS.length]
}

export function createEmptyRecipe(categoryId: string): Recipe {
  const id = `recipe_${crypto.randomUUID()}`
  const now = new Date().toISOString()
  return {
    id,
    title: '',
    subtitle: '',
    photoId: null,
    photoUrl: null,
    categoryId,
    customTags: [],
    goalTags: [],
    baseServings: 2,
    ingredients: [],
    instructions: [],
    nutritionPerServing: { caloriesKcal: 0, proteinG: 0, fatG: 0, carbsG: 0 },
    prepTimeMinutes: 30,
    difficulty: 'easy',
    rating: 5,
    badge: null,
    accent: pickAccent(id),
    isFavorite: false,
    isStandard: false,
    source: 'manual',
    createdAt: now,
    updatedAt: now,
  }
}
