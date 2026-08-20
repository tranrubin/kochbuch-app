import { useMemo, useState } from 'react'
import { ArrowLeft, Heart, Leaf, Pencil, Pin, Trash2 } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { useRecipe } from '../hooks/useData'
import { scaleIngredients } from '../lib/scaler'
import { substitutionMap } from '../lib/substitutions'
import { deleteRecipe, setStandardRecipe, toggleFavorite } from '../store/repos'
import { NutritionBox } from '../components/ui/NutritionBox'
import { ServingsStepper } from '../components/ui/ServingsStepper'
import { RecipePhoto } from '../components/ui/RecipePhoto'
import { ACCENT_GRADIENT, DIFFICULTY_LABEL } from '../lib/theme'

export function RecipeDetailScreen() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const recipe = useRecipe(id)
  const [servings, setServings] = useState<number | null>(null)
  const [healthy, setHealthy] = useState(false)

  const activeServings = servings ?? recipe?.baseServings ?? 1

  const scaled = useMemo(
    () => (recipe ? scaleIngredients(recipe.ingredients, recipe.baseServings, activeServings) : []),
    [recipe, activeServings],
  )
  const swaps = useMemo(() => (recipe ? substitutionMap(recipe.ingredients) : new Map()), [recipe])

  if (recipe === undefined) {
    return <div className="flex min-h-dvh items-center justify-center text-ink-soft">Lädt…</div>
  }
  if (recipe === null) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-[17px] font-bold">Dieses Rezept gibt es nicht mehr.</p>
        <button type="button" onClick={() => navigate('/recipes')} className="tap rounded-pill bg-ink px-6 py-3 font-bold text-white">
          Zurück zu den Rezepten
        </button>
      </div>
    )
  }

  async function handleDelete() {
    if (!recipe || !window.confirm(`"${recipe.title}" wirklich löschen?`)) return
    await deleteRecipe(recipe.id)
    navigate('/recipes', { replace: true })
  }

  const swapCount = swaps.size

  return (
    <div className={`min-h-dvh bg-gradient-to-b pb-12 ${ACCENT_GRADIENT[recipe.accent]}`}>
      <div className="relative">
        <RecipePhoto recipe={recipe} className="h-72 w-full object-cover" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <button
            type="button"
            aria-label="Zurück"
            onClick={() => navigate(-1)}
            className="tap flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm"
          >
            <ArrowLeft size={20} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            aria-label={recipe.isFavorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten'}
            onClick={() => toggleFavorite(recipe.id)}
            className="tap flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm"
          >
            <Heart size={20} strokeWidth={2.4} fill={recipe.isFavorite ? '#e8453c' : 'none'} color={recipe.isFavorite ? '#e8453c' : '#17181a'} />
          </button>
        </div>
      </div>

      <div className="screen-pad -mt-6 space-y-5 rounded-t-[2rem] bg-white/40 pt-6 backdrop-blur-sm">
        <div>
          <h1 className="text-[29px] font-extrabold leading-tight">
            {recipe.title}, {recipe.nutritionPerServing.caloriesKcal} kcal
          </h1>
          <p className="pt-1 text-[16px] text-ink-soft">{recipe.subtitle}</p>
          <p className="pt-2 text-[13px] font-semibold text-ink-muted">
            {recipe.prepTimeMinutes} Min · {DIFFICULTY_LABEL[recipe.difficulty]} · ★ {recipe.rating.toFixed(1)}
          </p>
        </div>

        <NutritionBox nutrition={recipe.nutritionPerServing} servings={activeServings} />

        <ServingsStepper
          servings={activeServings}
          onChange={(next) => setServings(next)}
          onStep={(delta) => setServings((current) => (current ?? recipe.baseServings) + delta)}
        />

        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[21px] font-extrabold">Zutaten</h2>
            {swapCount > 0 && (
              <button
                type="button"
                onClick={() => setHealthy((v) => !v)}
                className={`tap flex items-center gap-2 rounded-pill px-3.5 py-2 text-[13px] font-bold transition-colors ${
                  healthy ? 'bg-ink text-white' : 'bg-mint-200 text-ink'
                }`}
              >
                <Leaf size={15} strokeWidth={2.4} />
                {healthy ? 'Original zeigen' : `${swapCount} gesünder`}
              </button>
            )}
          </div>

          <ul className="space-y-2">
            {scaled.map((ingredient) => {
              const swap = swaps.get(ingredient.id)
              const showSwap = healthy && swap
              return (
                <li key={ingredient.id} className="rounded-2xl bg-white/85 px-4 py-3 shadow-card">
                  <div className="flex items-baseline gap-2.5">
                    {ingredient.displayQuantity && (
                      <span className="shrink-0 text-[16px] font-extrabold tabular-nums">
                        {ingredient.displayQuantity}
                        {ingredient.unit && <span className="pl-1 font-bold">{ingredient.unit}</span>}
                      </span>
                    )}
                    <span className="text-[16px]">
                      {showSwap ? (
                        <>
                          <span className="font-bold text-ink">{swap.healthier}</span>
                          <span className="pl-2 text-[13px] text-ink-muted line-through">{ingredient.name}</span>
                        </>
                      ) : (
                        ingredient.name
                      )}
                      {ingredient.notes && <span className="text-ink-muted">, {ingredient.notes}</span>}
                    </span>
                  </div>
                  {showSwap && <p className="pt-1 text-[13px] font-semibold text-mint-600">{swap.reason}</p>}
                </li>
              )
            })}
          </ul>

          {healthy && swapCount > 0 && (
            <p className="rounded-2xl bg-mint-100 px-4 py-3 text-[13px] leading-relaxed text-ink-soft">
              Das sind allgemeine Vorschläge, keine Ernährungsberatung. Geschmack und Konsistenz ändern sich dadurch etwas.
            </p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-[21px] font-extrabold">Zubereitung</h2>
          <ol className="space-y-3">
            {recipe.instructions.map((step, index) => (
              <li key={step.id} className="flex gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-extrabold text-white">
                  {index + 1}
                </span>
                <p className="pt-0.5 text-[16px] leading-relaxed">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex gap-2.5 pt-2">
          <ActionButton onClick={() => navigate(`/recipe/${recipe.id}/edit`)} icon={<Pencil size={17} strokeWidth={2.4} />} label="Bearbeiten" />
          <ActionButton
            onClick={() => setStandardRecipe(recipe.id)}
            icon={<Pin size={17} strokeWidth={2.4} fill={recipe.isStandard ? 'currentColor' : 'none'} />}
            label={recipe.isStandard ? 'Standard' : 'Als Standard'}
            active={recipe.isStandard}
          />
          <button
            type="button"
            onClick={handleDelete}
            aria-label="Rezept löschen"
            className="tap flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-ink-soft shadow-card"
          >
            <Trash2 size={18} strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </div>
  )
}

function ActionButton({ onClick, icon, label, active = false }: { onClick: () => void; icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tap flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-bold shadow-card ${
        active ? 'bg-ink text-white' : 'bg-white/85 text-ink'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}
