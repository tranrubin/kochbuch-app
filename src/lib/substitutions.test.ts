import { describe, expect, it } from 'vitest'
import { findSubstitutions } from './substitutions'
import { parseIngredientLine } from './ingredientParser'

const parse = (lines: string[]) => lines.map((l) => parseIngredientLine(l))

describe('findSubstitutions', () => {
  it('suggests a healthier fat for butter', () => {
    const [match] = findSubstitutions(parse(['200 g Butter']))
    expect(match.healthier).toBe('Olivenöl')
  })

  it('does not treat peanut butter as butter', () => {
    const matches = findSubstitutions(parse(['1 EL Erdnussbutter']))
    expect(matches[0].healthier).toContain('Erdnussmus')
  })

  it('leaves already-healthy ingredients alone', () => {
    expect(findSubstitutions(parse(['200 g Vollkornnudeln', '3 Tomaten']))).toHaveLength(0)
  })

  it('prefers the more specific rule for heavy cream', () => {
    const [match] = findSubstitutions(parse(['100 ml Schlagsahne']))
    expect(match.healthier).toContain('Magerquark')
  })
})
