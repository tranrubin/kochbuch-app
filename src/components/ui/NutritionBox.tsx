import type { NutritionInfo } from '../../types'

interface NutritionBoxProps {
  nutrition: NutritionInfo
  servings: number
}

export function NutritionBox({ nutrition, servings }: NutritionBoxProps) {
  const cells = [
    { label: 'Eiweiß', value: nutrition.proteinG },
    { label: 'Fett', value: nutrition.fatG },
    { label: 'Kohlenhydrate', value: nutrition.carbsG },
  ]

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-3 overflow-hidden rounded-2xl border-[1.5px] border-ink/85">
        {cells.map((cell, index) => (
          <div key={cell.label} className={index < 2 ? 'border-r-[1.5px] border-ink/85 px-3.5 py-3' : 'px-3.5 py-3'}>
            <p className="truncate text-[12px] font-semibold text-ink-soft">{cell.label}</p>
            <p className="text-[21px] font-extrabold leading-tight">{Math.round(cell.value)} g</p>
          </div>
        ))}
      </div>
      <p className="text-[12px] text-ink-muted">
        Pro Portion
        {servings > 1 && ` · gesamt ${Math.round(nutrition.caloriesKcal * servings)} kcal für ${servings} Portionen`}
      </p>
    </div>
  )
}
