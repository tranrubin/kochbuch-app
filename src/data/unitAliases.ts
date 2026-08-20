export interface UnitDef {
  canonical: string
  aliases: string[]
  /** Discrete items (eggs, cloves) — scaled, but shown without decimals where possible. */
  discrete?: boolean
}

export const UNIT_DEFS: UnitDef[] = [
  { canonical: 'g', aliases: ['g', 'gr', 'gramm', 'gram', 'grams'] },
  { canonical: 'kg', aliases: ['kg', 'kilo', 'kilogramm'] },
  { canonical: 'ml', aliases: ['ml', 'milliliter'] },
  { canonical: 'l', aliases: ['l', 'liter', 'litre'] },
  { canonical: 'EL', aliases: ['el', 'esslöffel', 'esslöffeln', 'tbsp', 'tablespoon', 'tablespoons'] },
  { canonical: 'TL', aliases: ['tl', 'teelöffel', 'teelöffeln', 'tsp', 'teaspoon', 'teaspoons'] },
  { canonical: 'Tasse', aliases: ['tasse', 'tassen', 'cup', 'cups'] },
  { canonical: 'Prise', aliases: ['prise', 'prisen', 'pinch'] },
  { canonical: 'Stück', aliases: ['stück', 'stk', 'stueck', 'piece', 'pieces'], discrete: true },
  { canonical: 'Zehe', aliases: ['zehe', 'zehen', 'clove', 'cloves'], discrete: true },
  { canonical: 'Scheibe', aliases: ['scheibe', 'scheiben', 'slice', 'slices'], discrete: true },
  { canonical: 'Dose', aliases: ['dose', 'dosen', 'can', 'cans'], discrete: true },
  { canonical: 'Bund', aliases: ['bund', 'bündel'], discrete: true },
  { canonical: 'Päckchen', aliases: ['päckchen', 'packung', 'packungen', 'pack'], discrete: true },
  { canonical: 'oz', aliases: ['oz', 'ounce', 'ounces'] },
  { canonical: 'lb', aliases: ['lb', 'lbs', 'pound', 'pounds'] },
]

const lookup = new Map<string, UnitDef>()
for (const def of UNIT_DEFS) {
  for (const alias of def.aliases) lookup.set(alias, def)
}

export function resolveUnit(token: string): UnitDef | null {
  const key = token.toLowerCase().replace(/\.$/, '')
  return lookup.get(key) ?? null
}

export function isDiscreteUnit(unit: string | null): boolean {
  if (!unit) return true
  return UNIT_DEFS.find((d) => d.canonical === unit)?.discrete ?? false
}

/** Phrases that mean "as much as you like" — never scaled. */
export const UNSCALABLE_PHRASES = [
  'nach geschmack',
  'nach belieben',
  'zum abschmecken',
  'etwas',
  'to taste',
  'as needed',
  'optional',
]
