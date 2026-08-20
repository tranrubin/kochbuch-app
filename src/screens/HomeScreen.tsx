import { useMemo, useState } from 'react'
import { ChevronRight, MessageCircle, Plus, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCategories, useRecipes, useSettings } from '../hooks/useData'
import { queryRecipes } from '../lib/recipeQuery'
import type { Recipe } from '../types'
import { GOAL_DESCRIPTIONS, GOAL_LABELS } from '../lib/goalFilter'
import { RecipeCard } from '../components/ui/RecipeCard'
import { RecipePhoto } from '../components/ui/RecipePhoto'
import { AddMenu } from '../components/ui/AddMenu'
import { EmptyState } from '../components/ui/EmptyState'
import { ACCENT_BG } from '../lib/theme'

/** Stable reference so the memoised queries below actually cache. */
const NO_RECIPES: Recipe[] = []

export function HomeScreen() {
  const navigate = useNavigate()
  const recipes = useRecipes()
  const categories = useCategories()
  const settings = useSettings()
  const [showAdd, setShowAdd] = useState(false)

  const all = recipes ?? NO_RECIPES
  const goal = settings.activeGoalMode
  const forGoal = useMemo(() => queryRecipes(all, { goal }).slice(0, 6), [all, goal])
  const quick = useMemo(() => queryRecipes(all, { maxTimeMinutes: 30 }).slice(0, 5), [all])
  const recent = useMemo(
    () => [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3),
    [all],
  )

  return (
    <div className="min-h-dvh bg-gradient-to-b from-mint-200 via-mint-50 to-lavender-50 pb-40">
      <div className="screen-pad space-y-6 pt-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[15px] font-semibold text-ink-soft">Dein Kochbuch</p>
            <h1 className="text-[30px] font-extrabold leading-tight">Was kochst du heute?</h1>
          </div>
          <button
            type="button"
            aria-label="Chat-Assistent"
            onClick={() => navigate('/chat')}
            className="tap mt-1 rounded-full bg-white/90 p-3 shadow-card"
          >
            <MessageCircle size={20} strokeWidth={2.4} />
          </button>
        </header>

        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="tap flex w-full items-center justify-between gap-3 rounded-card bg-ink px-5 py-4 text-left text-white shadow-float"
        >
          <span>
            <span className="flex items-center gap-2 text-[13px] font-semibold text-white/60">
              <Sparkles size={14} /> Aktives Ziel
            </span>
            <span className="block pt-0.5 text-[19px] font-extrabold">{GOAL_LABELS[goal]}</span>
            <span className="block pt-0.5 text-[13px] text-white/70">{GOAL_DESCRIPTIONS[goal]}</span>
          </span>
          <ChevronRight size={20} className="shrink-0 text-white/60" />
        </button>

        {all.length === 0 ? (
          <EmptyState
            emoji="👩‍🍳"
            title="Noch keine Rezepte"
            description="Leg dein erstes Rezept an — von Hand, per Textimport oder mit einem Foto."
            action={
              <button type="button" onClick={() => setShowAdd(true)} className="tap rounded-pill bg-ink px-6 py-3 text-[15px] font-bold text-white">
                Los geht’s
              </button>
            }
          />
        ) : (
          <>
            <Section title={`Passend zu "${GOAL_LABELS[goal]}"`} onAll={() => navigate('/recipes')}>
              <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
                {forGoal.map((recipe) => (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => navigate(`/recipe/${recipe.id}`)}
                    className="tap w-[10.5rem] shrink-0 overflow-hidden rounded-card bg-white/90 text-left shadow-card"
                  >
                    <div className={`h-24 ${ACCENT_BG[recipe.accent]}`}>
                      <RecipePhoto recipe={recipe} className="h-full w-full object-cover" />
                    </div>
                    <div className="px-3 pb-3 pt-2">
                      <h3 className="line-clamp-2 text-[15px] font-extrabold leading-tight">{recipe.title}</h3>
                      <p className="pt-1 text-[12px] text-ink-soft">
                        {recipe.nutritionPerServing.caloriesKcal} kcal · {recipe.nutritionPerServing.proteinG} g Eiweiß
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Kategorien">
              <div className="grid grid-cols-2 gap-3">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => navigate('/recipes')}
                    className={`tap flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left ${ACCENT_BG[category.accent]}`}
                  >
                    <span className="text-[24px]">{category.emoji}</span>
                    <span>
                      <span className="block text-[15px] font-extrabold">{category.name}</span>
                      <span className="block text-[12px] text-ink-soft">
                        {countIn(all, category.id)} {countIn(all, category.id) === 1 ? 'Rezept' : 'Rezepte'}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </Section>

            {quick.length > 0 && (
              <Section title="In 30 Minuten fertig" onAll={() => navigate('/recipes')}>
                <div className="space-y-4">
                  {recent.map((recipe, index) => (
                    <RecipeCard key={recipe.id} recipe={recipe} index={index} onClick={() => navigate(`/recipe/${recipe.id}`)} />
                  ))}
                </div>
              </Section>
            )}
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => setShowAdd(true)}
        aria-label="Rezept hinzufügen"
        className="tap fixed bottom-24 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-ink text-white shadow-float"
      >
        <Plus size={26} strokeWidth={2.6} />
      </button>

      {showAdd && <AddMenu onClose={() => setShowAdd(false)} />}
    </div>
  )
}

function countIn(recipes: Recipe[], categoryId: string): number {
  return recipes.filter((recipe) => recipe.categoryId === categoryId).length
}

function Section({ title, children, onAll }: { title: string; children: React.ReactNode; onAll?: () => void }) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[19px] font-extrabold">{title}</h2>
        {onAll && (
          <button type="button" onClick={onAll} className="tap text-[14px] font-bold text-ink-soft">
            alle
          </button>
        )}
      </div>
      {children}
    </section>
  )
}
