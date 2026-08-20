import { useLiveQuery } from 'dexie-react-hooks'
import { db, DEFAULT_SETTINGS } from '../store/db'
import type { AppSettings, Category, Recipe } from '../types'

export function useRecipes(): Recipe[] | undefined {
  return useLiveQuery(() => db.recipes.toArray(), [])
}

export function useRecipe(id: string | undefined): Recipe | undefined | null {
  return useLiveQuery(async () => (id ? ((await db.recipes.get(id)) ?? null) : null), [id])
}

export function useCategories(): Category[] {
  return useLiveQuery(() => db.categories.orderBy('order').toArray(), [], [])
}

export function useSettings(): AppSettings {
  return useLiveQuery(async () => (await db.settings.get('settings')) ?? DEFAULT_SETTINGS, [], DEFAULT_SETTINGS)
}
