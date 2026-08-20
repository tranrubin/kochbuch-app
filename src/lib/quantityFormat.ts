import { isDiscreteUnit } from '../data/unitAliases'

const NICE_FRACTIONS: Array<[number, string]> = [
  [0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.375, '⅜'], [0.5, '½'],
  [0.625, '⅝'], [2 / 3, '⅔'], [0.75, '¾'], [0.875, '⅞'],
]

const FRACTION_TOLERANCE = 0.02

/** Formats a scaled quantity into something a human wants to read on a shopping list. */
export function formatQuantity(value: number, unit: string | null): string {
  if (!Number.isFinite(value) || value <= 0) return ''

  // Large weights/volumes: whole numbers are more useful than fractions.
  if (!isDiscreteUnit(unit) && value >= 10) return String(Math.round(value))

  const whole = Math.floor(value)
  const remainder = value - whole

  if (remainder < FRACTION_TOLERANCE) return String(whole || Math.round(value * 100) / 100)

  for (const [decimal, glyph] of NICE_FRACTIONS) {
    if (Math.abs(remainder - decimal) < FRACTION_TOLERANCE) {
      return whole > 0 ? `${whole}${glyph}` : glyph
    }
  }

  if (1 - remainder < FRACTION_TOLERANCE) return String(whole + 1)

  const rounded = Math.round(value * 10) / 10
  return rounded < 1 ? String(Math.round(value * 100) / 100) : String(rounded)
}

export function formatQuantityRange(min: number, max: number | null, unit: string | null): string {
  const low = formatQuantity(min, unit)
  if (max === null) return low
  return `${low}–${formatQuantity(max, unit)}`
}
