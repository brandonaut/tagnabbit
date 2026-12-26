import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"
import { wedgeColor } from "./noteColors"
import { ENHARMONIC, NOTE_FREQUENCIES, NOTE_NAMES } from "./notes"
import { startTone, type Tone } from "./tuner/tone"

interface Props {
  // A name with a frequency in NOTE_FREQUENCIES
  note: string
}

/** Left half of the floating button on tag pages, which sounds the tag's key note while held. */
export default function StartingPitch({ note }: Props) {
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
      data-playing={playing || undefined}
      className={`h-full min-w-13 pl-4 pr-3 py-0 border-0 rounded-l-full rounded-r-none text-[19px] leading-none font-bold select-none touch-none hover:opacity-100 [-webkit-touch-callout:none] [&:not(:focus-visible)]:outline-none ${
        playing ? "motion-safe:animate-[pitch-pulse_1.1s_ease-out_infinite]" : ""
      }`}
      style={{
        ["--pulse-color" as string]: noteColor,
        backgroundColor: playing ? noteColor : undefined,
        color: playing ? "var(--note-text-on-active)" : undefined,
      }}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`Hold to play starting pitch, ${note}`}
    >
      {note.replace("#", "♯").replace("b", "♭")}
    </button>
  )
}
