import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useCategories, useRecipe } from '../hooks/useData'
import { createEmptyRecipe } from '../lib/recipeFactory'
import { parseIngredientLine } from '../lib/ingredientParser'
import { saveRecipe } from '../store/repos'
import { GOAL_LABELS } from '../lib/goalFilter'
import { DIFFICULTY_LABEL } from '../lib/theme'
import type { Difficulty, GoalTag, Recipe } from '../types'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { PhotoUploadInput } from '../components/ui/PhotoUploadInput'

interface DraftState {
  draft?: Recipe
  ingredientLines?: string[]
  instructionTexts?: string[]
}

export function AddEditRecipeScreen() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const categories = useCategories()
  const existing = useRecipe(id)
  const incoming = (location.state ?? {}) as DraftState

  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [ingredientText, setIngredientText] = useState('')
  const [instructions, setInstructions] = useState<string[]>([''])
  const [tagInput, setTagInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (recipe) return

    if (id) {
      if (existing === undefined) return
      if (existing === null) { navigate('/recipes', { replace: true }); return }
      setRecipe(existing)
      setIngredientText(existing.ingredients.map((i) => i.rawText).join('\n'))
      setInstructions(existing.instructions.map((s) => s.text).length ? existing.instructions.map((s) => s.text) : [''])
      return
    }

    const base = incoming.draft ?? createEmptyRecipe(categories[0]?.id ?? 'lunch')
    setRecipe(base)
    setIngredientText((incoming.ingredientLines ?? base.ingredients.map((i) => i.rawText)).join('\n'))
    const steps = incoming.instructionTexts ?? base.instructions.map((s) => s.text)
    setInstructions(steps.length ? steps : [''])
  }, [id, existing, categories, incoming, recipe, navigate])

  if (!recipe) {
    return <div className="flex min-h-dvh items-center justify-center text-ink-soft">Lädt…</div>
  }

  function patch(changes: Partial<Recipe>) {
    setRecipe((current) => (current ? { ...current, ...changes } : current))
  }

  function patchNutrition(key: keyof Recipe['nutritionPerServing'], value: number) {
    setRecipe((current) =>
      current ? { ...current, nutritionPerServing: { ...current.nutritionPerServing, [key]: value } } : current,
    )
  }

  async function handleSave() {
    if (!recipe) return
    if (!recipe.title.trim()) {
      setError('Gib dem Rezept einen Namen.')
      return
    }
    const ingredients = ingredientText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => parseIngredientLine(line))

    if (ingredients.length === 0) {
      setError('Trag mindestens eine Zutat ein.')
      return
    }

    await saveRecipe({
      ...recipe,
      title: recipe.title.trim(),
      subtitle: recipe.subtitle.trim(),
      ingredients,
      instructions: instructions
        .map((text) => text.trim())
        .filter(Boolean)
        .map((text, index) => ({ id: `step_${index}_${crypto.randomUUID()}`, order: index, text })),
    })
    navigate(`/recipe/${recipe.id}`, { replace: true })
  }

  function addTag() {
    const tag = tagInput.trim().toLowerCase()
    if (!tag || recipe!.customTags.includes(tag)) { setTagInput(''); return }
    patch({ customTags: [...recipe!.customTags, tag] })
    setTagInput('')
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-mint-100 via-mint-50 to-sky-50 pb-10">
      <div className="screen-pad">
        <ScreenHeader title={id ? 'Rezept bearbeiten' : 'Neues Rezept'} />

        <div className="space-y-5 pt-2">
          <PhotoUploadInput
            photoId={recipe.photoId}
            photoUrl={recipe.photoUrl}
            onChange={(photoId) => patch({ photoId })}
          />

          <Field label="Name">
            <input
              value={recipe.title}
              onChange={(e) => patch({ title: e.target.value })}
              placeholder="z.B. Omas Gulasch"
              className="input"
            />
          </Field>

          <Field label="Kurzbeschreibung">
            <input
              value={recipe.subtitle}
              onChange={(e) => patch({ subtitle: e.target.value })}
              placeholder="Worum geht’s in einem Satz?"
              className="input"
            />
          </Field>

          <Field label="Kategorie">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Chip
                  key={category.id}
                  active={recipe.categoryId === category.id}
                  onClick={() => patch({ categoryId: category.id })}
                >
                  {category.emoji} {category.name}
                </Chip>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Portionen">
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={recipe.baseServings}
                onChange={(e) => patch({ baseServings: Math.max(1, Number(e.target.value) || 1) })}
                className="input"
              />
            </Field>
            <Field label="Zeit in Minuten">
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={recipe.prepTimeMinutes}
                onChange={(e) => patch({ prepTimeMinutes: Math.max(1, Number(e.target.value) || 1) })}
                className="input"
              />
            </Field>
          </div>

          <Field label="Aufwand">
            <div className="flex gap-2">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
                <Chip key={level} active={recipe.difficulty === level} onClick={() => patch({ difficulty: level })}>
                  {DIFFICULTY_LABEL[level]}
                </Chip>
              ))}
            </div>
          </Field>

          <Field label="Zutaten" hint="Eine Zutat pro Zeile — z.B. „500 g Mehl“">
            <textarea
              value={ingredientText}
              onChange={(e) => setIngredientText(e.target.value)}
              rows={7}
              placeholder={'500 g Mehl\n2 EL Olivenöl\nSalz nach Geschmack'}
              className="input font-medium leading-relaxed"
            />
          </Field>

          <Field label="Zubereitung">
            <div className="space-y-2">
              {instructions.map((step, index) => (
                <div key={index} className="flex items-start gap-2">
                  <span className="mt-3 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-extrabold text-white">
                    {index + 1}
                  </span>
                  <textarea
                    value={step}
                    rows={2}
                    onChange={(e) => setInstructions(instructions.map((s, i) => (i === index ? e.target.value : s)))}
                    placeholder="Was passiert in diesem Schritt?"
                    className="input flex-1"
                  />
                  {instructions.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Schritt ${index + 1} löschen`}
                      onClick={() => setInstructions(instructions.filter((_, i) => i !== index))}
                      className="tap mt-2.5 rounded-full bg-white/85 p-2 text-ink-soft"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setInstructions([...instructions, ''])}
                className="tap flex items-center gap-2 rounded-pill bg-white/85 px-4 py-2.5 text-[14px] font-bold shadow-card"
              >
                <Plus size={16} strokeWidth={2.6} /> Schritt hinzufügen
              </button>
            </div>
          </Field>

          <Field label="Nährwerte pro Portion" hint="Trag ein, was du weißt — für Filter und Ziele">
            <div className="grid grid-cols-2 gap-3">
              <NumberField label="kcal" value={recipe.nutritionPerServing.caloriesKcal} onChange={(v) => patchNutrition('caloriesKcal', v)} />
              <NumberField label="Eiweiß (g)" value={recipe.nutritionPerServing.proteinG} onChange={(v) => patchNutrition('proteinG', v)} />
              <NumberField label="Fett (g)" value={recipe.nutritionPerServing.fatG} onChange={(v) => patchNutrition('fatG', v)} />
              <NumberField label="Kohlenh. (g)" value={recipe.nutritionPerServing.carbsG} onChange={(v) => patchNutrition('carbsG', v)} />
            </div>
          </Field>

          <Field label="Passt zu welchem Ziel?">
            <div className="flex gap-2">
              {(Object.keys(GOAL_LABELS) as GoalTag[]).map((goal) => (
                <Chip
                  key={goal}
                  active={recipe.goalTags.includes(goal)}
                  onClick={() =>
                    patch({
                      goalTags: recipe.goalTags.includes(goal)
                        ? recipe.goalTags.filter((g) => g !== goal)
                        : [...recipe.goalTags, goal],
                    })
                  }
                >
                  {GOAL_LABELS[goal]}
                </Chip>
              ))}
            </div>
          </Field>

          <Field label="Schlagwörter">
            <div className="flex flex-wrap gap-2 pb-2">
              {recipe.customTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => patch({ customTags: recipe.customTags.filter((t) => t !== tag) })}
                  className="tap rounded-pill bg-ink px-3.5 py-2 text-[13px] font-bold text-white"
                >
                  {tag} ✕
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                placeholder="z.B. vegetarisch"
                className="input flex-1"
              />
              <button type="button" onClick={addTag} className="tap rounded-2xl bg-white/85 px-4 shadow-card">
                <Plus size={18} strokeWidth={2.6} />
              </button>
            </div>
          </Field>

          {error && <p className="rounded-2xl bg-blush-100 px-4 py-3 text-[14px] font-semibold text-ink">{error}</p>}

          <button
            type="button"
            onClick={handleSave}
            className="tap w-full rounded-pill bg-ink py-4 text-[17px] font-bold text-white shadow-float"
          >
            Rezept speichern
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div>
        <label className="text-[15px] font-extrabold">{label}</label>
        {hint && <p className="text-[13px] text-ink-muted">{hint}</p>}
      </div>
      {children}
    </div>
  )
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block">
      <span className="block pb-1 text-[13px] font-semibold text-ink-soft">{label}</span>
      <input
        type="number"
        min={0}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="input"
      />
    </label>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tap rounded-pill px-4 py-2.5 text-[14px] font-bold transition-colors ${
        active ? 'bg-ink text-white' : 'bg-white/85 text-ink shadow-card'
      }`}
    >
      {children}
    </button>
  )
}
