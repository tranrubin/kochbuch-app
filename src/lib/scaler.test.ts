import { describe, expect, it } from 'vitest'
import { parseIngredientLine } from './ingredientParser'
import { scaleIngredient } from './scaler'
import { formatQuantity } from './quantityFormat'

describe('scaleIngredient', () => {
  it('scales a parsed quantity by the serving factor', () => {
    const result = scaleIngredient(parseIngredientLine('500 g Mehl'), 4, 6)
    expect(result.quantity).toBe(750)
    expect(result.displayQuantity).toBe('750')
    expect(result.wasScaled).toBe(true)
  })

  it('scales both ends of a range', () => {
    const result = scaleIngredient(parseIngredientLine('2-3 Knoblauchzehen'), 2, 4)
    expect(result.quantity).toBe(4)
    expect(result.quantityMax).toBe(6)
    expect(result.displayQuantity).toBe('4–6')
  })

  it('leaves unscalable lines untouched', () => {
    const result = scaleIngredient(parseIngredientLine('Salz nach Geschmack'), 2, 8)
    expect(result.wasScaled).toBe(false)
    expect(result.displayQuantity).toBe('')
  })

  it('renders halved discrete items as a fraction rather than a decimal', () => {
    const result = scaleIngredient(parseIngredientLine('3 Eier'), 4, 2)
    expect(result.displayQuantity).toBe('1½')
  })

  it('is a no-op when target equals base servings', () => {
    const result = scaleIngredient(parseIngredientLine('250 g Spaghetti'), 2, 2)
    expect(result.quantity).toBe(250)
    expect(result.wasScaled).toBe(false)
  })

  it('guards against a zero base serving count', () => {
    const result = scaleIngredient(parseIngredientLine('100 g Reis'), 0, 4)
    expect(result.wasScaled).toBe(false)
  })
})

describe('formatQuantity', () => {
  it('rounds bulk weights to whole numbers', () => {
    expect(formatQuantity(166.6666, 'g')).toBe('167')
  })

  it('uses nice fractions for small discrete amounts', () => {
    expect(formatQuantity(0.5, 'TL')).toBe('½')
    expect(formatQuantity(2.25, 'Stück')).toBe('2¼')
    expect(formatQuantity(0.3333, 'Tasse')).toBe('⅓')
  })

  it('returns an empty string for a non-positive amount', () => {
    expect(formatQuantity(0, 'g')).toBe('')
  })
})
