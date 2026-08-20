import { useEffect, useState } from 'react'
import { UtensilsCrossed } from 'lucide-react'
import type { Recipe } from '../../types'
import { getPhotoUrl } from '../../store/repos'

interface RecipePhotoProps {
  recipe: Pick<Recipe, 'photoId' | 'photoUrl' | 'title'>
  className?: string
}

export function RecipePhoto({ recipe, className = '' }: RecipePhotoProps) {
  const [src, setSrc] = useState<string | null>(recipe.photoUrl)

  useEffect(() => {
    if (!recipe.photoId) {
      setSrc(recipe.photoUrl)
      return
    }
    let objectUrl: string | null = null
    let cancelled = false
    getPhotoUrl(recipe.photoId).then((url) => {
      if (cancelled) {
        if (url) URL.revokeObjectURL(url)
        return
      }
      objectUrl = url
      setSrc(url ?? recipe.photoUrl)
    })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [recipe.photoId, recipe.photoUrl])

  // Seed photos are stored as relative paths so they keep working when the app
  // is hosted under a subpath (e.g. GitHub Pages).
  const resolved = src && !/^(blob:|data:|https?:)/.test(src) ? `${import.meta.env.BASE_URL}${src}` : src

  if (!resolved) {
    return (
      <div className={`flex items-center justify-center bg-white/60 ${className}`}>
        <UtensilsCrossed className="text-ink-muted" size={32} />
      </div>
    )
  }

  return <img src={resolved} alt={recipe.title} loading="lazy" className={className} />
}
