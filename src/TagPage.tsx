import { ArrowLeft, Loader2 } from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"
import type { Tag } from "./api/tags"
import { getSheetMusic } from "./cache/sheetMusic"
import { goBack } from "./hashLocation"
import PdfViewer from "./PdfViewer"
import PitchPipeButton from "./PitchPipeButton"
import type { PanelState } from "./PitchPipePanel"
import { resolveTag } from "./resolveTag"
import { shareTag } from "./shareTag"
import { isFromOlderVersion } from "./tagDetails"
import TagHeader from "./TagHeader"
import TagPlayer from "./TagPlayer"
import { countUse } from "./usage"
import { useWakeLock } from "./useWakeLock"
import ZoomableSheet from "./ZoomableSheet"

interface Props {
  id: string
  favorites: Record<string, Tag>
  onToggleFavorite: (tag: Tag) => void
  // The loaded catalog, or null while it loads
  catalogTags: Tag[] | null
  panel: PanelState
  onOpenPanel: () => void
  onClosePanel: () => void
}

export default function TagPage({
  id,
  favorites,
  onToggleFavorite,
  catalogTags,
  panel,
  onOpenPanel,
  onClosePanel,
}: Props) {
  const [resolvedTag, setTag] = useState<Tag | null>(null)
  // On the first start after an update, the tag can be found before the catalog saved by the
  // older version has been replaced by one with all its details
  const tag = useMemo(
    () =>
      resolvedTag && isFromOlderVersion(resolvedTag)
        ? (catalogTags?.find((t) => t.id === resolvedTag.id) ?? resolvedTag)
        : resolvedTag,
    [resolvedTag, catalogTags],
  )
  const [tagState, setTagState] = useState<"loading" | "found" | "not-found">("loading")
  const favorited = tag ? !!favorites[tag.id] : false
  const sheetUrl = tag ? tag.sheetMusicUrl || tag.sheetMusicAltUrl : ""
  const [objectUrl, setObjectUrl] = useState<string | null>(null)
  const [mimeType, setMimeType] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uiVisible, setUiVisible] = useState(true)
  const [contentReady, setContentReady] = useState(false)
  const [player, setPlayer] = useState<PanelState>("closed")
  // An object, so repeating the same message restarts its timer
  const [message, setMessage] = useState<{ text: string } | null>(null)

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(null), 2000)
    return () => clearTimeout(timer)
  }, [message])

  // The player and the pitch pipe share the space, so opening one closes the other
  const openPlayer = useCallback(() => {
    onClosePanel()
    setPlayer("open")
  }, [onClosePanel])
  const closePlayer = useCallback(() => setPlayer((p) => (p === "open" ? "closing" : p)), [])
  const finishClosingPlayer = useCallback(() => setPlayer("closed"), [])

  function openPitchPipe() {
    closePlayer()
    onOpenPanel()
  }

  // Tapping the sheet clears everything off it, or brings back the header and the two pills
  function handleSheetTap() {
    const covered = player === "open" || panel === "open"
    closePlayer()
    onClosePanel()
    setUiVisible(covered ? false : !uiVisible)
  }

  function handleToggleFavorite(toggled: Tag) {
    onToggleFavorite(toggled)
    setMessage({ text: favorited ? "Removed from favorites" : "Added to favorites" })
  }

  async function handleShare(shared: Tag) {
    const outcome = await shareTag(shared)
    if (outcome === "copied") setMessage({ text: "Link copied" })
    if (outcome === "failed") setMessage({ text: "Couldn't copy link" })
  }

  useEffect(() => {
    let cancelled = false

    resolveTag(id).then((resolved) => {
      if (cancelled) return
      if (resolved) {
        setTag(resolved)
        setTagState("found")
        countUse("tag-viewed")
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
    <div className="relative">
      <ZoomableSheet
        ready={contentReady}
        zoomable={contentReady && (isImage || isPdf)}
        onTap={handleSheetTap}
        header={
          <TagHeader
            tag={tag}
            favorited={favorited}
            onToggleFavorite={() => handleToggleFavorite(tag)}
            onShare={() => handleShare(tag)}
            overlay={!!objectUrl}
            hidden={!uiVisible}
          />
        }
        fallback={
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
        }
        sheet={
          objectUrl &&
          (isImage ? (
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
          ))
        }
      />

      {/* Always mounted so screen readers announce the message when it appears */}
      <output
        // Above the two pills, and beside an open player or pitch pipe in landscape
        className="fixed left-0 right-0 landscape:left-(--track-player-width,0px) bottom-[calc(5rem+max(env(safe-area-inset-bottom),var(--track-player-height,0px))+var(--panel-height,0px))] landscape:right-(--panel-width,0px) landscape:bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[60] flex justify-center pointer-events-none"
      >
        {message && (
          <span className="py-2 px-3 rounded border border-[var(--border)] bg-[var(--bg-surface)] text-[0.9rem] shadow-[0_4px_12px_rgba(0,0,0,0.3)]">
            {message.text}
          </span>
        )}
      </output>

      {showSpinner && (
        // Lets presses through to the pitch pipe, which works while the sheet loads
        <div className="fixed inset-0 flex items-center justify-center z-40 pointer-events-none">
          <Loader2
            className="animate-spin text-[var(--text-muted)]"
            size={32}
            aria-label="Loading sheet music"
          />
        </div>
      )}

      <TagPlayer
        tag={tag}
        panel={player}
        onOpen={openPlayer}
        onClose={closePlayer}
        onClosed={finishClosingPlayer}
        // Stays within reach beside an open pitch pipe
        faded={!uiVisible && panel !== "open"}
      />

      <PitchPipeButton
        panel={panel}
        onOpen={openPitchPipe}
        tagKey={tag.key}
        aboveTabBar={false}
        faded={!uiVisible}
      />
    </div>
  )
}
