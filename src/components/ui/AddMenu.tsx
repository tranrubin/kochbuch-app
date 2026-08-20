import { Camera, ClipboardPaste, PenLine, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const ACTIONS = [
  { to: '/new', label: 'Selbst schreiben', hint: 'Rezept von Hand anlegen', Icon: PenLine, tone: 'bg-mint-200' },
  { to: '/import', label: 'Rezept einfügen', hint: 'Kopierten Text automatisch aufteilen', Icon: ClipboardPaste, tone: 'bg-lavender-200' },
  { to: '/scan', label: 'Foto scannen', hint: 'Gericht per Kamera erkennen', Icon: Camera, tone: 'bg-peach-200' },
]

export function AddMenu({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up w-full max-w-md space-y-3 rounded-t-[2rem] bg-white px-5 pb-9 pt-4"
      >
        <div className="flex items-center justify-between pb-1">
          <h2 className="text-[21px] font-extrabold">Rezept hinzufügen</h2>
          <button type="button" onClick={onClose} aria-label="Schließen" className="tap rounded-full bg-mint-100 p-2">
            <X size={18} strokeWidth={2.6} />
          </button>
        </div>
        {ACTIONS.map(({ to, label, hint, Icon, tone }) => (
          <button
            key={to}
            type="button"
            onClick={() => { onClose(); navigate(to) }}
            className="tap flex w-full items-center gap-4 rounded-2xl bg-mint-50 px-4 py-3.5 text-left"
          >
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tone}`}>
              <Icon size={21} strokeWidth={2.2} />
            </span>
            <span>
              <span className="block text-[16px] font-bold">{label}</span>
              <span className="block text-[13px] text-ink-soft">{hint}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
