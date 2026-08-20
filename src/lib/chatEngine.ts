import type { Category, GoalTag, Recipe, RecipeFilters } from '../types'
import {
  CATEGORY_KEYWORDS, DIFFICULTY_KEYWORDS, FAVORITE_KEYWORDS, GOAL_KEYWORDS,
  HELP_KEYWORDS, INGREDIENT_TRIGGERS, PROTEIN_KEYWORDS, QUICK_KEYWORDS,
} from '../data/chatKeywords'
import { queryRecipes } from './recipeQuery'

export interface ChatAnswer {
  reply: string
  recipes: Recipe[]
  filters: RecipeFilters
}

const STOP_WORDS = new Set([
  'ein', 'eine', 'einen', 'etwas', 'was', 'kann', 'ich', 'machen', 'kochen', 'essen',
  'gibt', 'es', 'für', 'mir', 'du', 'hast', 'zeig', 'zeige', 'suche', 'hätte', 'gerne',
  'rezept', 'rezepte', 'gericht', 'gerichte', 'bitte', 'mal', 'der', 'die', 'das', 'und',
])

function extractIngredient(question: string): string | null {
  for (const trigger of INGREDIENT_TRIGGERS) {
    const index = question.indexOf(trigger)
    if (index === -1) continue
    const after = question.slice(index + trigger.length).trim()
    const word = after.split(/[\s,.?!]+/)[0]
    if (word && word.length > 2 && !STOP_WORDS.has(word)) return word
  }
  return null
}

function extractMaxCalories(question: string): number | null {
  const match = question.match(/(?:unter|weniger als|max(?:imal)?|under|below)\s*(\d{2,4})\s*(?:kcal|kalorien|calories)?/)
  return match ? Number.parseInt(match[1], 10) : null
}

function extractMaxTime(question: string): number | null {
  const match = question.match(/(?:in|unter|max(?:imal)?|innerhalb von)\s*(\d{1,3})\s*(?:min|minuten|minutes)/)
  if (match) return Number.parseInt(match[1], 10)
  return QUICK_KEYWORDS.some((k) => question.includes(k)) ? 30 : null
}

export function buildFilters(question: string): RecipeFilters {
  const q = question.toLowerCase()
  const filters: RecipeFilters = {}

  for (const [goal, keywords] of Object.entries(GOAL_KEYWORDS)) {
    if (keywords.some((k) => q.includes(k))) { filters.goal = goal as GoalTag; break }
  }
  for (const [categoryId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((k) => q.includes(k))) { filters.categoryId = categoryId; break }
  }
  for (const [difficulty, keywords] of Object.entries(DIFFICULTY_KEYWORDS)) {
    if (keywords.some((k) => q.includes(k))) { filters.difficulty = difficulty as never; break }
  }
  if (PROTEIN_KEYWORDS.some((k) => q.includes(k))) filters.minProteinG = 25
  if (FAVORITE_KEYWORDS.some((k) => q.includes(k))) filters.favoritesOnly = true

  const maxCalories = extractMaxCalories(q)
  if (maxCalories) filters.maxCalories = maxCalories

  const maxTime = extractMaxTime(q)
  if (maxTime) filters.maxTimeMinutes = maxTime

  const ingredient = extractIngredient(q)
  if (ingredient) filters.ingredient = ingredient

  return filters
}

function capitalise(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

function describeFilters(filters: RecipeFilters, categories: Category[]): string {
  const parts: string[] = []
  if (filters.goal) parts.push(GOAL_PHRASES[filters.goal])
  if (filters.categoryId) {
    const name = categories.find((c) => c.id === filters.categoryId)?.name
    if (name) parts.push(`aus ${name}`)
  }
  if (filters.minProteinG) parts.push('proteinreich')
  if (filters.maxCalories) parts.push(`unter ${filters.maxCalories} kcal`)
  if (filters.maxTimeMinutes) parts.push(`in ${filters.maxTimeMinutes} Minuten`)
  if (filters.ingredient) parts.push(`mit ${capitalise(filters.ingredient)}`)
  if (filters.favoritesOnly) parts.push('aus deinen Favoriten')
  return parts.join(', ')
}

const GOAL_PHRASES: Record<GoalTag, string> = {
  cut: 'zum Abnehmen',
  bulk: 'zum Zunehmen',
  maintain: 'zum Gewicht halten',
}

const HELP_REPLY =
  'Ich durchsuche dein eigenes Kochbuch. Frag mich zum Beispiel: "Was kann ich abnehmen-freundlich kochen?", ' +
  '"Etwas mit Hähnchen", "Proteinreiches Frühstück" oder "Schnelles Abendessen unter 500 kcal".'

export function askChatbot(
  question: string,
  recipes: Recipe[],
  categories: Category[],
): ChatAnswer {
  const q = question.toLowerCase().trim()

  if (!q) return { reply: 'Stell mir einfach eine Frage zu deinen Rezepten.', recipes: [], filters: {} }
  if (HELP_KEYWORDS.some((k) => q.includes(k))) return { reply: HELP_REPLY, recipes: [], filters: {} }

  const filters = buildFilters(q)
  const hasFilters = Object.keys(filters).length > 0

  // Nothing recognised — fall back to a plain text search over the whole question.
  const effective = hasFilters ? filters : { search: q.replace(/[?!.]/g, '') }
  let matches = queryRecipes(recipes, effective)

  // Relax an over-constrained query rather than returning nothing.
  if (matches.length === 0 && hasFilters) {
    const { maxCalories: _c, maxTimeMinutes: _t, minProteinG: _p, ...relaxed } = filters
    matches = queryRecipes(recipes, relaxed)
    if (matches.length > 0) {
      const relaxedDescription = describeFilters(relaxed, categories)
      return {
        reply: relaxedDescription
          ? `Genau das hatte ich nicht — das kommt am nächsten (${relaxedDescription}):`
          : 'Genau das hatte ich nicht, aber das kommt am nächsten:',
        recipes: matches.slice(0, 3),
        filters: relaxed,
      }
    }
  }

  if (matches.length === 0) {
    return {
      reply: 'Dazu habe ich noch nichts in deinem Kochbuch. Leg das Rezept an, dann finde ich es beim nächsten Mal.',
      recipes: [],
      filters: effective,
    }
  }

  const shown = Math.min(matches.length, 3)
  const description = describeFilters(filters, categories)
  const subject = shown === 1 ? 'Hier ist ein Rezept' : `Hier sind ${shown} Rezepte`
  const intro = description ? `${subject} ${description}:` : `${subject} dazu:`

  return { reply: intro, recipes: matches.slice(0, 3), filters: effective }
}
