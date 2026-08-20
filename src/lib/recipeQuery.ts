import type { Recipe, RecipeFilters } from '../types'
import { goalScore, matchesGoal } from './goalFilter'

function normalise(value: string): string {
  return value.toLowerCase().trim()
}

function haystack(recipe: Recipe): string {
  return normalise(
    [
      recipe.title,
      recipe.subtitle,
      recipe.customTags.join(' '),
      recipe.ingredients.map((i) => i.name).join(' '),
    ].join(' '),
  )
}

export function countActiveFilters(filters: RecipeFilters): number {
  let count = 0
  if (filters.goal) count += 1
  if (filters.maxCalories) count += 1
  if (filters.minProteinG) count += 1
  if (filters.maxTimeMinutes) count += 1
  if (filters.difficulty) count += 1
  if (filters.favoritesOnly) count += 1
  if (filters.tags?.length) count += filters.tags.length
  return count
}

/** Single source of truth for search, filter sheet and the chat assistant. */
export function queryRecipes(recipes: Recipe[], filters: RecipeFilters): Recipe[] {
  const search = filters.search ? normalise(filters.search) : ''
  const ingredient = filters.ingredient ? normalise(filters.ingredient) : ''

  const matched = recipes.filter((recipe) => {
    if (filters.categoryId && recipe.categoryId !== filters.categoryId) return false
    if (filters.favoritesOnly && !recipe.isFavorite) return false
    if (filters.difficulty && recipe.difficulty !== filters.difficulty) return false
    if (filters.maxTimeMinutes && recipe.prepTimeMinutes > filters.maxTimeMinutes) return false
    if (filters.maxCalories && recipe.nutritionPerServing.caloriesKcal > filters.maxCalories) return false
    if (filters.minProteinG && recipe.nutritionPerServing.proteinG < filters.minProteinG) return false
    if (filters.goal && !matchesGoal(recipe, filters.goal)) return false
    if (filters.tags?.length && !filters.tags.every((tag) => recipe.customTags.includes(tag))) return false
    if (search && !haystack(recipe).includes(search)) return false
    if (ingredient && !recipe.ingredients.some((i) => normalise(i.name).includes(ingredient))) return false
    return true
  })

  return matched.sort((a, b) => {
    if (filters.goal) {
      const diff = goalScore(b, filters.goal) - goalScore(a, filters.goal)
      if (Math.abs(diff) > 0.01) return diff
    }
    if (a.isStandard !== b.isStandard) return a.isStandard ? -1 : 1
    if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1
    return b.rating - a.rating
  })
}

export function collectTags(recipes: Recipe[]): string[] {
  const tags = new Set<string>()
  for (const recipe of recipes) for (const tag of recipe.customTags) tags.add(tag)
  return [...tags].sort()
}
