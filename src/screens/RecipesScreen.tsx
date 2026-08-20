import { useMemo, useState } from 'react'
import { LayoutGrid, MessageCircle, Plus, Rows3, Search, SlidersHorizontal } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCategories, useRecipes } from '../hooks/useData'
import { collectTags, countActiveFilters, queryRecipes } from '../lib/recipeQuery'
import type { Recipe, RecipeFilters } from '../types'
import { RecipeCard } from '../components/ui/RecipeCard'
import { CategoryRow } from '../components/ui/CategoryRow'
import { FilterSheet } from '../components/ui/FilterSheet'
import { AddMenu } from '../components/ui/AddMenu'
import { EmptyState } from '../components/ui/EmptyState'
import { RecipePhoto } from '../components/ui/RecipePhoto'
import { ACCENT_BG } from '../lib/theme'

/** Stable reference so the memoised queries below actually cache. */
const NO_RECIPES: Recipe[] = []

export function RecipesScreen() {
  const navigate = useNavigate()
  const recipes = useRecipes()
  const categories = useCategories()
  const [filters, setFilters] = useState<RecipeFilters>({ categoryId: null })
  const [showFilters, setShowFilters] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [grid, setGrid] = useState(false)

  const all = recipes ?? NO_RECIPES
  const results = useMemo(() => queryRecipes(all, filters), [all, filters])
  const tags = useMemo(() => collectTags(all), [all])
  const activeFilterCount = countActiveFilters(filters)
  const activeCategory = categories.find((c) => c.id === filters.categoryId)

  return (
    <div className="min-h-dvh bg-gradient-to-b from-mint-200 via-mint-50 to-sky-50 pb-40">
      <div className="screen-pad pt-4">
        <div className="flex items-center justify-between pb-3">
          <h1 className="text-[22px] font-extrabold">Rezepte</h1>
          <div className="flex gap-2">
            <IconButton label="Suche" onClick={() => setShowSearch((v) => !v)}>
              <Search size={19} strokeWidth={2.4} />
            </IconButton>
            <IconButton label="Chat-Assistent" onClick={() => navigate('/chat')}>
              <MessageCircle size={19} strokeWidth={2.4} />
            </IconButton>
          </div>
        </div>

        {showSearch && (
          <input
            autoFocus
            type="search"
            placeholder="Rezept, Zutat oder Schlagwort…"
            value={filters.search ?? ''}
            onChange={(e) => setFilters({ ...filters, search: e.target.value || undefined })}
            className="animate-fade-up mb-3 w-full rounded-pill bg-white/90 px-5 py-3 text-[15px] shadow-card outline-none placeholder:text-ink-muted"
          />
        )}

        <CategoryRow
          categories={categories}
          activeId={filters.categoryId ?? null}
          onSelect={(id) => setFilters({ ...filters, categoryId: id })}
        />

        <div className="flex items-center justify-between py-3">
          <h2 className="text-[26px] font-extrabold">
            {results.length} {activeCategory ? activeCategory.name : 'Rezepte'}
          </h2>
          <div className="flex items-center gap-2">
            <IconButton label={grid ? 'Als Liste' : 'Als Raster'} onClick={() => setGrid((v) => !v)}>
              {grid ? <Rows3 size={19} strokeWidth={2.4} /> : <LayoutGrid size={19} strokeWidth={2.4} />}
            </IconButton>
            <button
              type="button"
              onClick={() => setShowFilters(true)}
              className="tap flex items-center gap-2 rounded-pill bg-white px-3.5 py-2.5 shadow-card"
            >
              <SlidersHorizontal size={17} strokeWidth={2.4} />
              {activeFilterCount > 0 && <span className="text-[14px] font-extrabold">{activeFilterCount}</span>}
            </button>
          </div>
        </div>

        {results.length === 0 ? (
          <EmptyState
            emoji="🍽️"
            title="Nichts gefunden"
            description="Ändere die Filter oder leg dein erstes Rezept in dieser Kategorie an."
            action={
              <button type="button" onClick={() => setShowAdd(true)} className="tap rounded-pill bg-ink px-6 py-3 text-[15px] font-bold text-white">
                Rezept hinzufügen
              </button>
            }
          />
        ) : grid ? (
          <div className="grid grid-cols-2 gap-3">
            {results.map((recipe, index) => (
              <button
                key={recipe.id}
                type="button"
                onClick={() => navigate(`/recipe/${recipe.id}`)}
                style={{ animationDelay: `${Math.min(index, 6) * 50}ms` }}
                className="tap animate-fade-up overflow-hidden rounded-card bg-white/90 text-left shadow-card"
              >
                <div className={`h-28 ${ACCENT_BG[recipe.accent]}`}>
                  <RecipePhoto recipe={recipe} className="h-full w-full object-cover" />
                </div>
                <div className="px-3 pb-3 pt-2">
                  <h3 className="line-clamp-2 text-[15px] font-extrabold leading-tight">{recipe.title}</h3>
                  <p className="pt-1 text-[12px] text-ink-soft">
                    {recipe.prepTimeMinutes} Min · {recipe.nutritionPerServing.caloriesKcal} kcal
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((recipe, index) => (
              <RecipeCard key={recipe.id} recipe={recipe} index={index} onClick={() => navigate(`/recipe/${recipe.id}`)} />
            ))}
          </div>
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

      {showFilters && (
        <FilterSheet filters={filters} allTags={tags} onChange={setFilters} onClose={() => setShowFilters(false)} />
      )}
      {showAdd && <AddMenu onClose={() => setShowAdd(false)} />}
    </div>
  )
}

function IconButton({ children, onClick, label }: { children: React.ReactNode; onClick: () => void; label: string }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="tap rounded-full bg-white/90 p-2.5 shadow-card">
      {children}
    </button>
  )
}
