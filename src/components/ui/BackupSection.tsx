import { useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { backupFileName, createBackup, parseBackup, restoreBackup } from '../../lib/backup'

type Status = { tone: 'ok' | 'error'; text: string } | null

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`
}

function formatSize(bytes: number): string {
  const mb = bytes / (1024 * 1024)
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function BackupSection() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState<'export' | 'import' | null>(null)
  const [status, setStatus] = useState<Status>(null)

  async function handleExport() {
    setBusy('export')
    setStatus(null)
    try {
      const backup = await createBackup()
      const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = url
      link.download = backupFileName()
      document.body.appendChild(link)
      link.click()
      link.remove()
      // Give the browser a moment to start the download before dropping the blob.
      setTimeout(() => URL.revokeObjectURL(url), 10_000)

      setStatus({
        tone: 'ok',
        text: `${plural(backup.recipes.length, 'Rezept', 'Rezepte')} gesichert (${formatSize(blob.size)}). Die Datei liegt in deinen Downloads.`,
      })
    } catch {
      setStatus({ tone: 'error', text: 'Die Sicherung konnte nicht erstellt werden.' })
    } finally {
      setBusy(null)
    }
  }

  async function handleImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setBusy('import')
    setStatus(null)
    try {
      const backup = parseBackup(await file.text())
      const summary = await restoreBackup(backup)
      const skipped = summary.skipped > 0 ? ` ${summary.skipped} Einträge waren unlesbar.` : ''
      setStatus({
        tone: 'ok',
        text: `${plural(summary.recipes, 'Rezept', 'Rezepte')} und ${plural(summary.photos, 'Foto', 'Fotos')} wiederhergestellt.${skipped}`,
      })
    } catch (error) {
      setStatus({
        tone: 'error',
        text: error instanceof Error ? error.message : 'Die Datei konnte nicht gelesen werden.',
      })
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="space-y-3">
      <h2 className="text-[19px] font-extrabold">Rezepte sichern</h2>
      <p className="text-[13px] leading-relaxed text-ink-soft">
        Deine Rezepte liegen nur auf diesem Gerät. Mit einer Sicherung kannst du sie auf ein anderes
        Handy übertragen oder zurückholen, falls du den Browser-Speicher löschst.
      </p>

      <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleImport} className="hidden" />

      <div className="flex gap-2.5">
        <button
          type="button"
          disabled={busy !== null}
          onClick={handleExport}
          className="tap flex flex-1 items-center justify-center gap-2 rounded-2xl bg-ink py-3.5 text-[15px] font-bold text-white shadow-card disabled:opacity-40"
        >
          <Download size={17} strokeWidth={2.4} />
          {busy === 'export' ? 'Sichere…' : 'Sichern'}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => fileRef.current?.click()}
          className="tap flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white/85 py-3.5 text-[15px] font-bold shadow-card disabled:opacity-40"
        >
          <Upload size={17} strokeWidth={2.4} />
          {busy === 'import' ? 'Lade…' : 'Einspielen'}
        </button>
      </div>

      {status && (
        <p
          className={`animate-fade-up rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
            status.tone === 'ok' ? 'bg-mint-100' : 'bg-blush-100'
          }`}
        >
          {status.text}
        </p>
      )}
    </section>
  )
}
