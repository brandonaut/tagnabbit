import { Download, Globe, RefreshCw, Sparkles, SunMoon, Upload, X } from "lucide-react"
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react"
import githubLogo from "./assets/github.svg"
import { importFavorites, importMessage, parseImport } from "./cache/favoritesTransfer"
import { exportFavorites } from "./exportFavorites"
import { formatDate } from "./formatDate"
import InstallIcon from "./InstallIcon"
import { hasHomeScreen } from "./install"
import Toast from "./Toast"
import {
  applyTheme,
  getThemeChoice,
  onDeviceThemeChange,
  saveThemeChoice,
  type ThemeChoice,
} from "./theme"
import { countsUsage } from "./usage"
import type { TagCatalog } from "./useTagCatalog"
import { APP_VERSION, RELEASE_DATE, RELEASE_URL } from "./version"

const REPO_URL = "https://github.com/brandonaut/tagnabbit"

const THEMES: { choice: ThemeChoice; label: string }[] = [
  { choice: "system", label: "System" },
  { choice: "light", label: "Light" },
  { choice: "dark", label: "Dark" },
]

function cacheDetail({
  meta,
  isLoading,
  isCheckingForUpdates,
  isDownloading,
  downloadProgress,
}: TagCatalog): string {
  if (isDownloading && downloadProgress) {
    const { fetched, total } = downloadProgress
    return `Downloading… ${fetched.toLocaleString()}${total > 0 ? ` / ${total.toLocaleString()}` : ""}`
  }
  if (isLoading) return "Loading tag database…"
  if (isCheckingForUpdates) return "Checking for updates…"
  if (!meta) return "No tags cached"
  return `${meta.count.toLocaleString()} tags, updated ${formatDate(new Date(meta.cachedAt))}`
}

const ROW_CLASS =
  "group flex items-center gap-3.5 w-full min-h-[52px] py-1 px-2 border border-transparent rounded-md text-left text-base font-medium text-[var(--text)] no-underline hover:opacity-100 enabled:hover:bg-[var(--accent)]/10 disabled:cursor-default"

interface RowProps {
  icon: ReactNode
  label: string
  detail: string
}

function RowContent({ icon, label, detail }: RowProps) {
  return (
    <>
      <span className="shrink-0 text-[var(--text-muted)] group-disabled:opacity-50">{icon}</span>
      <span className="min-w-0">
        <span className="block leading-snug group-disabled:opacity-50">{label}</span>
        <span className="block text-[0.8rem] leading-snug font-normal text-[var(--text-muted)]">
          {detail}
        </span>
      </span>
    </>
  )
}

function ActionRow({
  onClick,
  disabled,
  ...content
}: RowProps & { onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className={ROW_CLASS} onClick={onClick} disabled={disabled}>
      <RowContent {...content} />
    </button>
  )
}

function LinkRow({ href, ...content }: RowProps & { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${ROW_CLASS} hover:bg-[var(--accent)]/10`}
    >
      <RowContent {...content} />
    </a>
  )
}

function ThemeRow() {
  const [theme, setTheme] = useState(getThemeChoice)

  useEffect(() => {
    applyTheme(theme)
    if (theme === "system") return onDeviceThemeChange(() => applyTheme("system"))
  }, [theme])

  return (
    <div className="flex items-start gap-3.5 py-1.5 px-2 border border-transparent">
      <SunMoon size={18} className="shrink-0 mt-[3px] text-[var(--text-muted)]" />
      <div className="flex-1 min-w-0">
        <span className="block leading-snug font-medium">Theme</span>
        <fieldset
          aria-label="Theme"
          className="flex m-0 mt-1.5 p-1 gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)]"
        >
          {THEMES.map(({ choice, label }) => {
            const selected = choice === theme
            return (
              <button
                key={choice}
                type="button"
                className={`flex-1 min-h-11 px-1 py-0 text-sm ${
                  selected ? "bg-[var(--accent)] text-[var(--on-accent)]" : ""
                }`}
                onClick={() => {
                  setTheme(choice)
                  saveThemeChoice(choice)
                }}
                aria-pressed={selected}
              >
                {label}
              </button>
            )
          })}
        </fieldset>
      </div>
    </div>
  )
}

function RowError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-sm m-0 px-2 pb-2 leading-relaxed text-red-500">
      {children}
    </p>
  )
}

interface Props {
  isOpen: boolean
  onClose: () => void
  catalog: TagCatalog
  onFavoritesChanged: () => void
  // Missing while the app can't be installed
  onInstall?: () => void
}

// Always mounted, so a running import and its toast survive closing the menu
export default function MenuDrawer({
  isOpen,
  onClose,
  catalog,
  onFavoritesChanged,
  onInstall,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const [importing, setImporting] = useState<{ done: number; total: number } | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ key: number; text: string } | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])
  const showToast = (text: string) => setToast((prev) => ({ key: (prev?.key ?? 0) + 1, text }))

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

  useEffect(() => {
    if (isOpen) panelRef.current?.focus()
  }, [isOpen])

  const isRefreshing = catalog.isLoading || catalog.isCheckingForUpdates || catalog.isDownloading

  return (
    <>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: backdrop overlay, keyboard handled by Escape listener */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: backdrop overlay */}
      <div
        className={`fixed inset-0 bg-black/45 z-[100] transition-opacity duration-[220ms] motion-reduce:transition-none ${
          isOpen ? "" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />
      {/* Visibility only transitions while closing: a panel that is still hidden can't take focus */}
      <div
        ref={panelRef}
        className={`fixed top-0 right-0 h-full w-[min(320px,92vw)] rounded-l-2xl bg-[var(--bg-surface)] z-[101] overflow-y-auto overscroll-contain outline-none duration-[220ms] ease-out motion-reduce:transition-none ${
          isOpen
            ? "transition-[translate] shadow-[-4px_0_24px_rgba(0,0,0,0.4)]"
            : "transition-[translate,visibility] translate-x-full invisible"
        }`}
        style={{
          paddingTop: "calc(20px + env(safe-area-inset-top))",
          paddingRight: "calc(20px + env(safe-area-inset-right))",
          paddingBottom: "calc(20px + env(safe-area-inset-bottom))",
          paddingLeft: "20px",
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        tabIndex={-1}
        inert={!isOpen}
      >
        <div className="flex items-center justify-between mb-3 pl-2">
          <h2 className="m-0 text-xl">Menu</h2>
          <button
            type="button"
            className="p-2 bg-transparent border-transparent leading-none"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} color="var(--text-muted)" />
          </button>
        </div>

        {onInstall && (
          <ActionRow
            icon={<InstallIcon size={18} className="text-[var(--accent)]" />}
            label="Install app"
            detail={hasHomeScreen() ? "Add it to your home screen" : "Open it in its own window"}
            onClick={onInstall}
          />
        )}
        <ActionRow
          icon={<RefreshCw size={18} />}
          label={catalog.meta || isRefreshing ? "Refresh tags" : "Download all tags"}
          detail={cacheDetail(catalog)}
          onClick={catalog.download}
          disabled={isRefreshing}
        />
        {catalog.downloadError && (
          <RowError>Couldn't download tags: {catalog.downloadError}</RowError>
        )}
        <ActionRow
          icon={<Upload size={18} />}
          label="Export favorites"
          detail="Save them to a file"
          onClick={() => showToast(exportFavorites())}
        />
        <ActionRow
          icon={<Download size={18} />}
          label="Import favorites"
          detail={
            importing ? `Importing… ${importing.done} / ${importing.total}` : "Add them from a file"
          }
          onClick={() => fileInput.current?.click()}
          disabled={!!importing}
        />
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
        {importError && <RowError>{importError}</RowError>}
        <ThemeRow />
        <LinkRow
          icon={<Sparkles size={18} />}
          label="What's new"
          detail={`v${APP_VERSION} (${RELEASE_DATE})`}
          href={RELEASE_URL}
        />
        <LinkRow
          icon={<img src={githubLogo} alt="" className="size-[18px] dark:invert" />}
          label="GitHub source"
          detail="brandonaut/tagnabbit"
          href={REPO_URL}
        />
        <LinkRow
          icon={<Globe size={18} />}
          label="BarbershopTags.com"
          detail="Where the tags come from"
          href="https://www.barbershoptags.com"
        />
        {countsUsage && (
          <p className="text-[0.8rem] leading-snug m-0 mt-3 px-2 text-[var(--text-muted)]">
            Tagnabbit counts anonymously how often it is used. Your searches and the tags you view
            are not recorded.
          </p>
        )}
      </div>
      {toast && <Toast message={toast.text} toastKey={toast.key} onDismiss={dismissToast} />}
    </>
  )
}
