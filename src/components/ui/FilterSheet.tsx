import { X } from 'lucide-react'
import type { Difficulty, GoalTag, RecipeFilters } from '../../types'
import { GOAL_LABELS } from '../../lib/goalFilter'
import { DIFFICULTY_LABEL } from '../../lib/theme'

interface FilterSheetProps {
  filters: RecipeFilters
  allTags: string[]
  onChange: (filters: RecipeFilters) => void
  onClose: () => void
}

const TIME_OPTIONS = [15, 30, 45]
const CALORIE_OPTIONS = [400, 550, 700]

export function FilterSheet({ filters, allTags, onChange, onClose }: FilterSheetProps) {
  function toggle<K extends keyof RecipeFilters>(key: K, value: RecipeFilters[K]) {
    onChange({ ...filters, [key]: filters[key] === value ? undefined : value })
  }

  function toggleTag(tag: string) {
    const current = filters.tags ?? []
    const next = current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]
    onChange({ ...filters, tags: next.length ? next : undefined })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-white px-5 pb-8 pt-4"
      >
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-[21px] font-extrabold">Filter</h2>
          <button type="button" onClick={onClose} aria-label="Filter schließen" className="tap rounded-full bg-mint-100 p-2">
            <X size={18} strokeWidth={2.6} />
          </button>
        </div>

        <Section title="Dein Ziel">
          {(Object.keys(GOAL_LABELS) as GoalTag[]).map((goal) => (
            <Chip key={goal} active={filters.goal === goal} onClick={() => toggle('goal', goal)}>
              {GOAL_LABELS[goal]}
            </Chip>
          ))}
        </Section>

        <Section title="Maximale Zeit">
          {TIME_OPTIONS.map((minutes) => (
            <Chip key={minutes} active={filters.maxTimeMinutes === minutes} onClick={() => toggle('maxTimeMinutes', minutes)}>
              bis {minutes} Min
            </Chip>
          ))}
        </Section>

        <Section title="Kalorien pro Portion">
          {CALORIE_OPTIONS.map((kcal) => (
            <Chip key={kcal} active={filters.maxCalories === kcal} onClick={() => toggle('maxCalories', kcal)}>
              unter {kcal}
            </Chip>
          ))}
          <Chip active={filters.minProteinG === 25} onClick={() => toggle('minProteinG', 25)}>
            viel Eiweiß
          </Chip>
        </Section>

        <Section title="Aufwand">
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
            <Chip key={level} active={filters.difficulty === level} onClick={() => toggle('difficulty', level)}>
              {DIFFICULTY_LABEL[level]}
            </Chip>
          ))}
        </Section>

        {allTags.length > 0 && (
          <Section title="Schlagwörter">
            {allTags.map((tag) => (
              <Chip key={tag} active={filters.tags?.includes(tag) ?? false} onClick={() => toggleTag(tag)}>
                {tag}
              </Chip>
            ))}
          </Section>
        )}

        <div className="flex gap-3 pt-5">
          <button
            type="button"
            onClick={() => onChange({ categoryId: filters.categoryId, search: filters.search })}
            className="tap flex-1 rounded-pill bg-mint-100 py-3.5 text-[16px] font-bold"
          >
            Zurücksetzen
          </button>
          <button type="button" onClick={onClose} className="tap flex-1 rounded-pill bg-ink py-3.5 text-[16px] font-bold text-white">
            Anzeigen
          </button>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="pb-5">
      <h3 className="pb-2.5 text-[15px] font-bold text-ink-soft">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tap rounded-pill px-4 py-2 text-[14px] font-bold transition-colors ${
        active ? 'bg-ink text-white' : 'bg-mint-100 text-ink'
      }`}
    >
      {children}
    </button>
  )
}
