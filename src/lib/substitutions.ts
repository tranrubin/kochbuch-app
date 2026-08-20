import type { Ingredient } from '../types'
import { SUBSTITUTION_RULES, type SubstitutionRule } from '../data/substitutionsTable'

export interface SubstitutionMatch {
  ingredientId: string
  original: string
  healthier: string
  reason: string
}

function findRule(ingredientName: string): SubstitutionRule | null {
  const haystack = ingredientName.toLowerCase()
  for (const rule of SUBSTITUTION_RULES) {
    if (rule.exclude?.some((term) => haystack.includes(term))) continue
    if (rule.match.some((term) => haystack.includes(term))) return rule
  }
  return null
}

export function findSubstitutions(ingredients: Ingredient[]): SubstitutionMatch[] {
  const matches: SubstitutionMatch[] = []
  for (const ingredient of ingredients) {
    const rule = findRule(`${ingredient.name} ${ingredient.notes ?? ''}`)
    if (rule) {
      matches.push({
        ingredientId: ingredient.id,
        original: ingredient.name,
        healthier: rule.healthier,
        reason: rule.reason,
      })
    }
  }
  return matches
}

export function substitutionMap(ingredients: Ingredient[]): Map<string, SubstitutionMatch> {
  return new Map(findSubstitutions(ingredients).map((m) => [m.ingredientId, m]))
}
