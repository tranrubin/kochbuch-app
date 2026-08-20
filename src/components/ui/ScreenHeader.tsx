import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

interface ScreenHeaderProps {
  title?: string
  action?: ReactNode
  onBack?: () => void
}

export function ScreenHeader({ title, action, onBack }: ScreenHeaderProps) {
  const navigate = useNavigate()
  return (
    <header className="flex items-center justify-between gap-3 pb-2 pt-3">
      <button
        type="button"
        aria-label="Zurück"
        onClick={onBack ?? (() => navigate(-1))}
        className="tap flex h-10 w-10 items-center justify-center rounded-full bg-white/80 shadow-sm"
      >
        <ArrowLeft size={20} strokeWidth={2.4} />
      </button>
      {title && <h1 className="flex-1 truncate text-[19px] font-extrabold">{title}</h1>}
      {action ?? <span className="w-10" />}
    </header>
  )
}
