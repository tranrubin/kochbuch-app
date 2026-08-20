import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { BottomTabBar } from './components/ui/BottomTabBar'
import { ensureSeeded } from './store/repos'
import { useSettings } from './hooks/useData'
import { OnboardingScreen } from './screens/OnboardingScreen'
import { HomeScreen } from './screens/HomeScreen'
import { RecipesScreen } from './screens/RecipesScreen'
import { RecipeDetailScreen } from './screens/RecipeDetailScreen'
import { AddEditRecipeScreen } from './screens/AddEditRecipeScreen'
import { PasteImportScreen } from './screens/PasteImportScreen'
import { PhotoScanScreen } from './screens/PhotoScanScreen'
import { FavoritesScreen } from './screens/FavoritesScreen'
import { ChatScreen } from './screens/ChatScreen'
import { ProfileScreen } from './screens/ProfileScreen'

const TAB_ROUTES = ['/home', '/recipes', '/favorites', '/profile']

export default function App() {
  const [ready, setReady] = useState(false)
  const settings = useSettings()
  const location = useLocation()

  useEffect(() => {
    ensureSeeded().finally(() => setReady(true))
  }, [])

  if (!ready) {
    return (
      <div className="flex h-full items-center justify-center bg-gradient-to-b from-mint-100 to-sky-50">
        <span className="animate-pulse text-[15px] font-semibold text-ink-soft">Kochbuch wird geladen…</span>
      </div>
    )
  }

  const showTabs = TAB_ROUTES.includes(location.pathname)

  return (
    <div className="mx-auto min-h-full w-full max-w-md">
      <Routes>
        <Route
          path="/"
          element={<Navigate to={settings.hasCompletedOnboarding ? '/home' : '/welcome'} replace />}
        />
        <Route path="/welcome" element={<OnboardingScreen />} />
        <Route path="/home" element={<HomeScreen />} />
        <Route path="/recipes" element={<RecipesScreen />} />
        <Route path="/recipe/:id" element={<RecipeDetailScreen />} />
        <Route path="/recipe/:id/edit" element={<AddEditRecipeScreen />} />
        <Route path="/new" element={<AddEditRecipeScreen />} />
        <Route path="/import" element={<PasteImportScreen />} />
        <Route path="/scan" element={<PhotoScanScreen />} />
        <Route path="/favorites" element={<FavoritesScreen />} />
        <Route path="/chat" element={<ChatScreen />} />
        <Route path="/profile" element={<ProfileScreen />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
      {showTabs && <BottomTabBar />}
    </div>
  )
}
