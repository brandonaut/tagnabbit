import { X } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import githubLogo from "./assets/github.svg"
import { getFavorites } from "./cache/favorites"
import {
  buildExport,
  exportFilename,
  exportMessage,
  importFavorites,
  importMessage,
  parseImport,
} from "./cache/favoritesTransfer"
import type { TagCacheMeta } from "./cache/tagDatabase"
import Toast from "./Toast"
import { APP_VERSION, RELEASE_DATE, RELEASE_URL } from "./version"

interface Props {
  isOpen: boolean
  onClose: () => void
  cacheMeta: TagCacheMeta | null
  isDownloading: boolean
  downloadProgress: { fetched: number; total: number } | null
  isBackgroundRefreshing: boolean
  onRefreshCache: () => void
  onFavoritesChanged: () => void
}

export default function SettingsDrawer({
  isOpen,
  onClose,
  cacheMeta,
  isDownloading,
  downloadProgress,
  isBackgroundRefreshing,
  onRefreshCache,
  onFavoritesChanged,
}: Props) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [importing, setImporting] = useState<{ done: number; total: number } | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ key: number; text: string } | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])
  const showToast = (text: string) => setToast((prev) => ({ key: (prev?.key ?? 0) + 1, text }))

  function handleExport() {
    const data = buildExport(getFavorites())
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = exportFilename()
    // Attached while clicked (Firefox needs it), and revoked later so the browser can start the download
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    showToast(exportMessage(data.favorites.length))
  }

  async function handleImportFile(file: File) {
    setImportError(null)
    const parsed = parseImport(await file.text())
    if (!parsed.ok) {
      setImportError(parsed.error)
      return
    }
    setImporting({ done: 0, total: parsed.ids.length })
    try {
      const r = await importFavorites(parsed.ids, (done, total) => setImporting({ done, total }))
      onFavoritesChanged()
      showToast(importMessage(r))
    } finally {
      setImporting(null)
    }
  }

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [isOpen, onClose])

  // Rendered whether or not the drawer is open, so it survives closing the drawer
  const toastElement = toast && (
    <Toast message={toast.text} toastKey={toast.key} onDismiss={dismissToast} />
  )

  if (!isOpen) return toastElement || null

  return (
    <>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: backdrop overlay, keyboard handled by Escape listener */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: backdrop overlay */}
      <div className="fixed inset-0 bg-black/50 z-[100]" onClick={onClose} />
      <div
        className="fixed top-0 right-0 h-full w-[min(320px,85vw)] bg-[var(--bg-surface)] z-[101] p-6 flex flex-col gap-6 overflow-y-auto shadow-[-4px_0_24px_rgba(0,0,0,0.4)]"
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
      >
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-xl">Settings</h2>
          <button
            type="button"
            className="py-1 px-2 bg-transparent border-transparent leading-none"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={16} color="var(--text-muted)" />
          </button>
        </div>

        <section className="flex flex-col gap-2">
          <h3 className="m-0 text-xs uppercase tracking-[0.08em] text-[var(--text-muted)]">
            Cache
          </h3>
          {cacheMeta ? (
            <p className="text-sm text-[var(--text-muted)] m-0 leading-relaxed">
              {cacheMeta.count.toLocaleString()} tags cached
              <br />
              Last updated {new Date(cacheMeta.cachedAt).toLocaleDateString()}
            </p>
          ) : (
            <p className="text-sm text-[var(--text-muted)] m-0 leading-relaxed">No tags cached.</p>
          )}
          {isDownloading && downloadProgress && (
            <p className="text-sm text-[var(--text-muted)] m-0">
              Downloading… {downloadProgress.fetched.toLocaleString()}
              {downloadProgress.total > 0 && ` / ${downloadProgress.total.toLocaleString()}`}
              {" tags"}
            </p>
          )}
          {isBackgroundRefreshing && (
            <p className="text-sm text-[var(--text-muted)] m-0 leading-relaxed">
              Checking for updates…
            </p>
          )}
          <button
            type="button"
            style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
            onClick={onRefreshCache}
            disabled={isDownloading || isBackgroundRefreshing}
          >
            {isDownloading ? "Downloading…" : cacheMeta ? "Refresh cache" : "Download all tags"}
          </button>
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="m-0 text-xs uppercase tracking-[0.08em] text-[var(--text-muted)]">
            Import / Export
          </h3>
          <p className="text-sm text-[var(--text-muted)] m-0 leading-relaxed">
            Save your favorites to a file, or add favorites from a saved file.
          </p>
          <button type="button" onClick={handleExport}>
            Export favorites
          </button>
          <button type="button" onClick={() => fileInput.current?.click()} disabled={!!importing}>
            {importing ? `Importing… ${importing.done} / ${importing.total}` : "Import favorites"}
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ""
              if (file) void handleImportFile(file)
            }}
          />
          {importError && (
            <p role="alert" className="text-sm m-0 leading-relaxed text-red-500">
              {importError}
            </p>
          )}
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="m-0 text-xs uppercase tracking-[0.08em] text-[var(--text-muted)]">
            About
          </h3>
          <p className="text-sm text-[var(--text-muted)] m-0 leading-relaxed">
            v{APP_VERSION} ({RELEASE_DATE})
            <br />
            <a href={RELEASE_URL} target="_blank" rel="noopener noreferrer">
              What's new
            </a>
          </p>
          <a
            href="https://github.com/brandonaut/tagnabbit"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5"
          >
            <img src={githubLogo} alt="GitHub" className="size-4 dark:invert" />
            brandonaut/tagnabbit
          </a>
          <p className="text-sm text-[var(--text-muted)] m-0 leading-relaxed">
            Tags sourced from{" "}
            <a href="https://www.barbershoptags.com" target="_blank" rel="noopener noreferrer">
              BarbershopTags.com
            </a>
          </p>
        </section>
      </div>
      {toastElement}
    </>
  )
}
