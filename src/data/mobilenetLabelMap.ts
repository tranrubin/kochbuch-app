import type { GoalTag } from '../types'

export interface FoodLabel {
  /** ImageNet class name as MobileNet reports it. */
  label: string
  dishName: string
  categoryId: string
  searchTerms: string[]
  goalHint?: GoalTag
}

/**
 * MobileNet is an ImageNet classifier, not a food recogniser — only a small
 * slice of its 1000 classes are dishes. Anything outside this curated list is
 * treated as "not recognised" rather than shown as a confident wrong answer.
 *
 * Deliberately excludes tableware classes (plate, cup, menu): they match almost
 * any food photo and tell the user nothing.
 */
export const FOOD_LABELS: FoodLabel[] = [
  { label: 'pizza, pizza pie', dishName: 'Pizza', categoryId: 'dinner', searchTerms: ['pizza'], goalHint: 'bulk' },
  { label: 'carbonara', dishName: 'Pasta Carbonara', categoryId: 'lunch', searchTerms: ['carbonara', 'pasta'], goalHint: 'bulk' },
  { label: 'cheeseburger', dishName: 'Cheeseburger', categoryId: 'dinner', searchTerms: ['burger'], goalHint: 'bulk' },
  { label: 'hotdog, hot dog, red hot', dishName: 'Hot Dog', categoryId: 'lunch', searchTerms: ['hot dog', 'wurst'] },
  { label: 'burrito', dishName: 'Burrito', categoryId: 'lunch', searchTerms: ['burrito', 'wrap'] },
  { label: 'guacamole', dishName: 'Guacamole', categoryId: 'lunch', searchTerms: ['avocado', 'guacamole'], goalHint: 'cut' },
  { label: 'bagel, beigel', dishName: 'Bagel', categoryId: 'breakfast', searchTerms: ['bagel', 'brot'] },
  { label: 'pretzel', dishName: 'Brezel', categoryId: 'breakfast', searchTerms: ['brezel', 'brot'] },
  { label: 'French loaf', dishName: 'Baguette', categoryId: 'breakfast', searchTerms: ['brot', 'baguette'] },
  { label: 'ice cream, icecream', dishName: 'Eiscreme', categoryId: 'desserts', searchTerms: ['eis', 'dessert'] },
  { label: 'ice lolly, lolly, lollipop, popsicle', dishName: 'Eis am Stiel', categoryId: 'desserts', searchTerms: ['eis'] },
  { label: 'trifle', dishName: 'Dessert im Glas', categoryId: 'desserts', searchTerms: ['dessert', 'creme'] },
  { label: 'chocolate sauce, chocolate syrup', dishName: 'Schokoladendessert', categoryId: 'desserts', searchTerms: ['schokolade'] },
  { label: 'meat loaf, meatloaf', dishName: 'Hackbraten', categoryId: 'dinner', searchTerms: ['hackfleisch', 'braten'], goalHint: 'bulk' },
  { label: 'hot pot, hotpot', dishName: 'Eintopf', categoryId: 'dinner', searchTerms: ['eintopf', 'suppe'] },
  { label: 'consomme', dishName: 'Klare Suppe', categoryId: 'dinner', searchTerms: ['suppe', 'brühe'], goalHint: 'cut' },
  { label: 'soup bowl', dishName: 'Suppe', categoryId: 'dinner', searchTerms: ['suppe'], goalHint: 'cut' },
  { label: 'mashed potato', dishName: 'Kartoffelpüree', categoryId: 'dinner', searchTerms: ['kartoffel'] },
  { label: 'espresso', dishName: 'Espresso', categoryId: 'drinks', searchTerms: ['kaffee', 'espresso'] },
  { label: 'eggnog', dishName: 'Cremiges Getränk', categoryId: 'drinks', searchTerms: ['shake', 'smoothie'] },
  { label: 'red wine', dishName: 'Rotwein', categoryId: 'drinks', searchTerms: ['wein'] },
  { label: 'strawberry', dishName: 'Erdbeeren', categoryId: 'desserts', searchTerms: ['beeren', 'obst'], goalHint: 'cut' },
  { label: 'banana', dishName: 'Banane', categoryId: 'breakfast', searchTerms: ['banane', 'smoothie'] },
  { label: 'orange', dishName: 'Orange', categoryId: 'breakfast', searchTerms: ['obst'], goalHint: 'cut' },
  { label: 'lemon', dishName: 'Zitrone', categoryId: 'drinks', searchTerms: ['zitrone'] },
  { label: 'broccoli', dishName: 'Brokkoli', categoryId: 'dinner', searchTerms: ['brokkoli', 'gemüse'], goalHint: 'cut' },
  { label: 'cauliflower', dishName: 'Blumenkohl', categoryId: 'dinner', searchTerms: ['blumenkohl', 'gemüse'], goalHint: 'cut' },
  { label: 'cucumber, cuke', dishName: 'Gurke', categoryId: 'lunch', searchTerms: ['gurke', 'salat'], goalHint: 'cut' },
  { label: 'bell pepper', dishName: 'Paprika', categoryId: 'lunch', searchTerms: ['paprika', 'gemüse'], goalHint: 'cut' },
  { label: 'mushroom', dishName: 'Pilze', categoryId: 'dinner', searchTerms: ['pilze', 'champignons'], goalHint: 'cut' },
  { label: 'pomegranate', dishName: 'Granatapfel', categoryId: 'desserts', searchTerms: ['obst'] },
  { label: 'pineapple, ananas', dishName: 'Ananas', categoryId: 'desserts', searchTerms: ['obst'] },
  { label: 'corn', dishName: 'Mais', categoryId: 'lunch', searchTerms: ['mais'] },
  { label: 'spaghetti squash', dishName: 'Kürbis', categoryId: 'dinner', searchTerms: ['kürbis'], goalHint: 'cut' },
  { label: 'zucchini, courgette', dishName: 'Zucchini', categoryId: 'dinner', searchTerms: ['zucchini', 'gemüse'], goalHint: 'cut' },
  { label: 'butternut squash', dishName: 'Butternusskürbis', categoryId: 'dinner', searchTerms: ['kürbis'], goalHint: 'cut' },
  { label: 'acorn squash', dishName: 'Kürbis', categoryId: 'dinner', searchTerms: ['kürbis'], goalHint: 'cut' },
  { label: 'wok', dishName: 'Wok-Gericht', categoryId: 'dinner', searchTerms: ['wok', 'pfanne'] },
  { label: 'frying pan, frypan, skillet', dishName: 'Pfannengericht', categoryId: 'dinner', searchTerms: ['pfanne'] },
]

const byLabel = new Map(FOOD_LABELS.map((entry) => [entry.label, entry]))

export function lookupFoodLabel(label: string): FoodLabel | null {
  return byLabel.get(label) ?? null
}
