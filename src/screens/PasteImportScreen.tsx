import { useState } from 'react'
import { ClipboardPaste, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { parsePastedRecipe } from '../lib/pasteImportParser'
import { formatQuantityRange } from '../lib/quantityFormat'
import { createEmptyRecipe } from '../lib/recipeFactory'
import { useCategories } from '../hooks/useData'
import { ScreenHeader } from '../components/ui/ScreenHeader'

const EXAMPLE = `Tomatensuppe
Zutaten:
500 g Tomaten
1 Zwiebel
2 EL Olivenöl
Zubereitung:
Zwiebel anbraten und Tomaten zugeben.
20 Minuten köcheln lassen und pürieren.`

export function PasteImportScreen() {
  const navigate = useNavigate()
  const categories = useCategories()
  const [text, setText] = useState('')
  const parsed = text.trim() ? parsePastedRecipe(text) : null

  function handleContinue() {
    if (!parsed) return
    const draft = createEmptyRecipe(categories[0]?.id ?? 'lunch')
    navigate('/new', {
      state: {
        draft: { ...draft, title: parsed.title, source: 'pasted' },
        ingredientLines: parsed.ingredients.map((i) => i.rawText),
        instructionTexts: parsed.instructions,
      },
    })
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-lavender-100 via-lavender-50 to-sky-50 pb-10">
      <div className="screen-pad">
        <ScreenHeader title="Rezept einfügen" />

        <div className="space-y-4 pt-2">
          <p className="text-[15px] leading-relaxed text-ink-soft">
            Kopier ein Rezept von einer Webseite oder aus deinen Notizen hier hinein. Ich versuche, Titel, Zutaten und
            Schritte zu trennen — danach kannst du alles noch anpassen.
          </p>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={11}
            placeholder={EXAMPLE}
            className="input font-medium leading-relaxed"
          />

          {parsed && (
            <div className="animate-fade-up space-y-3 rounded-card bg-white/85 p-4 shadow-card">
              <div className="flex items-center gap-2">
                <Sparkles size={17} className="text-ink-soft" />
                <h2 className="text-[17px] font-extrabold">Vorschau</h2>
              </div>

              {parsed.confidence === 'low' && (
                <p className="rounded-2xl bg-peach-100 px-3.5 py-2.5 text-[13px] leading-relaxed">
                  Die Aufteilung ist hier unsicher — schau sie im nächsten Schritt bitte durch.
                </p>
              )}

              <div>
                <p className="text-[13px] font-bold text-ink-soft">Titel</p>
                <p className="text-[17px] font-extrabold">{parsed.title}</p>
              </div>

              <div>
                <p className="text-[13px] font-bold text-ink-soft">Zutaten ({parsed.ingredients.length})</p>
                <ul className="pt-1 text-[15px]">
                  {parsed.ingredients.slice(0, 5).map((ingredient) => (
                    <li key={ingredient.id}>
                      {ingredient.quantity !== null && (
                        <span className="font-bold">
                          {formatQuantityRange(ingredient.quantity, ingredient.quantityMax, ingredient.unit)}
                          {ingredient.unit ? ` ${ingredient.unit}` : ''}{' '}
                        </span>
                      )}
                      {ingredient.name}
                    </li>
                  ))}
                  {parsed.ingredients.length > 5 && (
                    <li className="text-ink-muted">… und {parsed.ingredients.length - 5} weitere</li>
                  )}
                </ul>
              </div>

              <div>
                <p className="text-[13px] font-bold text-ink-soft">Schritte ({parsed.instructions.length})</p>
                <ol className="list-inside list-decimal pt-1 text-[15px]">
                  {parsed.instructions.slice(0, 3).map((step, i) => (
                    <li key={i} className="line-clamp-1">{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!parsed}
            onClick={handleContinue}
            className="tap flex w-full items-center justify-center gap-2 rounded-pill bg-ink py-4 text-[17px] font-bold text-white shadow-float disabled:opacity-30"
          >
            <ClipboardPaste size={19} strokeWidth={2.4} />
            Weiter zum Bearbeiten
          </button>
        </div>
      </div>
    </div>
  )
}
