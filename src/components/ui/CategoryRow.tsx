import type { Category } from '../../types'

interface CategoryRowProps {
  categories: Category[]
  activeId: string | null
  onSelect: (id: string | null) => void
}

export function CategoryRow({ categories, activeId, onSelect }: CategoryRowProps) {
  return (
    <div className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 pb-1">
      <CategoryItem emoji="✨" name="Alle" active={activeId === null} onClick={() => onSelect(null)} />
      {categories.map((category) => (
        <CategoryItem
          key={category.id}
          emoji={category.emoji}
          name={category.name}
          active={activeId === category.id}
          onClick={() => onSelect(category.id)}
        />
      ))}
    </div>
  )
}

interface CategoryItemProps {
  emoji: string
  name: string
  active: boolean
  onClick: () => void
}

function CategoryItem({ emoji, name, active, onClick }: CategoryItemProps) {
  return (
    <button type="button" onClick={onClick} className="tap flex shrink-0 flex-col items-center gap-1.5 px-2.5 pt-1">
      <span
        className={`flex h-[3.65rem] w-[3.65rem] items-center justify-center rounded-full text-[26px] transition-all duration-200 ${
          active ? 'scale-110 bg-white shadow-card ring-2 ring-ink/10' : 'bg-white/55'
        }`}
      >
        {emoji}
      </span>
      <span className={`text-[13px] ${active ? 'font-extrabold text-ink' : 'font-semibold text-ink-muted'}`}>
        {name}
      </span>
      <span className={`h-[3px] w-6 rounded-full transition-colors ${active ? 'bg-ink' : 'bg-transparent'}`} />
    </button>
  )
}
