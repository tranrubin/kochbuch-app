import { describe, expect, it } from 'vitest'
import { askChatbot, buildFilters } from './chatEngine'
import { seedRecipes } from '../data/seedRecipes'
import { seedCategories } from '../data/seedCategories'

const ask = (q: string) => askChatbot(q, seedRecipes, seedCategories)

describe('buildFilters', () => {
  it('detects a weight-loss goal', () => {
    expect(buildFilters('Was kann ich zum Abnehmen kochen?').goal).toBe('cut')
  })

  it('detects a category', () => {
    expect(buildFilters('Ideen fürs Frühstück').categoryId).toBe('breakfast')
  })

  it('extracts a calorie ceiling', () => {
    expect(buildFilters('Abendessen unter 400 kcal').maxCalories).toBe(400)
  })

  it('maps vague speed words to a 30 minute ceiling', () => {
    expect(buildFilters('etwas schnelles').maxTimeMinutes).toBe(30)
  })

  it('extracts an ingredient after "mit"', () => {
    expect(buildFilters('etwas mit Hähnchen').ingredient).toBe('hähnchen')
  })

  it('sets a protein floor', () => {
    expect(buildFilters('proteinreiches Mittagessen').minProteinG).toBe(25)
  })
})

describe('askChatbot', () => {
  it('returns matching recipes for a goal question', () => {
    const answer = ask('Was kann ich zum Abnehmen kochen?')
    expect(answer.recipes.length).toBeGreaterThan(0)
    expect(answer.recipes.every((r) => r.goalTags.includes('cut') || r.nutritionPerServing.caloriesKcal <= 550)).toBe(true)
  })

  it('finds recipes by ingredient', () => {
    const answer = ask('Hast du etwas mit Hähnchen?')
    expect(answer.recipes.map((r) => r.title)).toContain('Hähnchen Reis Bowl')
  })

  it('never returns more than three suggestions', () => {
    expect(ask('Zeig mir Rezepte').recipes.length).toBeLessThanOrEqual(3)
  })

  it('says so honestly when nothing matches', () => {
    const answer = ask('Hast du ein Rezept mit Seeigel?')
    expect(answer.recipes).toHaveLength(0)
    expect(answer.reply).toContain('noch nichts')
  })

  it('relaxes an over-constrained query instead of giving up', () => {
    const answer = ask('Frühstück unter 50 kcal')
    expect(answer.recipes.length).toBeGreaterThan(0)
    expect(answer.reply).toMatch(/Genau das hatte ich nicht/)
    expect(answer.filters.maxCalories).toBeUndefined()
  })

  it('explains itself when asked for help', () => {
    expect(ask('Was kannst du?').reply).toContain('durchsuche dein eigenes Kochbuch')
  })
})
