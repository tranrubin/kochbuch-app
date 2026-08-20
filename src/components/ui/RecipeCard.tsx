import { BarChart3, Clock, Star } from 'lucide-react'
import type { Recipe } from '../../types'
import { ACCENT_BG, DIFFICULTY_LABEL } from '../../lib/theme'
import { StatPill } from './StatPill'
import { RecipePhoto } from './RecipePhoto'

interface RecipeCardProps {
  recipe: Recipe
  onClick: () => void
  index?: number
}

export function RecipeCard({ recipe, onClick, index = 0 }: RecipeCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ animationDelay: `${Math.min(index, 6) * 55}ms` }}
      className="tap w-full animate-fade-up overflow-hidden rounded-card bg-white/90 text-left shadow-card"
    >
      <div className={`relative flex h-40 ${ACCENT_BG[recipe.accent]}`}>
        <RecipePhoto recipe={recipe} className="h-full w-[62%] rounded-r-card object-cover" />
        {recipe.badge && (
          <span className="absolute right-3 top-3 rounded-pill bg-white/95 px-3 py-1.5 text-[13px] font-bold shadow-sm">
            {recipe.badge}
          </span>
        )}
      </div>

      <div className="space-y-2 px-4 pb-4 pt-3">
        <h3 className="text-[22px] font-extrabold leading-tight">{recipe.title}</h3>
        <p className="line-clamp-1 text-[15px] text-ink-soft">{recipe.subtitle}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <StatPill icon={<Star size={14} fill="currentColor" />} label={recipe.rating.toFixed(1)} tone="mint" />
          <StatPill icon={<Clock size={14} />} label={`${recipe.prepTimeMinutes} Min`} tone="lavender" />
          <StatPill icon={<BarChart3 size={14} />} label={DIFFICULTY_LABEL[recipe.difficulty]} tone="peach" />
        </div>
      </div>
    </button>
  )
}
