import { ArrowLeft, Loader2 } from "lucide-react"
import { type ComponentProps, useEffect, useState } from "react"
import type { Tag } from "./api/tags"
import { getSheetMusic } from "./cache/sheetMusic"
import { goBack } from "./hashLocation"
import PdfViewer from "./PdfViewer"
import { resolveTag } from "./resolveTag"
import StartingPitch from "./StartingPitch"
import { shareTag } from "./shareTag"
import TabBar from "./TabBar"
import TagHeader from "./TagHeader"
import { useWakeLock } from "./useWakeLock"

interface Props {
  id: string
  favorites: Record<string, Tag>
  onToggleFavorite: (tag: Tag) => void
  tabBar: ComponentProps<typeof TabBar>
}

export default function TagPage({ id, favorites, onToggleFavorite, tabBar }: Props) {
  const [tag, setTag] = useState<Tag | null>(null)
  const [tagState, setTagState] = useState<"loading" | "found" | "not-found">("loading")
  const favorited = tag ? !!favorites[tag.id] : false
  const sheetUrl = tag ? tag.sheetMusicUrl || tag.sheetMusicAltUrl : ""
  const [objectUrl, setObjectUrl] = useState<string | null>(null)
  const [mimeType, setMimeType] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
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
      <TagHeader
        tag={tag}
        favorited={favorited}
        onToggleFavorite={() => onToggleFavorite(tag)}
        onShare={() => handleShare(tag)}
        overlay={!!objectUrl}
        hidden={!uiVisible}
      />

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

      {/* Non-sheet-music states — the header is in normal flow above these */}
      {!objectUrl && (
        <div className="pt-4 px-4 flex flex-col gap-3">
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
                  // Blob URLs share the app's origin, so keep the file from running scripts in it
                  sandbox=""
                  src={objectUrl}
                  title={`Sheet music for ${tag.title}`}
                  className="w-full h-[80vh]"
                />
              )}
            </div>
          </div>
        </>
      )}

      {/* The tuner opens in the same corner, and its wheel can play the note too */}
      {!tabBar.tunerOpen && <StartingPitch tagKey={tag.key} aboveTabBar={uiVisible} />}

      <TabBar {...tabBar} hidden={!uiVisible} />
    </div>
  )
}
