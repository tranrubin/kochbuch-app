import type { ReactNode } from 'react'

interface StatPillProps {
  icon: ReactNode
  label: string
  tone: 'mint' | 'lavender' | 'peach' | 'sky' | 'blush'
}

const TONES = {
  mint: 'bg-mint-200 text-ink',
  lavender: 'bg-lavender-200 text-ink',
  peach: 'bg-peach-200 text-ink',
  sky: 'bg-sky-200 text-ink',
  blush: 'bg-blush-200 text-ink',
}

export function StatPill({ icon, label, tone }: StatPillProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-[13px] font-bold ${TONES[tone]}`}>
      {icon}
      {label}
    </span>
  )
}
