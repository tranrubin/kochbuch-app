import type { AppSettings, Category, Recipe, StoredPhoto } from '../types'
import { db } from '../store/db'

export const BACKUP_FORMAT = 'kochbuch-backup'
export const BACKUP_VERSION = 1

interface BackupPhoto {
  id: string
  /** data: URL — keeps the backup a single self-contained file. */
  dataUrl: string
}

export interface BackupFile {
  format: typeof BACKUP_FORMAT
  version: number
  exportedAt: string
  recipes: Recipe[]
  categories: Category[]
  photos: BackupPhoto[]
  settings: Omit<AppSettings, 'id'> | null
}

export interface ImportSummary {
  recipes: number
  categories: number
  photos: number
  skipped: number
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  return (await fetch(dataUrl)).blob()
}

export async function createBackup(): Promise<BackupFile> {
  const [recipes, categories, photos, settings] = await Promise.all([
    db.recipes.toArray(),
    db.categories.toArray(),
    db.photos.toArray(),
    db.settings.get('settings'),
  ])

  // Only carry photos that a recipe still points at, so deleting a recipe
  // does not leave its image weighing down every future backup.
  const usedPhotoIds = new Set(recipes.map((r) => r.photoId).filter(Boolean) as string[])

  const encoded: BackupPhoto[] = []
  for (const photo of photos) {
    if (!usedPhotoIds.has(photo.id)) continue
    encoded.push({ id: photo.id, dataUrl: await blobToDataUrl(photo.blob) })
  }

  const { id: _id, ...settingsWithoutId } = settings ?? ({} as AppSettings)

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    recipes,
    categories,
    photos: encoded,
    settings: settings ? settingsWithoutId : null,
  }
}

export function backupFileName(): string {
  const stamp = new Date().toISOString().slice(0, 10)
  return `kochbuch-backup-${stamp}.json`
}

/** Rejects with a readable message rather than a raw parse error. */
export function parseBackup(text: string): BackupFile {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('Die Datei ist keine gültige Kochbuch-Sicherung.')
  }

  const candidate = parsed as Partial<BackupFile>
  if (candidate?.format !== BACKUP_FORMAT || !Array.isArray(candidate.recipes)) {
    throw new Error('Diese Datei stammt nicht aus dem Kochbuch.')
  }
  if (typeof candidate.version !== 'number' || candidate.version > BACKUP_VERSION) {
    throw new Error('Die Sicherung stammt aus einer neueren Version der App.')
  }

  return {
    format: BACKUP_FORMAT,
    version: candidate.version,
    exportedAt: candidate.exportedAt ?? '',
    recipes: candidate.recipes,
    categories: Array.isArray(candidate.categories) ? candidate.categories : [],
    photos: Array.isArray(candidate.photos) ? candidate.photos : [],
    settings: candidate.settings ?? null,
  }
}

/**
 * Merges a backup into the current database. Existing recipes with the same id
 * are overwritten; anything the backup does not mention is left alone, so an
 * import can never silently wipe recipes.
 */
export async function restoreBackup(backup: BackupFile): Promise<ImportSummary> {
  let skipped = 0

  const photos: StoredPhoto[] = []
  for (const photo of backup.photos) {
    try {
      photos.push({ id: photo.id, blob: await dataUrlToBlob(photo.dataUrl), createdAt: new Date().toISOString() })
    } catch {
      skipped += 1
    }
  }

  const validRecipes = backup.recipes.filter((recipe) => {
    const ok = typeof recipe?.id === 'string' && typeof recipe?.title === 'string'
    if (!ok) skipped += 1
    return ok
  })

  await db.transaction('rw', db.recipes, db.categories, db.photos, async () => {
    if (photos.length) await db.photos.bulkPut(photos)
    if (backup.categories.length) await db.categories.bulkPut(backup.categories)
    if (validRecipes.length) await db.recipes.bulkPut(validRecipes)
  })

  return {
    recipes: validRecipes.length,
    categories: backup.categories.length,
    photos: photos.length,
    skipped,
  }
}
