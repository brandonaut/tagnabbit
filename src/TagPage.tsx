import { ArrowLeft, Heart, Info, Loader2, Share2, X } from "lucide-react"
import { useEffect, useState } from "react"
import type { Tag } from "./api/tags"
import { getSheetMusic } from "./cache/sheetMusic"
import { goBack } from "./hashLocation"
import PdfViewer from "./PdfViewer"
import { resolveTag } from "./resolveTag"
import { shareTag } from "./shareTag"
import TabBar from "./TabBar"
import { useWakeLock } from "./useWakeLock"

interface Props {
  id: string
  favorites: Record<string, Tag>
  onToggleFavorite: (tag: Tag) => void
  tunerOpen: boolean
  onToggleTuner: () => void
}

export default function TagPage({
  id,
  favorites,
  onToggleFavorite,
  tunerOpen,
  onToggleTuner,
}: Props) {
  const [tag, setTag] = useState<Tag | null>(null)
  const [tagState, setTagState] = useState<"loading" | "found" | "not-found">("loading")
  const favorited = tag ? !!favorites[tag.id] : false
  const sheetUrl = tag ? tag.sheetMusicUrl || tag.sheetMusicAltUrl : ""
  const [objectUrl, setObjectUrl] = useState<string | null>(null)
  const [mimeType, setMimeType] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const [uiVisible, setUiVisible] = useState(true)
  const [contentReady, setContentReady] = useState(false)
  // An object, so repeating the same message restarts its timer
  const [shareMessage, setShareMessage] = useState<{ text: string } | null>(null)

  useEffect(() => {
    if (!shareMessage) return
    const timer = setTimeout(() => setShareMessage(null), 2000)
    return () => clearTimeout(timer)
  }, [shareMessage])

  async function handleShare(shared: Tag) {
    const outcome = await shareTag(shared)
    if (outcome === "copied") setShareMessage({ text: "Link copied" })
    if (outcome === "failed") setShareMessage({ text: "Couldn't copy link" })
  }

  useEffect(() => {
    let cancelled = false
    setTagState("loading")
    setTag(null)

    resolveTag(id).then((resolved) => {
      if (cancelled) return
      if (resolved) {
        setTag(resolved)
        setTagState("found")
      } else {
        setTagState("not-found")
      }
    })

    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    if (!sheetUrl) return

    let cancelled = false
    let createdUrl: string | null = null

    setLoading(true)
    setError(null)
    setObjectUrl(null)
    setContentReady(false)

    getSheetMusic(sheetUrl)
      .then(({ objectUrl: url, mimeType: mime }) => {
        if (cancelled) {
          URL.revokeObjectURL(url)
        } else {
          createdUrl = url
          setObjectUrl(url)
          setMimeType(mime)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load sheet music")
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
      if (createdUrl) URL.revokeObjectURL(createdUrl)
    }
  }, [sheetUrl])

  const isImage = mimeType.startsWith("image/")
  const isPdf = mimeType === "application/pdf"

  useEffect(() => {
    // Generic fallback viewer has a fixed height, so it's ready as soon as it's fetched.
    if (objectUrl && !isImage && !isPdf) setContentReady(true)
  }, [objectUrl, isImage, isPdf])

  const showSpinner = !!sheetUrl && (loading || (!!objectUrl && !contentReady))

  useWakeLock(contentReady)

  if (tagState === "loading") {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <Loader2
          className="animate-spin text-[var(--text-muted)]"
          size={32}
          aria-label="Loading tag"
        />
      </div>
    )
  }

  if (!tag) {
    return (
      <div className="pt-4 px-4 flex flex-col gap-3">
        <button
          type="button"
          className="shrink-0 flex items-center gap-1 text-[0.9rem]"
          style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
          onClick={goBack}
        >
          <ArrowLeft size={16} /> Back
        </button>
        <p className="text-[var(--text-muted)]">Tag not found.</p>
      </div>
    )
  }

  return (
    <div className="relative pb-20">
      {infoOpen && (
        <>
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: backdrop overlay, dialog has Escape key via focus */}
          {/* biome-ignore lint/a11y/noStaticElementInteractions: backdrop overlay */}
          <div className="fixed inset-0 z-[100]" onClick={() => setInfoOpen(false)} />
          <div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[101] bg-[var(--bg-surface)] border border-[var(--border)] rounded-[10px] p-5 w-[min(360px,90vw)] flex flex-col gap-4 shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
            role="dialog"
            aria-label="Tag information"
          >
            <div className="flex items-start justify-between gap-3">
              <strong className="text-base leading-[1.3]">{tag.title}</strong>
              <button
                type="button"
                className="py-[0.2em] px-[0.45em] bg-transparent border-transparent leading-none shrink-0"
                onClick={() => setInfoOpen(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-[0.4rem] m-0 text-[0.9rem]">
              {tag.altTitle && (
                <>
                  <dt className="text-[var(--text-muted)] text-xs uppercase tracking-[0.05em] self-center">
                    Alt title
                  </dt>
                  <dd className="m-0">{tag.altTitle}</dd>
                </>
              )}
              {tag.version && (
                <>
                  <dt className="text-[var(--text-muted)] text-xs uppercase tracking-[0.05em] self-center">
                    Version
                  </dt>
                  <dd className="m-0">{tag.version}</dd>
                </>
              )}
              {tag.arranger && (
                <>
                  <dt className="text-[var(--text-muted)] text-xs uppercase tracking-[0.05em] self-center">
                    Arranger
                  </dt>
                  <dd className="m-0">{tag.arranger}</dd>
                </>
              )}
              {tag.key && (
                <>
                  <dt className="text-[var(--text-muted)] text-xs uppercase tracking-[0.05em] self-center">
                    Key
                  </dt>
                  <dd className="m-0">{tag.key}</dd>
                </>
              )}
              {tag.parts && (
                <>
                  <dt className="text-[var(--text-muted)] text-xs uppercase tracking-[0.05em] self-center">
                    Parts
                  </dt>
                  <dd className="m-0">{tag.parts}</dd>
                </>
              )}
              {tag.type && (
                <>
                  <dt className="text-[var(--text-muted)] text-xs uppercase tracking-[0.05em] self-center">
                    Type
                  </dt>
                  <dd className="m-0">{tag.type}</dd>
                </>
              )}
              {!!tag.downloaded && (
                <>
                  <dt className="text-[var(--text-muted)] text-xs uppercase tracking-[0.05em] self-center">
                    Downloads
                  </dt>
                  <dd className="m-0">{tag.downloaded.toLocaleString()}</dd>
                </>
              )}
              {tag.posted && (
                <>
                  <dt className="text-[var(--text-muted)] text-xs uppercase tracking-[0.05em] self-center">
                    Posted
                  </dt>
                  <dd className="m-0">{tag.posted}</dd>
                </>
              )}
            </dl>
          </div>
        </>
      )}

      {/* Header — overlaid at top, slides away when sheet music is tapped */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: stopPropagation only */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: stopPropagation only */}
      <div
        className={`absolute top-0 left-0 right-0 z-50 bg-[var(--bg-surface)] shadow-[0_1px_0_var(--border)] transition-transform duration-300 ${objectUrl && !uiVisible ? "-translate-y-full" : "translate-y-0"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 pt-3 pb-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="shrink-0 flex items-center gap-1 text-[0.9rem]"
              style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
              onClick={goBack}
            >
              <ArrowLeft size={16} />
            </button>
            <div className="flex-1 min-w-0">
              <div className="text-[0.95rem] font-semibold overflow-hidden whitespace-nowrap text-ellipsis">
                {tag.title}
                {tag.altTitle && <span className="font-normal"> – {tag.altTitle}</span>}
              </div>
              {tag.arranger && (
                <div className="text-[0.75rem] text-[var(--text-muted)] overflow-hidden whitespace-nowrap text-ellipsis">
                  {tag.arranger}
                </div>
              )}
            </div>
            <span className="text-[0.8rem] text-[var(--text-muted)] whitespace-nowrap shrink-0">
              #{tag.id}
            </span>
            <button
              type="button"
              className="py-[0.3em] px-[0.5em] bg-transparent border-transparent shrink-0 leading-none"
              onClick={() => onToggleFavorite(tag)}
              aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
            >
              <Heart
                size={18}
                fill={favorited ? "var(--accent)" : "none"}
                color={favorited ? "var(--accent)" : "var(--text-muted)"}
              />
            </button>
            <button
              type="button"
              className="py-[0.3em] px-[0.5em] bg-transparent border-transparent shrink-0 leading-none"
              onClick={() => handleShare(tag)}
              aria-label="Share tag"
            >
              <Share2 size={18} color="var(--text-muted)" />
            </button>
            <button
              type="button"
              className="py-[0.3em] px-[0.5em] bg-transparent border-transparent shrink-0 leading-none"
              onClick={() => setInfoOpen(true)}
              aria-label="Tag information"
            >
              <Info size={18} color="var(--text-muted)" />
            </button>
          </div>
        </div>
      </div>

      {/* Always mounted so screen readers announce the message when it appears */}
      <output className="fixed left-0 right-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[60] flex justify-center pointer-events-none">
        {shareMessage && (
          <span className="py-2 px-3 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-[0.9rem] shadow-[0_4px_12px_rgba(0,0,0,0.3)]">
            {shareMessage.text}
          </span>
        )}
      </output>

      {showSpinner && (
        <div className="fixed inset-0 flex items-center justify-center z-40">
          <Loader2
            className="animate-spin text-[var(--text-muted)]"
            size={32}
            aria-label="Loading sheet music"
          />
        </div>
      )}

      {/* Non-sheet-music states — padded below the header */}
      {!objectUrl && (
        <div className="pt-14 px-4 flex flex-col gap-3">
          {!sheetUrl && <p className="text-[var(--text-muted)]">No sheet music available.</p>}
          {sheetUrl && error && (
            <div>
              <p className="text-[#f87171] m-0" role="alert">
                {error}
              </p>
              <a href={sheetUrl} target="_blank" rel="noopener noreferrer">
                Open sheet music externally
              </a>
            </div>
          )}
        </div>
      )}

      {/* Sheet music — vertically centered, tap to toggle header/controls */}
      {objectUrl && (
        <>
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: tap-to-toggle UI overlay */}
          {/* biome-ignore lint/a11y/noStaticElementInteractions: tap-to-toggle UI overlay */}
          <div
            className="min-h-dvh flex flex-col items-center justify-center"
            onClick={() => setUiVisible((v) => !v)}
          >
            <div className={`w-full ${contentReady ? "" : "opacity-0"}`}>
              {isImage ? (
                <img
                  src={objectUrl}
                  alt={`Sheet music for ${tag.title}`}
                  className="w-full h-auto"
                  onLoad={() => setContentReady(true)}
                />
              ) : isPdf ? (
                <PdfViewer
                  url={objectUrl}
                  title={`Sheet music for ${tag.title}`}
                  onReady={() => setContentReady(true)}
                />
              ) : (
                <iframe
                  src={objectUrl}
                  title={`Sheet music for ${tag.title}`}
                  className="w-full h-[80vh]"
                />
              )}
            </div>
          </div>
        </>
      )}

      <TabBar
        hidden={!!objectUrl && !uiVisible}
        tunerOpen={tunerOpen}
        onToggleTuner={onToggleTuner}
      />
    </div>
  )
}
