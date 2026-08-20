import { looksLikeIngredient, parseIngredientLines } from './ingredientParser'
import type { Ingredient } from '../types'

export interface ParsedImport {
  title: string
  ingredients: Ingredient[]
  instructions: string[]
  confidence: 'high' | 'low'
}

const INGREDIENT_HEADERS = /^\s*(zutaten|ingredients|du brauchst|einkaufsliste)\s*:?\s*$/i
const INSTRUCTION_HEADERS = /^\s*(zubereitung|anleitung|schritte|instructions|method|directions|so geht'?s)\s*:?\s*$/i

const COOKING_VERBS = [
  'erhitze', 'erhitzen', 'mische', 'mischen', 'vermenge', 'rühre', 'rühren', 'backe', 'backen',
  'brate', 'braten', 'koche', 'kochen', 'schneide', 'schneiden', 'gib', 'gebe', 'füge', 'würze',
  'schäle', 'servier', 'vorheizen', 'abschmecken', 'anbraten', 'zugeben', 'verrühren', 'kneten',
  'preheat', 'heat', 'mix', 'stir', 'bake', 'fry', 'cook', 'chop', 'add', 'season', 'serve', 'combine',
]

function looksLikeInstruction(line: string): boolean {
  const trimmed = line.trim()
  if (/^\d+[.)]\s/.test(trimmed)) return true
  if (trimmed.length > 90) return true

  const words = trimmed.toLowerCase().replace(/[.,:;!?]/g, '').split(/\s+/)
  // A cooking verb anywhere makes it a step: "Zwiebel anbraten und Tomaten zugeben."
  if (words.some((word) => COOKING_VERBS.includes(word))) return true

  // Ingredient lines are labels, not sentences — a trailing period plus several
  // words is the clearest signal that a step slipped into the ingredient block.
  return trimmed.endsWith('.') && words.length >= 4
}

function cleanStep(line: string): string {
  return line.replace(/^\s*(?:schritt\s*)?\d+[.)]\s*/i, '').trim()
}

export function parsePastedRecipe(rawText: string): ParsedImport {
  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean)
  if (lines.length === 0) {
    return { title: '', ingredients: [], instructions: [], confidence: 'low' }
  }

  const ingredientHeaderIndex = lines.findIndex((l) => INGREDIENT_HEADERS.test(l))
  const instructionHeaderIndex = lines.findIndex((l) => INSTRUCTION_HEADERS.test(l))
  const hasHeaders = ingredientHeaderIndex !== -1 || instructionHeaderIndex !== -1

  let title = ''
  const ingredientLines: string[] = []
  const instructionLines: string[] = []

  if (hasHeaders) {
    const firstHeader = Math.min(
      ...[ingredientHeaderIndex, instructionHeaderIndex].filter((i) => i !== -1),
    )
    title = lines.slice(0, firstHeader).find((l) => l.length < 80) ?? ''

    for (let i = 0; i < lines.length; i += 1) {
      if (i === ingredientHeaderIndex || i === instructionHeaderIndex) continue
      if (i < firstHeader) continue
      const inInstructions =
        instructionHeaderIndex !== -1 &&
        i > instructionHeaderIndex &&
        (ingredientHeaderIndex === -1 || instructionHeaderIndex > ingredientHeaderIndex || i < ingredientHeaderIndex)
      if (inInstructions) instructionLines.push(lines[i])
      else ingredientLines.push(lines[i])
    }
  } else {
    // No headers: first plausible line is the title, then a one-way switch from
    // ingredients to instructions on the first instruction-looking line.
    const titleIndex = lines.findIndex((l) => l.length < 80 && !looksLikeInstruction(l))
    title = titleIndex === -1 ? '' : lines[titleIndex]

    let inInstructions = false
    lines.forEach((line, index) => {
      if (index === titleIndex) return
      if (!inInstructions && looksLikeInstruction(line)) inInstructions = true
      if (inInstructions) instructionLines.push(line)
      else if (looksLikeIngredient(line)) ingredientLines.push(line)
      else instructionLines.push(line)
    })
  }

  const instructions = instructionLines
    .flatMap((line) =>
      line.length > 220 ? line.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/) : [line],
    )
    .map(cleanStep)
    .filter(Boolean)

  const ingredients = parseIngredientLines(ingredientLines.join('\n'))
  const parsedCount = ingredients.filter((i) => i.quantity !== null).length

  return {
    title: title || 'Importiertes Rezept',
    ingredients,
    instructions,
    confidence: hasHeaders || (parsedCount >= 2 && instructions.length >= 2) ? 'high' : 'low',
  }
}
