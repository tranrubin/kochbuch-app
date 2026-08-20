export type GoalTag = 'cut' | 'bulk' | 'maintain'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type ColorToken = 'mint' | 'peach' | 'lavender' | 'sky' | 'blush'
export type RecipeSource = 'manual' | 'pasted' | 'photo-scan' | 'seed'

export interface Ingredient {
  id: string
  rawText: string
  quantity: number | null
  quantityMax: number | null
  unit: string | null
  name: string
  notes?: string
  scalable: boolean
}

export interface InstructionStep {
  id: string
  order: number
  text: string
}

export interface NutritionInfo {
  caloriesKcal: number
  proteinG: number
  fatG: number
  carbsG: number
}

export interface Recipe {
  id: string
  title: string
  subtitle: string
  photoId: string | null
  photoUrl: string | null
  categoryId: string
  customTags: string[]
  goalTags: GoalTag[]
  baseServings: number
  ingredients: Ingredient[]
  instructions: InstructionStep[]
  nutritionPerServing: NutritionInfo
  prepTimeMinutes: number
  difficulty: Difficulty
  rating: number
  badge: string | null
  accent: ColorToken
  isFavorite: boolean
  isStandard: boolean
  source: RecipeSource
  createdAt: string
  updatedAt: string
}

export interface Category {
  id: string
  name: string
  emoji: string
  isCustom: boolean
  accent: ColorToken
  order: number
}

export interface StoredPhoto {
  id: string
  blob: Blob
  createdAt: string
}

export interface AppSettings {
  id: 'settings'
  /** Bumped in seedRecipes.ts so shipped recipe fixes reach existing installs. */
  seedVersion: number
  dailyCalorieGoal: number | null
  activeGoalMode: GoalTag
  hasCompletedOnboarding: boolean
  gridView: boolean
}

export interface RecipeFilters {
  categoryId?: string | null
  search?: string
  goal?: GoalTag | null
  maxCalories?: number | null
  minProteinG?: number | null
  maxTimeMinutes?: number | null
  difficulty?: Difficulty | null
  favoritesOnly?: boolean
  tags?: string[]
  ingredient?: string | null
}
