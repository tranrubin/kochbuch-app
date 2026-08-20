import { describe, expect, it } from 'vitest'
import { looksLikeIngredient, parseIngredientLine, parseQuantityToken } from './ingredientParser'

describe('parseQuantityToken', () => {
  it('parses integers and decimals with either separator', () => {
    expect(parseQuantityToken('3')).toBe(3)
    expect(parseQuantityToken('1.5')).toBe(1.5)
    expect(parseQuantityToken('1,5')).toBe(1.5)
  })

  it('parses ascii, unicode and mixed fractions', () => {
    expect(parseQuantityToken('1/2')).toBe(0.5)
    expect(parseQuantityToken('½')).toBe(0.5)
    expect(parseQuantityToken('1 1/2')).toBe(1.5)
    expect(parseQuantityToken('1½')).toBe(1.5)
  })

  it('rejects non-numeric input and division by zero', () => {
    expect(parseQuantityToken('Salz')).toBeNull()
    expect(parseQuantityToken('1/0')).toBeNull()
    expect(parseQuantityToken('')).toBeNull()
  })
})

describe('parseIngredientLine', () => {
  it('splits quantity, german unit and name', () => {
    const result = parseIngredientLine('500 g Rinderhackfleisch')
    expect(result.quantity).toBe(500)
    expect(result.unit).toBe('g')
    expect(result.name).toBe('Rinderhackfleisch')
    expect(result.scalable).toBe(true)
  })

  it('normalises unit aliases across languages', () => {
    expect(parseIngredientLine('2 EL Olivenöl').unit).toBe('EL')
    expect(parseIngredientLine('2 tbsp olive oil').unit).toBe('EL')
    expect(parseIngredientLine('1 cup flour').unit).toBe('Tasse')
  })

  it('keeps a trailing preparation note out of the name', () => {
    const result = parseIngredientLine('1 Zwiebel, fein gewürfelt')
    expect(result.name).toBe('Zwiebel')
    expect(result.notes).toBe('fein gewürfelt')
  })

  it('parses ranges into quantity and quantityMax', () => {
    const result = parseIngredientLine('2-3 Knoblauchzehen')
    expect(result.quantity).toBe(2)
    expect(result.quantityMax).toBe(3)
  })

  it('marks unparsable lines as unscalable but keeps the text', () => {
    const result = parseIngredientLine('frisches Basilikum')
    expect(result.quantity).toBeNull()
    expect(result.scalable).toBe(false)
    expect(result.name).toBe('frisches Basilikum')
  })

  it('never scales "nach Geschmack" lines even with a quantity', () => {
    const result = parseIngredientLine('1 Prise Salz nach Geschmack')
    expect(result.quantity).toBe(1)
    expect(result.scalable).toBe(false)
  })

  it('strips list bullets', () => {
    expect(parseIngredientLine('- 250 g Spaghetti').name).toBe('Spaghetti')
  })

  it('handles a quantity with no unit', () => {
    const result = parseIngredientLine('4 Eier')
    expect(result.quantity).toBe(4)
    expect(result.unit).toBeNull()
    expect(result.name).toBe('Eier')
  })
})

describe('looksLikeIngredient', () => {
  it('accepts short quantity-led lines', () => {
    expect(looksLikeIngredient('200 g Mehl')).toBe(true)
    expect(looksLikeIngredient('Salz')).toBe(true)
  })

  it('rejects multi-sentence instruction text', () => {
    expect(looksLikeIngredient('Zwiebeln anbraten. Danach Tomaten zugeben.')).toBe(false)
    expect(
      looksLikeIngredient('Den Teig mindestens acht Stunden bei Raumtemperatur gehen lassen bis er sich verdoppelt hat'),
    ).toBe(false)
  })
})
