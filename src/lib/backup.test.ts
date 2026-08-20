import { describe, expect, it } from 'vitest'
import { BACKUP_FORMAT, BACKUP_VERSION, backupFileName, parseBackup } from './backup'
import { seedRecipes } from '../data/seedRecipes'
import { seedCategories } from '../data/seedCategories'

const validBackup = JSON.stringify({
  format: BACKUP_FORMAT,
  version: BACKUP_VERSION,
  exportedAt: '2026-08-21T10:00:00.000Z',
  recipes: seedRecipes.slice(0, 2),
  categories: seedCategories,
  photos: [],
  settings: { dailyCalorieGoal: 2200, activeGoalMode: 'cut', hasCompletedOnboarding: true, gridView: false, seedVersion: 3 },
})

describe('parseBackup', () => {
  it('accepts a backup this app produced', () => {
    const result = parseBackup(validBackup)
    expect(result.recipes).toHaveLength(2)
    expect(result.categories).toHaveLength(seedCategories.length)
    expect(result.settings?.activeGoalMode).toBe('cut')
  })

  it('rejects text that is not JSON with a readable message', () => {
    expect(() => parseBackup('not json at all')).toThrow(/keine gültige/)
  })

  it('rejects JSON from some other app', () => {
    expect(() => parseBackup('{"foo":1}')).toThrow(/nicht aus dem Kochbuch/)
  })

  it('rejects a backup written by a newer app version', () => {
    const future = JSON.parse(validBackup)
    future.version = BACKUP_VERSION + 1
    expect(() => parseBackup(JSON.stringify(future))).toThrow(/neueren Version/)
  })

  it('tolerates a backup with missing optional sections', () => {
    const minimal = JSON.stringify({ format: BACKUP_FORMAT, version: 1, recipes: [] })
    const result = parseBackup(minimal)
    expect(result.categories).toEqual([])
    expect(result.photos).toEqual([])
    expect(result.settings).toBeNull()
  })

  it('rejects a payload whose recipes are not a list', () => {
    const broken = JSON.stringify({ format: BACKUP_FORMAT, version: 1, recipes: 'nope' })
    expect(() => parseBackup(broken)).toThrow(/nicht aus dem Kochbuch/)
  })
})

describe('backupFileName', () => {
  it('is dated so repeated exports do not overwrite each other', () => {
    expect(backupFileName()).toMatch(/^kochbuch-backup-\d{4}-\d{2}-\d{2}\.json$/)
  })
})
