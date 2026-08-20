export interface SubstitutionRule {
  match: string[]
  exclude?: string[]
  healthier: string
  reason: string
}

/** Ordered most-specific first — the matcher takes the first hit. */
export const SUBSTITUTION_RULES: SubstitutionRule[] = [
  { match: ['schlagsahne', 'heavy cream'], healthier: 'geschlagener Magerquark', reason: 'rund 70 % weniger Fett' },
  { match: ['sahne', 'crème fraîche', 'creme fraiche'], exclude: ['sauerrahm'], healthier: 'griechischer Joghurt', reason: 'deutlich weniger Fett, mehr Eiweiß' },
  { match: ['sauerrahm', 'schmand', 'sour cream'], healthier: 'griechischer Joghurt 2 %', reason: 'gleiche Cremigkeit, halbe Kalorien' },
  { match: ['erdnussbutter'], healthier: 'Erdnussmus ohne Zuckerzusatz', reason: 'ohne zugesetzten Zucker und Palmöl' },
  { match: ['butter'], exclude: ['erdnussbutter', 'kakaobutter', 'mandelbutter', 'buttermilch'], healthier: 'Olivenöl', reason: 'ungesättigte statt gesättigte Fette' },
  { match: ['zucker', 'kristallzucker'], exclude: ['puderzucker', 'vanillezucker'], healthier: 'Honig oder Dattelsüße', reason: 'süßt stärker, weniger nötig' },
  { match: ['weißmehl', 'mehl typ 405', 'mehl typ 00'], healthier: 'Vollkornmehl', reason: 'mehr Ballaststoffe, sättigt länger' },
  { match: ['spaghetti', 'pasta', 'nudeln', 'penne'], exclude: ['vollkorn'], healthier: 'Vollkornnudeln', reason: 'mehr Ballaststoffe, flacherer Blutzucker' },
  { match: ['weißer reis', 'reis'], exclude: ['vollkornreis', 'naturreis'], healthier: 'Naturreis oder Blumenkohlreis', reason: 'mehr Nährstoffe, weniger Kalorien' },
  { match: ['rinderhackfleisch', 'hackfleisch'], healthier: 'Putenhackfleisch', reason: 'etwa halb so viel Fett' },
  { match: ['speck', 'bacon', 'guanciale', 'pancetta'], healthier: 'Putenspeck', reason: 'deutlich weniger gesättigte Fette' },
  { match: ['mayonnaise', 'majo'], healthier: 'Avocado oder Joghurt-Dip', reason: 'gesündere Fette statt Öl pur' },
  { match: ['weißbrot', 'toastbrot'], healthier: 'Vollkornbrot', reason: 'mehr Ballaststoffe und Eiweiß' },
  { match: ['frittieröl', 'sonnenblumenöl', 'pflanzenöl'], healthier: 'Oliven- oder Avocadoöl', reason: 'stabiler und günstigeres Fettsäureprofil' },
  { match: ['cola', 'limonade', 'softdrink'], healthier: 'Sprudelwasser mit Zitrone', reason: 'ohne Zucker' },
  { match: ['zartbitterschokolade', 'schokolade'], healthier: 'Schokolade ab 85 % Kakao', reason: 'deutlich weniger Zucker' },
  { match: ['mozzarella', 'käse'], exclude: ['hüttenkäse', 'frischkäse'], healthier: 'Light-Mozzarella oder Hüttenkäse', reason: 'weniger Fett, gleich viel Eiweiß' },
  { match: ['milch', 'vollmilch'], exclude: ['buttermilch', 'kokosmilch'], healthier: 'fettarme Milch oder Sojadrink', reason: 'weniger Kalorien, gleiches Eiweiß' },
  { match: ['kartoffeln', 'pommes'], healthier: 'Süßkartoffeln aus dem Ofen', reason: 'mehr Vitamine, niedrigerer glykämischer Index' },
]
