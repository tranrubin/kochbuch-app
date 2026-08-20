import { useState } from 'react'
import { Plus, Target, Trash2 } from 'lucide-react'
import { useCategories, useRecipes, useSettings } from '../hooks/useData'
import { addCategory, deleteCategory, updateSettings } from '../store/repos'
import { GOAL_DESCRIPTIONS, GOAL_LABELS } from '../lib/goalFilter'
import type { ColorToken, GoalTag } from '../types'
import { ACCENT_BG } from '../lib/theme'
import { BackupSection } from '../components/ui/BackupSection'

const EMOJI_CHOICES = ['🥗', '🍜', '🥘', '🌮', '🍛', '🥐', '🍔', '🧁', '🫕', '🥟']
const ACCENTS: ColorToken[] = ['mint', 'peach', 'lavender', 'sky', 'blush']

export function ProfileScreen() {
  const settings = useSettings()
  const categories = useCategories()
  const recipes = useRecipes() ?? []
  const [newCategory, setNewCategory] = useState('')
  const [emoji, setEmoji] = useState(EMOJI_CHOICES[0])

  async function handleAddCategory() {
    const name = newCategory.trim()
    if (!name) return
    await addCategory({
      id: `cat_${crypto.randomUUID()}`,
      name,
      emoji,
      isCustom: true,
      accent: ACCENTS[categories.length % ACCENTS.length],
      order: categories.length,
    })
    setNewCategory('')
  }

  const favoriteCount = recipes.filter((r) => r.isFavorite).length

  return (
    <div className="min-h-dvh bg-gradient-to-b from-lavender-100 via-lavender-50 to-mint-50 pb-32">
      <div className="screen-pad space-y-6 pt-5">
        <header>
          <p className="text-[15px] font-semibold text-ink-soft">Dein Profil</p>
          <h1 className="text-[30px] font-extrabold leading-tight">Einstellungen</h1>
        </header>

        <div className="grid grid-cols-3 gap-3">
          <StatCard value={recipes.length} label="Rezepte" tone="mint" />
          <StatCard value={favoriteCount} label="Favoriten" tone="blush" />
          <StatCard value={categories.length} label="Kategorien" tone="sky" />
        </div>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-[19px] font-extrabold">
            <Target size={19} /> Dein Ziel
          </h2>
          <div className="space-y-2">
            {(Object.keys(GOAL_LABELS) as GoalTag[]).map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => updateSettings({ activeGoalMode: goal })}
                className={`tap w-full rounded-2xl px-4 py-3.5 text-left shadow-card transition-colors ${
                  settings.activeGoalMode === goal ? 'bg-ink text-white' : 'bg-white/85'
                }`}
              >
                <span className="block text-[16px] font-extrabold">{GOAL_LABELS[goal]}</span>
                <span className={`block pt-0.5 text-[13px] ${settings.activeGoalMode === goal ? 'text-white/70' : 'text-ink-soft'}`}>
                  {GOAL_DESCRIPTIONS[goal]}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-[19px] font-extrabold">Tageskalorien</h2>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="z.B. 2200"
            value={settings.dailyCalorieGoal ?? ''}
            onChange={(e) => updateSettings({ dailyCalorieGoal: e.target.value ? Number(e.target.value) : null })}
            className="input"
          />
          <p className="text-[13px] text-ink-muted">Optional — hilft dem Assistenten bei Vorschlägen.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[19px] font-extrabold">Eigene Kategorien</h2>

          <div className="space-y-2">
            {categories.map((category) => (
              <div key={category.id} className={`flex items-center gap-3 rounded-2xl px-4 py-3 ${ACCENT_BG[category.accent]}`}>
                <span className="text-[22px]">{category.emoji}</span>
                <span className="flex-1 text-[16px] font-bold">{category.name}</span>
                <span className="text-[13px] text-ink-soft">
                  {recipes.filter((r) => r.categoryId === category.id).length}
                </span>
                {category.isCustom && (
                  <button
                    type="button"
                    aria-label={`${category.name} löschen`}
                    onClick={() => deleteCategory(category.id)}
                    className="tap rounded-full bg-white/70 p-2"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-2.5 rounded-card bg-white/85 p-4 shadow-card">
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              {EMOJI_CHOICES.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  onClick={() => setEmoji(choice)}
                  className={`tap flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[21px] transition-colors ${
                    emoji === choice ? 'bg-ink/10 ring-2 ring-ink/20' : 'bg-mint-50'
                  }`}
                >
                  {choice}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAddCategory() }}
                placeholder="Name der Kategorie"
                className="input flex-1"
              />
              <button
                type="button"
                onClick={handleAddCategory}
                aria-label="Kategorie hinzufügen"
                className="tap flex w-12 items-center justify-center rounded-2xl bg-ink text-white"
              >
                <Plus size={19} strokeWidth={2.6} />
              </button>
            </div>
          </div>
        </section>

        <BackupSection />

        <p className="pt-2 text-center text-[12px] leading-relaxed text-ink-muted">
          Alle Rezepte liegen nur auf diesem Gerät. Es gibt keinen Account und keine Cloud —
          wenn du den Browser-Speicher löschst, sind sie weg.
        </p>
      </div>
    </div>
  )
}

function StatCard({ value, label, tone }: { value: number; label: string; tone: ColorToken }) {
  return (
    <div className={`rounded-2xl px-3 py-3.5 text-center ${ACCENT_BG[tone]}`}>
      <p className="text-[24px] font-extrabold leading-none">{value}</p>
      <p className="pt-1 text-[12px] font-semibold text-ink-soft">{label}</p>
    </div>
  )
}
