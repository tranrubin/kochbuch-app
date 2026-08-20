import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ChefIllustration } from '../components/ChefIllustration'
import { updateSettings } from '../store/repos'

interface Slide {
  words: Array<{ text: string; tone: string }>
  description: string
}

const SLIDES: Slide[] = [
  {
    words: [
      { text: 'Koch', tone: 'bg-sky-200' },
      { text: 'schlauer,', tone: 'bg-lavender-200' },
      { text: 'nicht', tone: 'bg-peach-200' },
      { text: 'härter', tone: 'bg-mint-300' },
    ],
    description: 'Deine eigenen Rezepte, immer griffbereit — mit Fotos und allem, was du brauchst.',
  },
  {
    words: [
      { text: 'Portionen', tone: 'bg-mint-300' },
      { text: 'passen', tone: 'bg-peach-200' },
      { text: 'sich', tone: 'bg-sky-200' },
      { text: 'an', tone: 'bg-lavender-200' },
    ],
    description: 'Kochst du für mehr Leute? Alle Zutatenmengen rechnen sich automatisch um.',
  },
  {
    words: [
      { text: 'Iss', tone: 'bg-peach-200' },
      { text: 'so,', tone: 'bg-mint-300' },
      { text: 'wie', tone: 'bg-lavender-200' },
      { text: 'du', tone: 'bg-sky-200' },
      { text: 'willst', tone: 'bg-blush-200' },
    ],
    description: 'Abnehmen, zunehmen oder halten — plus gesündere Zutaten für jedes Gericht.',
  },
]

export function OnboardingScreen() {
  const [index, setIndex] = useState(0)
  const navigate = useNavigate()
  const slide = SLIDES[index]
  const isLast = index === SLIDES.length - 1

  async function next() {
    if (!isLast) {
      setIndex(index + 1)
      return
    }
    await updateSettings({ hasCompletedOnboarding: true })
    navigate('/home', { replace: true })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-mint-100 via-mint-50 to-sky-50 px-6 pb-8 pt-10">
      <div className="flex flex-1 items-center justify-center">
        <ChefIllustration className="w-full max-w-[19rem]" />
      </div>

      <div key={index} className="animate-fade-up space-y-4">
        <div className="flex flex-wrap gap-x-2 gap-y-2.5">
          {slide.words.map((word) => (
            <span
              key={word.text}
              className={`rounded-pill px-4 py-1.5 text-[27px] font-extrabold leading-tight ${word.tone}`}
            >
              {word.text}
            </span>
          ))}
        </div>
        <p className="max-w-[20rem] text-[16px] leading-relaxed text-ink-soft">{slide.description}</p>
      </div>

      <div className="flex items-center justify-between pt-8">
        <div className="flex items-center gap-2">
          {SLIDES.map((_, i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === index ? 'w-7 bg-ink' : 'w-2 bg-ink/25'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={next}
          className="tap flex items-center gap-3 rounded-pill bg-ink py-3.5 pl-7 pr-5 text-[17px] font-bold text-white shadow-float"
        >
          {isLast ? 'Los geht’s' : 'Weiter'}
          <ArrowRight size={19} strokeWidth={2.6} />
        </button>
      </div>
    </div>
  )
}
