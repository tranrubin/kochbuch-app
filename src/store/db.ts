import Dexie, { type Table } from 'dexie'
import type { AppSettings, Category, Recipe, StoredPhoto } from '../types'

export class KochbuchDB extends Dexie {
  recipes!: Table<Recipe, string>
  categories!: Table<Category, string>
  photos!: Table<StoredPhoto, string>
  settings!: Table<AppSettings, string>

  constructor() {
    super('kochbuch')
    this.version(1).stores({
      recipes: 'id, title, categoryId, isFavorite, createdAt, *goalTags, *customTags',
      categories: 'id, name, order',
      photos: 'id',
      settings: 'id',
    })
  }
}

export const db = new KochbuchDB()

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'settings',
  seedVersion: 0,
  dailyCalorieGoal: null,
  activeGoalMode: 'maintain',
  hasCompletedOnboarding: false,
  gridView: false,
}
