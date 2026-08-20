import type { Difficulty, GoalTag } from '../types'

export const GOAL_KEYWORDS: Record<GoalTag, string[]> = {
  cut: ['abnehmen', 'diät', 'diaet', 'kalorienarm', 'leicht', 'low carb', 'lowcarb', 'schlank', 'definition', 'cut'],
  bulk: ['zunehmen', 'muskelaufbau', 'masse', 'aufbauen', 'bulk', 'kalorienreich', 'deftig', 'sättigend'],
  maintain: ['halten', 'ausgewogen', 'normal', 'maintain'],
}

export const CATEGORY_KEYWORDS: Record<string, string[]> = {
  breakfast: ['frühstück', 'fruehstueck', 'morgens', 'breakfast', 'morgen'],
  lunch: ['mittag', 'mittagessen', 'lunch'],
  dinner: ['abend', 'abendessen', 'dinner', 'abends'],
  drinks: ['getränk', 'getraenk', 'trinken', 'smoothie', 'shake', 'drink'],
  desserts: ['dessert', 'nachtisch', 'süß', 'suess', 'kuchen', 'nachspeise'],
}

export const DIFFICULTY_KEYWORDS: Record<Difficulty, string[]> = {
  easy: ['einfach', 'leicht zu kochen', 'anfänger', 'simpel'],
  medium: ['mittel'],
  hard: ['aufwendig', 'schwer', 'anspruchsvoll'],
}

export const QUICK_KEYWORDS = ['schnell', 'fix', 'eilig', 'wenig zeit', 'quick', '15 minuten', '20 minuten']
export const PROTEIN_KEYWORDS = ['eiweiß', 'eiweiss', 'protein', 'proteinreich']
export const FAVORITE_KEYWORDS = ['favorit', 'lieblings', 'gemerkt', 'gespeichert']

export const HELP_KEYWORDS = ['was kannst du', 'hilfe', 'help', 'wie funktioniert']

/** Ingredient mentioned after these words: "etwas mit Hähnchen". */
export const INGREDIENT_TRIGGERS = ['mit ', 'aus ', 'with ']
