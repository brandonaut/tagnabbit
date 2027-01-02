import { ChevronLeft, EllipsisVertical, Heart, Info, Share2, X } from "lucide-react"
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react"
import type { Tag } from "./api/tags"
import { formatKeyWithMode } from "./formatKey"
import { goBack } from "./hashLocation"
import { formatCollection, formatNotation, formatSungBy, formatTrackStyle } from "./tagDetails"
import TagNumber from "./TagNumber"
import { notationUrl } from "./tracks"

// Hides the focus ring that the base styles also show after a tap
const QUIET_FOCUS = "[&:not(:focus-visible)]:outline-none"
const ICON_BUTTON = `shrink-0 size-11 p-0 flex items-center justify-center text-[var(--text-muted)] ${QUIET_FOCUS}`
const MENU_ITEM = `w-full min-h-11 px-3 py-0 flex items-center gap-3 text-left font-normal hover:bg-[var(--accent)]/10 focus-visible:bg-[var(--accent)]/10 ${QUIET_FOCUS}`
const DETAIL_LABEL = "text-[var(--text-muted)] text-xs uppercase tracking-[0.05em]"

interface Props {
  tag: Tag
  favorited: boolean
  onToggleFavorite: () => void
  onShare: () => void
  // Lays the header over the sheet music instead of above the page's content
  overlay: boolean
  hidden: boolean
}

export default function TagHeader({
  tag,
  favorited,
  onToggleFavorite,
  onShare,
  overlay,
  hidden,
}: Props) {
  // Distance from the top of the page to the open menu, or null while it's closed
  const [menuTop, setMenuTop] = useState<number | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const dotsRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuOpen = menuTop !== null
  const key = formatKeyWithMode(tag.key)

  useEffect(() => {
    if (menuOpen) menuRef.current?.querySelector("button")?.focus()
  }, [menuOpen])

  function openMenu() {
    const dots = dotsRef.current
    if (dots) setMenuTop(dots.offsetTop + dots.offsetHeight)
  }

  // Without sheet music the header scrolls with the page, so focusing normally could jump back to the top
  function focusDots() {
    dotsRef.current?.focus({ preventScroll: true })
  }

  function closeMenu() {
    setMenuTop(null)
    focusDots()
  }

  function handleMenuKeyDown(e: KeyboardEvent) {
    // Tab then moves on from the dots button, which closeMenu focuses
    if (e.key === "Escape" || e.key === "Tab") closeMenu()
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
    e.preventDefault()
    const items = Array.from(menuRef.current?.querySelectorAll("button") ?? [])
    const current = items.indexOf(document.activeElement as HTMLButtonElement)
    const step = e.key === "ArrowDown" ? 1 : -1
    items[(current + step + items.length) % items.length]?.focus()
  }

  return (
    <>
      <header
        className={`${overlay ? "absolute top-0 left-0 right-0" : "relative"} z-50 flex items-center gap-2 py-2 landscape:py-0.5 pl-1 pr-1.5 bg-[var(--bg-surface)] shadow-[0_2px_12px_rgba(0,0,0,0.28)] transition-transform duration-300 ${hidden ? "-translate-y-[calc(100%+1rem)]" : "translate-y-0"}`}
      >
        <button type="button" className={ICON_BUTTON} onClick={goBack} aria-label="Back">
          <ChevronLeft size={22} />
        </button>
        <div className="flex-1 min-w-0 landscape:py-1">
          <h1 className="m-0 text-xl font-bold leading-[1.18] tracking-[-0.01em] wrap-anywhere">
            {tag.title} <TagNumber className="text-[15px]">{tag.id}</TagNumber>
          </h1>
          {/* Landscape leaves little height for the sheet, and Tag details has these too */}
          <div className="landscape:hidden">
            {tag.altTitle && <div className="text-sm leading-[1.3] truncate">{tag.altTitle}</div>}
            {(tag.arranger || key) && (
              <div className="mt-px flex gap-2 text-[13px] leading-[1.4] text-[var(--text-muted)]">
                {tag.arranger && <span className="min-w-0 truncate">{tag.arranger}</span>}
                {tag.arranger && key && <span>·</span>}
                {key && <span className="shrink-0">{key}</span>}
              </div>
            )}
          </div>
        </div>
        <div className="shrink-0 flex">
          <button
            type="button"
            className={ICON_BUTTON}
            onClick={onToggleFavorite}
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart
              size={20}
              fill={favorited ? "var(--accent)" : "none"}
              color={favorited ? "var(--accent)" : "var(--text-muted)"}
            />
          </button>
          <button
            ref={dotsRef}
            type="button"
            className={ICON_BUTTON}
            onClick={openMenu}
            aria-label="More actions"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <EllipsisVertical size={22} />
          </button>
        </div>
      </header>

      {/* Outside the header, whose transform would confine the backdrop to it */}
      {menuOpen && (
        <>
          {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop overlay, the menu handles Escape */}
          <div className="fixed inset-0 z-[100]" onClick={closeMenu} />
          <div
            ref={menuRef}
            role="menu"
            tabIndex={-1}
            aria-label="More actions"
            className="absolute right-2.5 z-[101] min-w-48 p-1.5 rounded-[10px] border border-[var(--border)] bg-[var(--bg-surface)] shadow-[0_8px_32px_rgba(0,0,0,0.35)]"
            style={{ top: menuTop }}
            onKeyDown={handleMenuKeyDown}
          >
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              className={MENU_ITEM}
              onClick={() => {
                closeMenu()
                onShare()
              }}
            >
              <Share2 size={18} /> Share
            </button>
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              className={MENU_ITEM}
              onClick={() => {
                closeMenu()
                setDetailsOpen(true)
              }}
            >
              <Info size={18} /> Tag details
            </button>
          </div>
        </>
      )}

      {detailsOpen && (
        <TagDetails
          tag={tag}
          onClose={() => {
            setDetailsOpen(false)
            focusDots()
          }}
        />
      )}
    </>
  )
}

function TagDetails({ tag, onClose }: { tag: Tag; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedOutside = useRef(false)

  // A modal dialog closes on Escape and keeps focus inside by itself. Every way of
  // closing goes through its close event, as nothing outside can take focus before that.
  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  const notation = formatNotation(tag)
  // The site describes the tracks of some tags that have none
  const hasTracks = Object.keys(tag.tracks ?? {}).length > 0
  const rows: [string, ReactNode][] = [
    ["Alt title", tag.altTitle],
    ["Version", tag.version],
    ["Arranger", tag.arranger],
    ["Arranged", tag.arranged],
    ["Sung by", formatSungBy(tag)],
    ["Key", formatKeyWithMode(tag.key)],
    ["Parts", tag.parts],
    ["Type", tag.type],
    ["Tracks by", hasTracks && tag.quartet],
    ["Track style", hasTracks && formatTrackStyle(tag)],
    ["Collection", formatCollection(tag)],
    ["Downloads", tag.downloaded ? tag.downloaded.toLocaleString() : ""],
    ["Posted", tag.posted],
    [
      "Notation",
      notation && (
        <a href={notationUrl(tag.id)} target="_blank" rel="noopener noreferrer">
          {notation}
        </a>
      ),
    ],
  ]
  const details = rows.filter(([, value]) => value)
  // Too long for the narrow column beside the labels
  const texts = [
    ["Lyrics", tag.lyrics],
    ["Notes", tag.notes],
  ].filter(([, value]) => value)

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- closes on a click outside, Escape is built in
    <dialog
      ref={dialogRef}
      className="m-auto p-0 w-[min(360px,90vw)] max-h-[calc(100dvh-2rem)] overflow-hidden open:flex flex-col rounded-[10px] border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text)] shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop:bg-transparent"
      aria-label="Tag information"
      onClose={onClose}
      // The content fills the dialog, so only the backdrop targets the dialog itself. Selecting
      // text and releasing outside also clicks the dialog, so the press has to start there too.
      onPointerDown={(e) => {
        pressedOutside.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (pressedOutside.current && e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div className="min-h-0 flex flex-col">
        <div className="shrink-0 p-5 pb-4 flex items-start justify-between gap-3">
          <strong className="min-w-0 text-base leading-[1.3] wrap-anywhere">{tag.title}</strong>
          <button
            type="button"
            className={`py-[0.2em] px-[0.45em] leading-none shrink-0 ${QUIET_FOCUS}`}
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        {/* Focusable, so that the keyboard can scroll it in every browser */}
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scroll area */}
        <div className="min-h-0 px-5 pb-5 overflow-y-auto overscroll-contain" tabIndex={0}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-[0.4rem] m-0 text-[0.9rem]">
            {details.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className={`${DETAIL_LABEL} self-center`}>{label}</dt>
                <dd className="m-0 wrap-anywhere">{value}</dd>
              </div>
            ))}
            {texts.map(([label, value]) => (
              <div key={label} className="col-span-2 mt-2">
                <dt className={DETAIL_LABEL}>{label}</dt>
                <dd className="m-0 mt-1 leading-[1.45] whitespace-pre-line wrap-anywhere">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </dialog>
  )
}
