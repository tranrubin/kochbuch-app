import type { GoalTag, Recipe } from '../types'

export const GOAL_LABELS: Record<GoalTag, string> = {
  cut: 'Abnehmen',
  bulk: 'Zunehmen',
  maintain: 'Halten',
}

export const GOAL_DESCRIPTIONS: Record<GoalTag, string> = {
  cut: 'Weniger Kalorien, viel Eiweiß — sättigt ohne zu beschweren.',
  bulk: 'Mehr Kalorien und Kohlenhydrate für Muskelaufbau.',
  maintain: 'Ausgewogen — alles im grünen Bereich.',
}

const PROTEIN_KCAL_PER_G = 4

export function proteinDensity(recipe: Recipe): number {
  const { caloriesKcal, proteinG } = recipe.nutritionPerServing
  if (caloriesKcal <= 0) return 0
  return (proteinG * PROTEIN_KCAL_PER_G) / caloriesKcal
}

/**
 * Score 0-1 for how well a recipe fits a goal. An explicit author tag wins;
 * otherwise fall back to a transparent calorie/protein heuristic.
 */
export function goalScore(recipe: Recipe, goal: GoalTag): number {
  if (recipe.goalTags.includes(goal)) return 1

  const { caloriesKcal, proteinG, carbsG } = recipe.nutritionPerServing

  if (goal === 'cut') {
    const density = proteinDensity(recipe)
    // A low-protein dish stays a poor cutting choice however few calories a
    // portion happens to have — otherwise cake outranks a chicken bowl.
    if (density < 0.15) return 0.2
    const calorieScore = caloriesKcal <= 400 ? 1 : caloriesKcal <= 550 ? 0.6 : 0.2
    const proteinScore = density >= 0.3 ? 1 : density >= 0.2 ? 0.6 : 0.3
    return (calorieScore + proteinScore) / 2
  }

  if (goal === 'bulk') {
    const calorieScore = caloriesKcal >= 600 ? 1 : caloriesKcal >= 450 ? 0.6 : 0.2
    const macroScore = proteinG >= 25 && carbsG >= 50 ? 1 : 0.5
    return (calorieScore + macroScore) / 2
  }

  return caloriesKcal >= 350 && caloriesKcal <= 650 ? 0.8 : 0.4
}

export function matchesGoal(recipe: Recipe, goal: GoalTag): boolean {
  return goalScore(recipe, goal) >= 0.6
}
