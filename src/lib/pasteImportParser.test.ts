import { describe, expect, it } from 'vitest'
import { parsePastedRecipe } from './pasteImportParser'

describe('parsePastedRecipe', () => {
  it('splits a recipe that uses explicit section headers', () => {
    const result = parsePastedRecipe(`Omelette
Zutaten:
3 Eier
50 g Käse
Zubereitung:
Eier verquirlen.
In der Pfanne stocken lassen.`)
    expect(result.title).toBe('Omelette')
    expect(result.ingredients).toHaveLength(2)
    expect(result.instructions).toHaveLength(2)
    expect(result.confidence).toBe('high')
  })

  it('splits a header-less recipe on the first instruction-looking line', () => {
    const result = parsePastedRecipe(`Tomatensuppe
500 g Tomaten
1 Zwiebel
2 EL Olivenöl
Zwiebel anbraten und Tomaten zugeben.
20 Minuten köcheln lassen und pürieren.`)
    expect(result.title).toBe('Tomatensuppe')
    expect(result.ingredients.map((i) => i.name)).toEqual(['Tomaten', 'Zwiebel', 'Olivenöl'])
    expect(result.instructions).toHaveLength(2)
  })

  it('strips leading step numbers', () => {
    const result = parsePastedRecipe(`Test
200 g Mehl
1. Mehl abwiegen.
2. Teig kneten.`)
    expect(result.instructions).toEqual(['Mehl abwiegen.', 'Teig kneten.'])
  })

  it('falls back to a placeholder title and low confidence on junk input', () => {
    const result = parsePastedRecipe('irgendwas')
    expect(result.title).toBe('irgendwas')
    expect(result.confidence).toBe('low')
  })

  it('returns empty output for empty input', () => {
    const result = parsePastedRecipe('   \n  ')
    expect(result.ingredients).toHaveLength(0)
    expect(result.instructions).toHaveLength(0)
  })
})
