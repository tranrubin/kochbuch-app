import { Minus, Plus, Users } from 'lucide-react'

interface ServingsStepperProps {
  servings: number
  onChange: (value: number) => void
  /** Stepping by a delta keeps rapid taps from collapsing into one. */
  onStep?: (delta: number) => void
  min?: number
  max?: number
}

export function ServingsStepper({ servings, onChange, onStep, min = 1, max = 24 }: ServingsStepperProps) {
  const step = (delta: number) => {
    if (onStep) onStep(delta)
    else onChange(servings + delta)
  }

  return (
    <div className="flex items-center justify-between rounded-2xl bg-white/85 px-4 py-3 shadow-card">
      <span className="flex items-center gap-2 text-[15px] font-bold">
        <Users size={18} className="text-ink-soft" />
        Portionen
      </span>
      <div className="flex items-center gap-3">
        <StepButton disabled={servings <= min} onClick={() => step(-1)} label="Weniger Portionen">
          <Minus size={17} strokeWidth={2.6} />
        </StepButton>
        <span className="w-7 text-center text-[20px] font-extrabold tabular-nums">{servings}</span>
        <StepButton disabled={servings >= max} onClick={() => step(1)} label="Mehr Portionen">
          <Plus size={17} strokeWidth={2.6} />
        </StepButton>
      </div>
    </div>
  )
}

interface StepButtonProps {
  children: React.ReactNode
  onClick: () => void
  disabled: boolean
  label: string
}

function StepButton({ children, onClick, disabled, label }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="tap flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white disabled:opacity-25"
    >
      {children}
    </button>
  )
}
