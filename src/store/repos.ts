import type { AppSettings, Category, Recipe } from '../types'
import { DEFAULT_SETTINGS, db } from './db'
import { seedCategories } from '../data/seedCategories'
import { SEED_VERSION, seedRecipes } from '../data/seedRecipes'

export async function ensureSeeded(): Promise<void> {
  const settings = (await db.settings.get('settings')) ?? DEFAULT_SETTINGS

  const categoryCount = await db.categories.count()
  if (categoryCount === 0) await db.categories.bulkPut(seedCategories)

  // bulkPut overwrites by id, so a shipped seed fix reaches existing installs
  // without touching anything the user created themselves.
  // Records written before seedVersion existed have no such field at all.
  if ((settings.seedVersion ?? 0) < SEED_VERSION) {
    const userEdited = new Set(
      (await db.recipes.where('id').startsWith('seed_').toArray())
        .filter((recipe) => recipe.updatedAt !== recipe.createdAt)
        .map((recipe) => recipe.id),
    )
    await db.recipes.bulkPut(seedRecipes.filter((recipe) => !userEdited.has(recipe.id)))
  }

  await db.settings.put({ ...DEFAULT_SETTINGS, ...settings, seedVersion: SEED_VERSION })
}

export async function getSettings(): Promise<AppSettings> {
  return (await db.settings.get('settings')) ?? DEFAULT_SETTINGS
}

export async function updateSettings(patch: Partial<AppSettings>): Promise<void> {
  const current = await getSettings()
  await db.settings.put({ ...current, ...patch, id: 'settings' })
}

export async function saveRecipe(recipe: Recipe): Promise<void> {
  await db.recipes.put({ ...recipe, updatedAt: new Date().toISOString() })
}

export async function deleteRecipe(id: string): Promise<void> {
  const recipe = await db.recipes.get(id)
  if (recipe?.photoId) await db.photos.delete(recipe.photoId)
  await db.recipes.delete(id)
}

export async function toggleFavorite(id: string): Promise<void> {
  const recipe = await db.recipes.get(id)
  if (!recipe) return
  await db.recipes.update(id, { isFavorite: !recipe.isFavorite })
}

export async function setStandardRecipe(id: string): Promise<void> {
  const recipe = await db.recipes.get(id)
  if (!recipe) return
  await db.recipes.update(id, { isStandard: !recipe.isStandard })
}

export async function savePhoto(blob: Blob): Promise<string> {
  const id = `photo_${crypto.randomUUID()}`
  await db.photos.put({ id, blob, createdAt: new Date().toISOString() })
  return id
}

export async function getPhotoUrl(photoId: string): Promise<string | null> {
  const photo = await db.photos.get(photoId)
  return photo ? URL.createObjectURL(photo.blob) : null
}

export async function addCategory(category: Category): Promise<void> {
  await db.categories.put(category)
}

export async function deleteCategory(id: string): Promise<void> {
  const category = await db.categories.get(id)
  if (!category?.isCustom) return
  await db.categories.delete(id)
}
