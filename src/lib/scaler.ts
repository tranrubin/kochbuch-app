import type { Ingredient } from '../types'
import { formatQuantityRange } from './quantityFormat'

export interface ScaledIngredient extends Ingredient {
  displayQuantity: string
  wasScaled: boolean
}

export function scaleIngredient(
  ingredient: Ingredient,
  baseServings: number,
  targetServings: number,
): ScaledIngredient {
  const canScale =
    ingredient.scalable &&
    ingredient.quantity !== null &&
    baseServings > 0 &&
    targetServings > 0

  if (!canScale) {
    return {
      ...ingredient,
      displayQuantity:
        ingredient.quantity !== null
          ? formatQuantityRange(ingredient.quantity, ingredient.quantityMax, ingredient.unit)
          : '',
      wasScaled: false,
    }
  }

  const factor = targetServings / baseServings
  const quantity = (ingredient.quantity as number) * factor
  const quantityMax = ingredient.quantityMax !== null ? ingredient.quantityMax * factor : null

  return {
    ...ingredient,
    quantity,
    quantityMax,
    displayQuantity: formatQuantityRange(quantity, quantityMax, ingredient.unit),
    wasScaled: factor !== 1,
  }
}

export function scaleIngredients(
  ingredients: Ingredient[],
  baseServings: number,
  targetServings: number,
): ScaledIngredient[] {
  return ingredients.map((ingredient) => scaleIngredient(ingredient, baseServings, targetServings))
}

export function scaleNutritionTotal(perServing: number, servings: number): number {
  return Math.round(perServing * servings)
}
