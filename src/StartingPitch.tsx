import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"
import { formatKey } from "./formatKey"
import { wedgeColor } from "./noteColors"
import { ENHARMONIC, NOTE_FREQUENCIES, NOTE_NAMES } from "./notes"
import { startTone, type Tone } from "./tuner/tone"

interface Props {
  // The tag's raw key, e.g. "Major:Bb"
  tagKey: string
  // Whether the tab bar is showing, which the button then sits above
  aboveTabBar: boolean
}

/** Floating button that sounds the tag's key note while held. Renders nothing without a key. */
export default function StartingPitch({ tagKey, aboveTabBar }: Props) {
  const note = formatKey(tagKey)
  const freq = NOTE_FREQUENCIES[note]
  const [playing, setPlaying] = useState(false)
  const toneRef = useRef<Tone | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  function play() {
    if (toneRef.current) return
    toneRef.current = startTone(freq)
    setPlaying(true)
  }

  const stop = useCallback(() => {
    toneRef.current?.stop()
    toneRef.current = null
    setPlaying(false)
  }, [])

  useEffect(() => {
    // The release may never arrive once the app is in the background
    document.addEventListener("visibilitychange", stop)
    // On the window, so the note can't stick if the button loses the pointer
    const release = (e: globalThis.PointerEvent) => {
      if (e.isPrimary) stop()
    }
    window.addEventListener("pointerup", release)
    window.addEventListener("pointercancel", release)
    return () => {
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
      document.removeEventListener("visibilitychange", stop)
      stop()
    }
  }, [stop])

  // Keeps a long press from arming Android's context menu and its haptic. React's own
  // touch listeners are passive, so they can't cancel it.
  useEffect(() => {
    const el = buttonRef.current
    if (!el) return
    const block = (e: TouchEvent) => e.preventDefault()
    el.addEventListener("touchstart", block, { passive: false })
    return () => el.removeEventListener("touchstart", block)
  }, [])

  if (!freq) return null

  function handlePointerDown(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || !e.isPrimary) return
    // Keeps the note going if the finger slides off the button
    e.currentTarget.setPointerCapture(e.pointerId)
    play()
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key !== " " && e.key !== "Enter") return
    e.preventDefault()
    if (!e.repeat) play()
  }

  function handleKeyUp(e: KeyboardEvent) {
    if (e.key === " " || e.key === "Enter") stop()
  }

  const noteColor = wedgeColor(NOTE_NAMES.indexOf(ENHARMONIC[note] ?? note), "active")

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`fixed right-[calc(0.875rem+env(safe-area-inset-right))] z-40 h-13 min-w-13 px-3 py-0 flex items-center justify-center gap-1.5 rounded-full text-[19px] leading-none font-bold select-none touch-none shadow-[0_3px_12px_rgba(0,0,0,0.35)] transition-[bottom] duration-300 hover:opacity-100 [-webkit-touch-callout:none] [&:not(:focus-visible)]:outline-none ${
        aboveTabBar
          ? "bottom-[calc(4.625rem+env(safe-area-inset-bottom))]"
          : "bottom-[calc(1rem+env(safe-area-inset-bottom))]"
      } ${playing ? "motion-safe:animate-[pitch-pulse_1.1s_ease-out_infinite]" : ""}`}
      style={{
        ["--pulse-color" as string]: noteColor,
        backgroundColor: playing
          ? noteColor
          : "color-mix(in srgb, var(--accent) 16%, var(--bg-surface))",
        color: playing ? "var(--note-text-on-active)" : "var(--accent)",
      }}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`Hold to play starting pitch, ${note}`}
    >
      <PitchPipeIcon />
      <span>{note.replace("#", "♯").replace("b", "♭")}</span>
    </button>
  )
}

// Lucide has no pitch pipe; drawn to match its icons
function PitchPipeIcon() {
  return (
    <svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" />
    </svg>
  )
}
