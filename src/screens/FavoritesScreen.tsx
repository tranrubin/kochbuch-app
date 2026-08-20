import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRecipes } from '../hooks/useData'
import { queryRecipes } from '../lib/recipeQuery'
import { RecipeCard } from '../components/ui/RecipeCard'
import { EmptyState } from '../components/ui/EmptyState'

export function FavoritesScreen() {
  const navigate = useNavigate()
  const recipes = useRecipes()
  const favorites = useMemo(() => queryRecipes(recipes ?? [], { favoritesOnly: true }), [recipes])

  return (
    <div className="min-h-dvh bg-gradient-to-b from-blush-100 via-blush-50 to-lavender-50 pb-32">
      <div className="screen-pad space-y-4 pt-5">
        <header>
          <p className="text-[15px] font-semibold text-ink-soft">Gemerkt</p>
          <h1 className="text-[30px] font-extrabold leading-tight">Favoriten</h1>
        </header>

        {favorites.length === 0 ? (
          <EmptyState
            emoji="💚"
            title="Noch keine Favoriten"
            description="Tipp bei einem Rezept auf das Herz, dann findest du es hier sofort wieder."
            action={
              <button type="button" onClick={() => navigate('/recipes')} className="tap rounded-pill bg-ink px-6 py-3 text-[15px] font-bold text-white">
                Rezepte durchstöbern
              </button>
            }
          />
        ) : (
          <div className="space-y-4">
            {favorites.map((recipe, index) => (
              <RecipeCard key={recipe.id} recipe={recipe} index={index} onClick={() => navigate(`/recipe/${recipe.id}`)} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
