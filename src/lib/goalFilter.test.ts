import { describe, expect, it } from 'vitest'
import { goalScore, matchesGoal } from './goalFilter'
import { queryRecipes } from './recipeQuery'
import { seedRecipes } from '../data/seedRecipes'

const find = (id: string) => seedRecipes.find((r) => r.id === id)!

describe('goalScore', () => {
  it('gives a perfect score to an explicitly tagged recipe', () => {
    expect(goalScore(find('seed_greek_salad'), 'cut')).toBe(1)
  })

  it('scores a heavy recipe poorly for cutting', () => {
    expect(goalScore(find('seed_chocolate_cake'), 'cut')).toBeLessThan(0.6)
  })

  it('rates a calorie-dense recipe well for bulking', () => {
    expect(matchesGoal(find('seed_pizza_margherita'), 'bulk')).toBe(true)
  })
})

describe('queryRecipes', () => {
  it('filters by category', () => {
    const result = queryRecipes(seedRecipes, { categoryId: 'breakfast' })
    expect(result.every((r) => r.categoryId === 'breakfast')).toBe(true)
    expect(result.length).toBeGreaterThan(0)
  })

  it('searches across title, tags and ingredients', () => {
    expect(queryRecipes(seedRecipes, { search: 'basilikum' }).length).toBeGreaterThan(0)
    expect(queryRecipes(seedRecipes, { search: 'pasta' }).length).toBeGreaterThan(1)
  })

  it('applies a calorie ceiling', () => {
    const result = queryRecipes(seedRecipes, { maxCalories: 400 })
    expect(result.every((r) => r.nutritionPerServing.caloriesKcal <= 400)).toBe(true)
  })

  it('combines filters conjunctively', () => {
    const result = queryRecipes(seedRecipes, { goal: 'cut', maxTimeMinutes: 20 })
    expect(result.every((r) => r.prepTimeMinutes <= 20)).toBe(true)
  })

  it('returns an empty list rather than throwing when nothing matches', () => {
    expect(queryRecipes(seedRecipes, { search: 'seeigel' })).toEqual([])
  })
})
