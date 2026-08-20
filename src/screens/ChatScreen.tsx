import { useEffect, useRef, useState } from 'react'
import { Send, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCategories, useRecipes } from '../hooks/useData'
import { askChatbot } from '../lib/chatEngine'
import type { Recipe } from '../types'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { RecipePhoto } from '../components/ui/RecipePhoto'
import { ACCENT_BG } from '../lib/theme'

interface Message {
  id: string
  role: 'user' | 'bot'
  text: string
  recipes?: Recipe[]
}

const SUGGESTIONS = [
  'Was kann ich zum Abnehmen kochen?',
  'Etwas mit Hähnchen',
  'Proteinreiches Frühstück',
  'Schnelles Abendessen unter 500 kcal',
]

const GREETING: Message = {
  id: 'greeting',
  role: 'bot',
  text: 'Hi! Ich durchsuche dein Kochbuch. Frag mich nach einem Ziel, einer Zutat oder einer Kategorie.',
}

const NO_RECIPES: Recipe[] = []

export function ChatScreen() {
  const navigate = useNavigate()
  const recipes = useRecipes() ?? NO_RECIPES
  const categories = useCategories()
  const [messages, setMessages] = useState<Message[]>([GREETING])
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function send(question: string) {
    const trimmed = question.trim()
    if (!trimmed) return

    const answer = askChatbot(trimmed, recipes, categories)
    setMessages((current) => [
      ...current,
      { id: `u_${crypto.randomUUID()}`, role: 'user', text: trimmed },
      { id: `b_${crypto.randomUUID()}`, role: 'bot', text: answer.reply, recipes: answer.recipes },
    ])
    setInput('')
  }

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-sky-100 via-sky-50 to-mint-50">
      <div className="screen-pad">
        <ScreenHeader title="Koch-Assistent" />
      </div>

      <div className="screen-pad flex-1 space-y-3 overflow-y-auto pb-4">
        {messages.map((message) => (
          <div key={message.id} className="animate-fade-up space-y-2">
            <div className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed shadow-card ${
                  message.role === 'user' ? 'bg-ink text-white' : 'bg-white/90'
                }`}
              >
                {message.role === 'bot' && (
                  <span className="flex items-center gap-1.5 pb-1 text-[12px] font-bold text-ink-muted">
                    <Sparkles size={12} /> Assistent
                  </span>
                )}
                {message.text}
              </div>
            </div>

            {message.recipes && message.recipes.length > 0 && (
              <div className="space-y-2">
                {message.recipes.map((recipe) => (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => navigate(`/recipe/${recipe.id}`)}
                    className="tap flex w-full items-center gap-3 rounded-2xl bg-white/90 p-2.5 text-left shadow-card"
                  >
                    <div className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl ${ACCENT_BG[recipe.accent]}`}>
                      <RecipePhoto recipe={recipe} className="h-full w-full object-cover" />
                    </div>
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-extrabold">{recipe.title}</span>
                      <span className="block text-[12px] text-ink-soft">
                        {recipe.prepTimeMinutes} Min · {recipe.nutritionPerServing.caloriesKcal} kcal ·{' '}
                        {recipe.nutritionPerServing.proteinG} g Eiweiß
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {messages.length === 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-3">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => send(suggestion)}
              className="tap shrink-0 rounded-pill bg-white/90 px-4 py-2.5 text-[13px] font-bold shadow-card"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <div className="sticky bottom-0 flex gap-2 bg-gradient-to-t from-mint-50 via-mint-50/95 to-transparent px-5 pb-5 pt-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') send(input) }}
          placeholder="Frag nach einem Rezept…"
          className="input flex-1 rounded-pill"
        />
        <button
          type="button"
          onClick={() => send(input)}
          aria-label="Frage senden"
          className="tap flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-white shadow-float"
        >
          <Send size={19} strokeWidth={2.4} />
        </button>
      </div>
    </div>
  )
}
