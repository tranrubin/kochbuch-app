import type { ReactNode } from 'react'

interface EmptyStateProps {
  emoji: string
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ emoji, title, description, action }: EmptyStateProps) {
  return (
    <div className="animate-fade-up flex flex-col items-center gap-3 rounded-card bg-white/70 px-6 py-12 text-center">
      <span className="text-[44px]">{emoji}</span>
      <h3 className="text-[19px] font-extrabold">{title}</h3>
      <p className="max-w-[17rem] text-[15px] leading-relaxed text-ink-soft">{description}</p>
      {action}
    </div>
  )
}
