import { useRef, useState } from 'react'
import { Camera, Info, Search, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { recogniseDish, type RecognitionResult } from '../lib/photoRecognition'
import { downscaleImage } from '../lib/imageResize'
import { savePhoto } from '../store/repos'
import { useCategories, useRecipes } from '../hooks/useData'
import { queryRecipes } from '../lib/recipeQuery'
import { createEmptyRecipe } from '../lib/recipeFactory'
import type { FoodLabel } from '../data/mobilenetLabelMap'
import type { Recipe } from '../types'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { RecipeCard } from '../components/ui/RecipeCard'

type Phase = 'idle' | 'analysing' | 'done'

const NO_RECIPES: Recipe[] = []

export function PhotoScanScreen() {
  const navigate = useNavigate()
  const recipes = useRecipes() ?? NO_RECIPES
  const categories = useCategories()
  const fileRef = useRef<HTMLInputElement>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [preview, setPreview] = useState<string | null>(null)
  const [photoId, setPhotoId] = useState<string | null>(null)
  const [result, setResult] = useState<RecognitionResult | null>(null)
  const [selected, setSelected] = useState<FoodLabel | null>(null)

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setPhase('analysing')
    setResult(null)
    setSelected(null)

    const blob = await downscaleImage(file)
    setPreview(URL.createObjectURL(blob))
    setPhotoId(await savePhoto(blob))

    const recognition = await recogniseDish(blob)
    setResult(recognition)
    setSelected(recognition.candidates[0]?.food ?? null)
    setPhase('done')
  }

  const matches: Recipe[] = selected
    ? selected.searchTerms
        .flatMap((term) => queryRecipes(recipes, { search: term }))
        .filter((recipe, index, list) => list.findIndex((r) => r.id === recipe.id) === index)
        .slice(0, 3)
    : []

  function createFromScan() {
    const draft = createEmptyRecipe(selected?.categoryId ?? categories[0]?.id ?? 'lunch')
    navigate('/new', {
      state: {
        draft: {
          ...draft,
          title: selected?.dishName ?? '',
          photoId,
          goalTags: selected?.goalHint ? [selected.goalHint] : [],
          source: 'photo-scan',
        },
      },
    })
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-peach-100 via-peach-50 to-blush-50 pb-10">
      <div className="screen-pad">
        <ScreenHeader title="Foto scannen" />
        <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handleFile} className="hidden" />

        <div className="space-y-4 pt-2">
          {preview ? (
            <img src={preview} alt="Aufgenommenes Gericht" className="h-56 w-full rounded-card object-cover shadow-card" />
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="tap flex h-56 w-full flex-col items-center justify-center gap-3 rounded-card border-2 border-dashed border-ink/20 bg-white/60"
            >
              <Camera size={30} className="text-ink-muted" />
              <span className="text-[16px] font-bold text-ink-soft">Foto aufnehmen oder wählen</span>
            </button>
          )}

          {phase === 'analysing' && (
            <div className="animate-fade-up flex items-center gap-3 rounded-card bg-white/85 px-4 py-4 shadow-card">
              <Sparkles size={19} className="animate-pulse text-ink-soft" />
              <p className="text-[15px] font-semibold">Gericht wird erkannt… beim ersten Mal dauert das kurz.</p>
            </div>
          )}

          {phase === 'done' && result && (
            <div className="animate-fade-up space-y-3">
              <div className="rounded-card bg-white/85 p-4 shadow-card">
                <p className="pb-3 text-[15px] font-semibold">{result.message}</p>

                {result.candidates.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {result.candidates.map(({ food, probability }) => (
                      <button
                        key={food.label}
                        type="button"
                        onClick={() => setSelected(food)}
                        className={`tap rounded-pill px-4 py-2.5 text-[14px] font-bold transition-colors ${
                          selected?.label === food.label ? 'bg-ink text-white' : 'bg-mint-100 text-ink'
                        }`}
                      >
                        {food.dishName}
                        <span className="pl-1.5 font-semibold opacity-60">{Math.round(probability * 100)} %</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {result.status !== 'recognised' && (
                <button
                  type="button"
                  onClick={createFromScan}
                  className="tap w-full rounded-pill bg-ink py-3.5 text-[15px] font-bold text-white shadow-float"
                >
                  Rezept selbst anlegen
                </button>
              )}

              {matches.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-[19px] font-extrabold">Passt zu deinen Rezepten</h2>
                  {matches.map((recipe, index) => (
                    <RecipeCard key={recipe.id} recipe={recipe} index={index} onClick={() => navigate(`/recipe/${recipe.id}`)} />
                  ))}
                </div>
              )}

              {result.status === 'recognised' && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={createFromScan}
                  className="tap w-full rounded-pill bg-ink py-3.5 text-[15px] font-bold text-white shadow-float"
                >
                  Als neues Rezept speichern
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/recipes')}
                  className="tap flex w-full items-center justify-center gap-2 rounded-pill bg-white/85 py-3.5 text-[15px] font-bold shadow-card"
                >
                  <Search size={17} strokeWidth={2.4} />
                  Passt nicht — selbst suchen
                </button>
              </div>
              )}
            </div>
          )}

          <div className="flex gap-3 rounded-card bg-white/60 px-4 py-3.5">
            <Info size={17} className="mt-0.5 shrink-0 text-ink-muted" />
            <p className="text-[13px] leading-relaxed text-ink-soft">
              Die Erkennung läuft direkt auf deinem Handy und kennt nur gängige Gerichte wie Pizza, Burger oder Suppe.
              Selbstgekochtes erkennt sie oft nicht — dann leg das Rezept einfach selbst an. Nach dem ersten Laden
              funktioniert sie auch ohne Internet.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
