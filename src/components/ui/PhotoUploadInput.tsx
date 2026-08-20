import { useEffect, useRef, useState } from 'react'
import { Camera, ImagePlus, X } from 'lucide-react'
import { downscaleImage } from '../../lib/imageResize'
import { savePhoto } from '../../store/repos'
import { getPhotoUrl } from '../../store/repos'

interface PhotoUploadInputProps {
  photoId: string | null
  photoUrl: string | null
  onChange: (photoId: string | null) => void
}

export function PhotoUploadInput({ photoId, photoUrl, onChange }: PhotoUploadInputProps) {
  const [preview, setPreview] = useState<string | null>(photoUrl)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!photoId) {
      setPreview(photoUrl)
      return
    }
    let url: string | null = null
    getPhotoUrl(photoId).then((result) => {
      url = result
      setPreview(result ?? photoUrl)
    })
    return () => { if (url) URL.revokeObjectURL(url) }
  }, [photoId, photoUrl])

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      const blob = await downscaleImage(file)
      const id = await savePhoto(blob)
      onChange(id)
    } finally {
      setBusy(false)
      event.target.value = ''
    }
  }

  return (
    <div>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handleFile} className="hidden" />
      {preview ? (
        <div className="relative overflow-hidden rounded-card shadow-card">
          <img src={preview} alt="Rezeptfoto" className="h-48 w-full object-cover" />
          <button
            type="button"
            aria-label="Foto entfernen"
            onClick={() => { onChange(null); setPreview(null) }}
            className="tap absolute right-3 top-3 rounded-full bg-white/95 p-2 shadow-sm"
          >
            <X size={17} strokeWidth={2.6} />
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="tap absolute bottom-3 right-3 flex items-center gap-2 rounded-pill bg-white/95 px-3.5 py-2 text-[13px] font-bold shadow-sm"
          >
            <Camera size={15} strokeWidth={2.4} /> Ändern
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="tap flex h-40 w-full flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-ink/20 bg-white/60"
        >
          <ImagePlus size={26} className="text-ink-muted" />
          <span className="text-[15px] font-bold text-ink-soft">{busy ? 'Wird gespeichert…' : 'Foto hinzufügen'}</span>
          <span className="text-[12px] text-ink-muted">Kamera oder Galerie</span>
        </button>
      )}
    </div>
  )
}
