import type { MobileNet } from '@tensorflow-models/mobilenet'
import { lookupFoodLabel, type FoodLabel } from '../data/mobilenetLabelMap'

export interface RecognitionCandidate {
  food: FoodLabel
  probability: number
}

export interface RecognitionResult {
  status: 'recognised' | 'unsure' | 'unavailable'
  candidates: RecognitionCandidate[]
  message: string
}

/** Below this, even a curated food label is not worth showing as a guess. */
const MIN_PROBABILITY = 0.12
/** MobileNet's native input size. */
const INPUT_SIZE = 224
/** Bundled with the app so recognition also works without a connection. */
const MODEL_URL = `${import.meta.env.BASE_URL}models/mobilenet/model.json`
/** The bundled TFHub graph model expects pixels normalised to 0..1. */
const MODEL_INPUT_RANGE: [number, number] = [0, 1]
/** Without this a stalled load or inference leaves the scan screen spinning forever. */
const TIMEOUT_MS = 45_000

let modelPromise: Promise<MobileNet> | null = null

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error(`${label} timed out`)), ms)),
  ])
}

async function loadModel(): Promise<MobileNet> {
  if (!modelPromise) {
    modelPromise = withTimeout(
      (async () => {
        const [tf, mobilenet] = await Promise.all([
          import('@tensorflow/tfjs'),
          import('@tensorflow-models/mobilenet'),
        ])
        await tf.ready()
        return mobilenet.load({
          version: 2,
          alpha: 1.0,
          modelUrl: MODEL_URL,
          inputRange: MODEL_INPUT_RANGE,
        })
      })(),
      TIMEOUT_MS,
      'Modell',
      // Clear the cache so the next attempt retries instead of replaying the failure.
    ).catch((error) => {
      modelPromise = null
      throw error
    })
  }
  return modelPromise
}

/**
 * tf.browser.fromPixels reads an <img> element's *layout* size, which is 0 for
 * an image that is not laid out — so always hand the model a canvas we sized
 * ourselves rather than an element whose dimensions depend on CSS.
 */
async function toModelCanvas(source: Blob): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(source)
  const canvas = document.createElement('canvas')
  canvas.width = INPUT_SIZE
  canvas.height = INPUT_SIZE

  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new Error('canvas not available')
  }

  // Cover-crop to a square so the dish fills the frame instead of being squashed.
  const side = Math.min(bitmap.width, bitmap.height)
  const sx = (bitmap.width - side) / 2
  const sy = (bitmap.height - side) / 2
  context.drawImage(bitmap, sx, sy, side, side, 0, 0, INPUT_SIZE, INPUT_SIZE)
  bitmap.close()

  return canvas
}

export async function recogniseDish(photo: Blob): Promise<RecognitionResult> {
  let model: MobileNet
  let canvas: HTMLCanvasElement
  try {
    ;[model, canvas] = await Promise.all([loadModel(), toModelCanvas(photo)])
  } catch {
    return {
      status: 'unavailable',
      candidates: [],
      message:
        'Die Erkennung ließ sich nicht starten. Beim ersten Mal wird ein Modell geladen — prüf deine Verbindung und versuch es nochmal.',
    }
  }

  let predictions: Array<{ className: string; probability: number }>
  try {
    predictions = await withTimeout(model.classify(canvas, 5), TIMEOUT_MS, 'Erkennung')
  } catch {
    return {
      status: 'unavailable',
      candidates: [],
      message: 'Die Erkennung hat zu lange gebraucht. Versuch es nochmal oder leg das Rezept selbst an.',
    }
  }

  const candidates = predictions
    .map((prediction) => {
      const food = lookupFoodLabel(prediction.className)
      return food ? { food, probability: prediction.probability } : null
    })
    .filter((entry): entry is RecognitionCandidate => entry !== null)
    .filter((entry) => entry.probability >= MIN_PROBABILITY)
    .slice(0, 3)

  if (candidates.length === 0) {
    return {
      status: 'unsure',
      candidates: [],
      message:
        'Das Gericht konnte ich nicht sicher erkennen. Die Offline-Erkennung kennt nur gängige Gerichte — such einfach manuell oder leg das Rezept selbst an.',
    }
  }

  return {
    status: 'recognised',
    candidates,
    message:
      candidates.length === 1
        ? 'Mein bester Tipp — stimmt das?'
        : 'Meine besten Tipps — tipp an, was passt:',
  }
}
