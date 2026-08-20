import type { Ingredient } from '../types'
import { UNSCALABLE_PHRASES, resolveUnit } from '../data/unitAliases'

const UNICODE_FRACTIONS: Record<string, number> = {
  '½': 0.5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 0.25, '¾': 0.75,
  '⅕': 0.2, '⅖': 0.4, '⅗': 0.6, '⅘': 0.8, '⅙': 1 / 6, '⅚': 5 / 6,
  '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875,
}

/** Parses "1", "1.5", "1,5", "1/2", "1 1/2", "½", "1½" into a number. */
export function parseQuantityToken(raw: string): number | null {
  const token = raw.trim()
  if (!token) return null

  const fraction = (numerator: string, denominator: string): number | null => {
    const d = Number.parseInt(denominator, 10)
    return d === 0 ? null : Number.parseInt(numerator, 10) / d
  }

  // "1 1/2" — whole number plus an ascii fraction.
  const mixedAscii = token.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/)
  if (mixedAscii) {
    const part = fraction(mixedAscii[2], mixedAscii[3])
    return part === null ? null : Number.parseInt(mixedAscii[1], 10) + part
  }

  // "1/2" — bare ascii fraction. Checked before the plain-number branch so the
  // numerator is not consumed as a standalone whole number.
  const bareAscii = token.match(/^(\d+)\s*\/\s*(\d+)$/)
  if (bareAscii) return fraction(bareAscii[1], bareAscii[2])

  // "1½" or "½" — optional whole number plus a unicode fraction glyph.
  const unicode = token.match(/^(\d*)\s*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/)
  if (unicode) {
    const whole = unicode[1] ? Number.parseInt(unicode[1], 10) : 0
    return whole + UNICODE_FRACTIONS[unicode[2]]
  }

  const plain = token.match(/^\d+(?:[.,]\d+)?$/)
  if (plain) return Number.parseFloat(token.replace(',', '.'))

  return null
}

const QUANTITY_PATTERN = String.raw`\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|\d*\s*[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]`

/** True when a line looks like an ingredient rather than an instruction sentence. */
export function looksLikeIngredient(line: string): boolean {
  const trimmed = line.trim()
  if (!trimmed) return false
  if (/[.!?]\s+\S/.test(trimmed)) return false
  if (trimmed.length > 90) return false
  if (new RegExp(`^\\s*(?:${QUANTITY_PATTERN})`).test(trimmed)) return true
  return trimmed.length <= 45 && !/^\d+\./.test(trimmed)
}

export function parseIngredientLine(rawLine: string, id?: string): Ingredient {
  const rawText = rawLine.trim()
  const ingredientId = id ?? `ing_${crypto.randomUUID()}`
  const base: Ingredient = {
    id: ingredientId,
    rawText,
    quantity: null,
    quantityMax: null,
    unit: null,
    name: rawText,
    scalable: false,
  }

  // Strip list bullets.
  let working = rawText.replace(/^[-•*–—]\s*/, '').trim()
  if (!working) return base

  const lower = working.toLowerCase()
  const forcedUnscalable = UNSCALABLE_PHRASES.some((phrase) => lower.includes(phrase))

  const rangeMatch = working.match(
    new RegExp(`^(${QUANTITY_PATTERN})\\s*(?:-|–|bis|to)\\s*(${QUANTITY_PATTERN})\\s*(.*)$`, 'i'),
  )
  const singleMatch = working.match(new RegExp(`^(${QUANTITY_PATTERN})\\s*(.*)$`))

  let quantity: number | null = null
  let quantityMax: number | null = null

  if (rangeMatch) {
    quantity = parseQuantityToken(rangeMatch[1])
    quantityMax = parseQuantityToken(rangeMatch[2])
    if (quantity !== null && quantityMax !== null) working = rangeMatch[3].trim()
    else { quantity = null; quantityMax = null }
  }

  if (quantity === null && singleMatch) {
    quantity = parseQuantityToken(singleMatch[1])
    if (quantity !== null) working = singleMatch[2].trim()
  }

  // Unit directly after the quantity, e.g. "500 g Mehl".
  let unit: string | null = null
  if (quantity !== null) {
    const unitMatch = working.match(/^([\p{L}]+\.?)\s*(.*)$/u)
    if (unitMatch) {
      const resolved = resolveUnit(unitMatch[1])
      if (resolved) {
        unit = resolved.canonical
        working = unitMatch[2].trim()
      }
    }
  }

  // Trailing preparation note after a comma: "1 Zwiebel, fein gewürfelt".
  let notes: string | undefined
  const commaIndex = working.indexOf(',')
  if (commaIndex > 0) {
    notes = working.slice(commaIndex + 1).trim() || undefined
    working = working.slice(0, commaIndex).trim()
  }

  const name = working || rawText

  return {
    id: ingredientId,
    rawText,
    quantity,
    quantityMax,
    unit,
    name,
    notes,
    scalable: quantity !== null && !forcedUnscalable,
  }
}

export function parseIngredientLines(text: string): Ingredient[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => parseIngredientLine(line))
}
