import { ChevronDown, Mic, MicOff } from "lucide-react"
import { type RefObject, useCallback, useEffect, useRef, useState } from "react"
import { getTunerMic, saveTunerMic } from "./cache/tunerMic"
import { wedgeColor } from "./noteColors"
import { NOTE_DISPLAY, NOTE_FREQUENCIES, NOTE_NAMES, primaryNoteName } from "./notes"
import {
  ARC_INNER_R,
  ARC_OUTER_R,
  angleToNoteIdx,
  CX,
  CY,
  DIVIDER_INNER_R,
  INNER_R,
  LABEL_R,
  OUTER_R,
  ringSegment,
  segmentArc,
  toXY,
} from "./tuner/geometry"
import {
  DECIMATED_SIZE,
  type DetectBuffers,
  detectPitch,
  FFT_SIZE,
  REFINE_HALF_WIDTH,
} from "./tuner/pitchDetection"
import { startTone, type Tone } from "./tuner/tone"
import {
  centsToAngle,
  etTarget,
  freqToCents,
  median3,
  semitoneToNote,
  type Target,
} from "./tuner/tuning"

// Names of the held notes, in rows small enough to fit the wheel's center
function heldNoteRows(noteIdxs: Set<number>): { rows: string[]; fontSize: number } {
  const names = Array.from(noteIdxs)
    .sort((a, b) => a - b)
    .map(primaryNoteName)
  if (names.length <= 2) {
    return { rows: [names.join(" ")], fontSize: names.length === 1 ? 20 : 14 }
  }
  const rows: string[] = []
  for (let i = 0; i < names.length; i += 3) rows.push(names.slice(i, i + 3).join(" "))
  return { rows, fontSize: 10 }
}

interface WheelProps {
  detectedNoteIdx: number | null
  cents: number
  angleOffset: number
  color: string
  noteName: string | null
  octave: number | null
  onPlayStart: (pointerId: number, noteIdx: number) => void
  onNoteChange: (pointerId: number, noteIdx: number) => void
  onPlayStop: (pointerId: number) => void
}

function PitchWheel({
  detectedNoteIdx,
  cents,
  angleOffset,
  color,
  noteName,
  octave,
  onPlayStart,
  onNoteChange,
  onPlayStop,
}: WheelProps) {
  const hasNote = detectedNoteIdx !== null

  // The arc stays mounted so it can fade rather than vanish when the reading clears, so
  // its last angle is held here — otherwise it would swing back to C mid-fade.
  const lastArcAngleRef = useRef(0)
  if (hasNote) lastArcAngleRef.current = detectedNoteIdx * 30 + angleOffset
  const arcAngle = lastArcAngleRef.current

  const svgRef = useRef<SVGSVGElement>(null)

  // Chrome ignores `touch-action` on SVG, so a press-and-hold on a wedge still
  // arms Android's long-press context-menu gesture and fires its haptic. React
  // registers onTouchStart as passive, so the only way to cancel that gesture is
  // a non-passive listener that calls preventDefault before it starts.
  useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const block = (e: TouchEvent) => e.preventDefault()
    el.addEventListener("touchstart", block, { passive: false })
    return () => el.removeEventListener("touchstart", block)
  }, [])

  // Each active pointer glides independently; noteIdx is whichever wedge that
  // pointer's angle currently falls under, updated as it crosses boundaries.
  const gesturesRef = useRef<Map<number, number>>(new Map())
  const [activeNoteIdxs, setActiveNoteIdxs] = useState<Set<number>>(new Set())

  const held = heldNoteRows(activeNoteIdxs)

  function toSvgPoint(e: React.PointerEvent): { x: number; y: number } {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const rect = svg.getBoundingClientRect()
    // The wheel is centered in its box, which is wider than tall when space is short
    const scale = 160 / Math.min(rect.width, rect.height)
    return {
      x: CX + (e.clientX - rect.left - rect.width / 2) * scale,
      y: CY + (e.clientY - rect.top - rect.height / 2) * scale,
    }
  }

  function handlePointerDown(noteIdx: number, e: React.PointerEvent<SVGPathElement>) {
    if (gesturesRef.current.has(e.pointerId)) return
    e.currentTarget.setPointerCapture(e.pointerId)
    gesturesRef.current.set(e.pointerId, noteIdx)
    setActiveNoteIdxs(new Set(gesturesRef.current.values()))
    onPlayStart(e.pointerId, noteIdx)
  }

  function handlePointerMove(e: React.PointerEvent<SVGPathElement>) {
    if (!gesturesRef.current.has(e.pointerId)) return
    const { x, y } = toSvgPoint(e)
    const noteIdx = angleToNoteIdx(x, y)
    if (gesturesRef.current.get(e.pointerId) === noteIdx) return
    gesturesRef.current.set(e.pointerId, noteIdx)
    setActiveNoteIdxs(new Set(gesturesRef.current.values()))
    onNoteChange(e.pointerId, noteIdx)
  }

  function endGesture(e: React.PointerEvent<SVGPathElement>) {
    if (!gesturesRef.current.has(e.pointerId)) return
    gesturesRef.current.delete(e.pointerId)
    setActiveNoteIdxs(new Set(gesturesRef.current.values()))
    onPlayStop(e.pointerId)
  }

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 160 160"
      className="block size-full"
      aria-label="Pitch wheel"
      onContextMenu={(e) => e.preventDefault()}
      style={{
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
        touchAction: "none",
      }}
    >
      {/* Outer ring */}
      <circle cx={CX} cy={CY} r={OUTER_R} fill="var(--bg-surface)" />
      <circle cx={CX} cy={CY} r={OUTER_R} fill="none" stroke="var(--border)" strokeWidth={1} />
      {/* Inner face */}
      <circle cx={CX} cy={CY} r={INNER_R} fill="var(--bg)" />
      <circle cx={CX} cy={CY} r={INNER_R} fill="none" stroke="var(--border)" strokeWidth={0.75} />

      {/* Accuracy arc — one wedge wide, so being in tune means it sits flush with the
          detected wedge. Drawn before the segments so the dividers paint over it. The
          rotation transition is about one frame: the smoothing filter has already done
          the smoothing, and anything longer here is pure added lag. */}
      <g
        style={{
          transform: `rotate(${arcAngle}deg)`,
          transformOrigin: `${CX}px ${CY}px`,
          opacity: hasNote ? 1 : 0,
          transition: "transform 0.03s linear, opacity 0.3s ease-out",
          pointerEvents: "none",
        }}
      >
        <path d={ringSegment(0, ARC_INNER_R, ARC_OUTER_R)} fill={color} />
      </g>

      {/* Note segments, dividers, labels, and tap hit targets */}
      {NOTE_NAMES.map((note, i) => {
        const isDetected = hasNote && i === detectedNoteIdx
        const isPlaying = activeNoteIdxs.has(i)
        const isActive = isDetected || isPlaying
        const { x: lx, y: ly } = toXY(i * 30, LABEL_R)
        const { x: dx1, y: dy1 } = toXY(i * 30 - 15, DIVIDER_INNER_R)
        const { x: dx2, y: dy2 } = toXY(i * 30 - 15, OUTER_R)
        const display = NOTE_DISPLAY[i]
        const textFill = isActive ? "var(--note-text-on-active)" : "var(--text)"

        const wedgeTier = isActive ? "active" : "idle"

        return (
          <g key={note}>
            <path d={segmentArc(i)} fill={wedgeColor(i, wedgeTier)} />
            <line x1={dx1} y1={dy1} x2={dx2} y2={dy2} stroke="var(--border)" strokeWidth={0.75} />
            {display ? (
              <>
                <text
                  x={lx}
                  y={ly - 3.5}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={7}
                  fontWeight={isActive ? "700" : "400"}
                  fill={textFill}
                  fontFamily="system-ui, sans-serif"
                  style={{ pointerEvents: "none" }}
                >
                  {display[0]}
                </text>
                <text
                  x={lx}
                  y={ly + 4}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={5.5}
                  fontWeight={isActive ? "700" : "400"}
                  fill={textFill}
                  fillOpacity={0.6}
                  fontFamily="system-ui, sans-serif"
                  style={{ pointerEvents: "none" }}
                >
                  {display[1]}
                </text>
              </>
            ) : (
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={9}
                fontWeight={isActive ? "700" : "400"}
                fill={textFill}
                fontFamily="system-ui, sans-serif"
                style={{ pointerEvents: "none" }}
              >
                {note}
              </text>
            )}
            {/* Hit target on top so it always captures the gesture regardless of what's painted beneath it */}
            <path
              d={segmentArc(i)}
              fill="transparent"
              style={{ touchAction: "none", cursor: "pointer" }}
              onPointerDown={(e) => handlePointerDown(i, e)}
              onPointerMove={handlePointerMove}
              onPointerUp={endGesture}
              onPointerCancel={endGesture}
              aria-label={`Play ${note}, or drag across the ring to play other notes as you cross them`}
            />
          </g>
        )
      })}

      {/* Center: held notes while any are playing, otherwise detected note + octave + cents */}
      {activeNoteIdxs.size > 0 ? (
        held.rows.map((row, i) => (
          <text
            key={row}
            x={CX}
            y={CY + (i - (held.rows.length - 1) / 2) * 11}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={held.fontSize}
            fontWeight="700"
            fill="var(--text)"
            fontFamily="system-ui, sans-serif"
            style={{ pointerEvents: "none" }}
          >
            {row}
          </text>
        ))
      ) : hasNote && noteName ? (
        <>
          <text
            x={CX}
            y={CY + 4}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={20}
            fontWeight="700"
            fill={color}
            fontFamily="system-ui, sans-serif"
            style={{ letterSpacing: "-0.02em", pointerEvents: "none" }}
          >
            {noteName}
          </text>
          {octave !== null && (
            <text
              x={CX + 12}
              y={CY - 8}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={10}
              fill={color}
              opacity={0.65}
              fontFamily="system-ui, sans-serif"
              style={{ pointerEvents: "none" }}
            >
              {octave}
            </text>
          )}
          <text
            x={CX}
            y={CY + 16}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={9}
            fontWeight="600"
            fill={color}
            fontFamily="system-ui, sans-serif"
            style={{ pointerEvents: "none" }}
          >
            {cents > 0 ? "+" : ""}
            {cents}¢
          </text>
        </>
      ) : null}
    </svg>
  )
}

interface PitchInfo {
  note: string
  octave: number
  cents: number
  angleOffset: number
}

// ~60 fps. The old 80 ms throttle (~12 fps) meant every stage downstream paid for it.
const TICK_INTERVAL_MS = 15
const EMA_ALPHA = 0.4
// A reading further than this from the smoothed value is a deliberate note change, not
// drift or vibrato, so the filter snaps to it rather than gliding through every pitch in
// between. Above the widest plausible vibrato, below a semitone.
const JUMP_CENTS = 70
// How far past a wedge edge the pitch must go before the displayed note flips.
const HYSTERESIS_CENTS = 5
const SILENCE_HOLD_MS = 300

interface Props {
  // False while the panel closes, when sound and listening have already stopped
  active: boolean
  onClose: () => void
  titleRef: RefObject<HTMLButtonElement | null>
}

export default function Tuner({ active, onClose, titleRef }: Props) {
  const [micOn, setMicOn] = useState(getTunerMic)
  const [pitch, setPitch] = useState<PitchInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  // The displayed target is sticky so the note name has hysteresis at wedge edges rather
  // than depending on frames agreeing with each other.
  const displayedTargetRef = useRef<Target | null>(null)

  const audioRef = useRef<{
    ctx: AudioContext
    analyser: AnalyserNode
    stream: MediaStream
    buffer: Float32Array<ArrayBuffer>
    buffers: DetectBuffers
  } | null>(null)
  const animRef = useRef<number>(0)
  const lastTickRef = useRef<number>(0)
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Smoothing, all in the cents domain: median-of-3 to reject single bad frames, then a
  // light EMA.
  const historyRef = useRef<[number, number, number]>([0, 0, 0])
  const historyCountRef = useRef(0)
  const smoothedCentsRef = useRef<number | null>(null)
  // One tone per active pointer, keyed by pointerId.
  const gesturesAudioRef = useRef<Map<number, Tone>>(new Map())

  const resetSmoothing = useCallback(() => {
    historyCountRef.current = 0
    smoothedCentsRef.current = null
    displayedTargetRef.current = null
  }, [])

  const stop = useCallback(() => {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current)
      animRef.current = 0
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
    if (audioRef.current) {
      audioRef.current.stream.getTracks().forEach((t) => {
        t.stop()
      })
      audioRef.current.ctx.close()
      audioRef.current = null
    }
    setPitch(null)
    resetSmoothing()
  }, [resetSmoothing])

  useEffect(() => {
    if (!active) return
    const gesturesAudio = gesturesAudioRef.current
    return () => {
      for (const audio of gesturesAudio.values()) {
        audio.stop()
      }
      gesturesAudio.clear()
    }
  }, [active])

  const start = useCallback(
    async (isCancelled: () => boolean) => {
      setError(null)
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Microphone not supported")
        setMicOn(false)
        return
      }

      let stream: MediaStream | null = null
      let ctx: AudioContext | null = null
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          // The browser enables all three by default. They are tuned for speech and are
          // hostile to sustained tones: gain control destabilizes the RMS floor, noise
          // suppression distorts held notes, and echo cancellation tries to subtract the
          // pitch-pipe tone this app plays. Advisory — a browser may ignore them.
          audio: { autoGainControl: false, noiseSuppression: false, echoCancellation: false },
          video: false,
        })
        if (isCancelled()) {
          stream.getTracks().forEach((t) => {
            t.stop()
          })
          return
        }
        ctx = new AudioContext()
        const source = ctx.createMediaStreamSource(stream)
        const analyser = ctx.createAnalyser()
        analyser.fftSize = FFT_SIZE
        source.connect(analyser)
        const buffer = new Float32Array(analyser.fftSize)
        // Allocated once and reused; the tick loop must not allocate.
        const buffers: DetectBuffers = {
          decimated: new Float32Array(DECIMATED_SIZE),
          power: new Float32Array(FFT_SIZE + 1),
          coarsePower: new Float32Array(DECIMATED_SIZE + 1),
          coarse: new Float32Array(DECIMATED_SIZE),
          scratch: new Float32Array(REFINE_HALF_WIDTH * 2 + 1),
        }
        audioRef.current = { ctx, analyser, stream, buffer, buffers }
        // Only once listening works, so a denied prompt isn't repeated on every open
        saveTunerMic(true)

        function tick(timestamp: number) {
          if (timestamp - lastTickRef.current < TICK_INTERVAL_MS) {
            animRef.current = requestAnimationFrame(tick)
            return
          }
          lastTickRef.current = timestamp

          if (gesturesAudioRef.current.size > 0) {
            // A wheel note is playing — skip analysis so the mic doesn't drive the display
            // while attention is on the wheel.
            animRef.current = requestAnimationFrame(tick)
            return
          }

          const audio = audioRef.current
          if (!audio) return

          audio.analyser.getFloatTimeDomainData(audio.buffer)
          const freq = detectPitch(audio.buffer, audio.buffers, audio.ctx.sampleRate)

          if (freq > 0) {
            if (silenceTimerRef.current) {
              clearTimeout(silenceTimerRef.current)
              silenceTimerRef.current = null
            }

            const raw = freqToCents(freq)
            const history = historyRef.current
            history[historyCountRef.current % 3] = raw
            historyCountRef.current++
            const median =
              historyCountRef.current >= 3 ? median3(history[0], history[1], history[2]) : raw

            const smoothedBefore = smoothedCentsRef.current
            if (smoothedBefore === null || Math.abs(median - smoothedBefore) > JUMP_CENTS) {
              // A deliberate note change. Land on it rather than sweeping through every
              // pitch in between and rendering notes that were never sung.
              smoothedCentsRef.current = median
              displayedTargetRef.current = null
            } else {
              smoothedCentsRef.current = EMA_ALPHA * median + (1 - EMA_ALPHA) * smoothedBefore
            }
            const smoothed = smoothedCentsRef.current

            // Hysteresis: hold the current target until the pitch passes a little past the
            // wedge edge — 50¢, the midpoint to the next note.
            const target = displayedTargetRef.current
            const deviation = target === null ? 0 : smoothed - target.targetCents
            const held =
              target !== null &&
              deviation <= 50 + HYSTERESIS_CENTS &&
              deviation >= -50 - HYSTERESIS_CENTS
            const current = held ? target : etTarget(smoothed)
            displayedTargetRef.current = current

            const offset = smoothed - current.targetCents
            const { note, octave } = semitoneToNote(current.semitone)
            setPitch({
              note,
              octave,
              cents: Math.round(offset),
              angleOffset: centsToAngle(offset),
            })
          } else if (!silenceTimerRef.current) {
            silenceTimerRef.current = setTimeout(() => {
              setPitch(null)
              resetSmoothing()
              silenceTimerRef.current = null
            }, SILENCE_HOLD_MS)
          }

          animRef.current = requestAnimationFrame(tick)
        }
        animRef.current = requestAnimationFrame(tick)
      } catch (e) {
        // Unless it got as far as `audioRef`, stop() doesn't know about it
        stream?.getTracks().forEach((t) => {
          t.stop()
        })
        if (ctx && ctx.state !== "closed") ctx.close()
        // A newer start may already be listening
        if (audioRef.current?.stream === stream) audioRef.current = null
        // The prompt was answered after the mic was turned off or the overlay closed
        if (isCancelled()) return
        const msg =
          e instanceof Error && e.name === "NotAllowedError"
            ? "Microphone blocked. To show tuning, allow it in your browser settings."
            : "Could not access microphone"
        setError(msg)
        setMicOn(false)
      }
    },
    [resetSmoothing],
  )

  useEffect(() => {
    if (!micOn || !active) return
    let cancelled = false
    start(() => cancelled)
    return () => {
      cancelled = true
      stop()
    }
  }, [active, micOn, start, stop])

  function toggleMic() {
    if (micOn) saveTunerMic(false)
    setMicOn(!micOn)
  }

  function handlePlayStart(pointerId: number, noteIdx: number) {
    if (gesturesAudioRef.current.has(pointerId)) return
    const freq = NOTE_FREQUENCIES[NOTE_NAMES[noteIdx]]
    if (!freq) return
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
    gesturesAudioRef.current.set(pointerId, startTone(freq))
  }

  function handleNoteChange(pointerId: number, noteIdx: number) {
    const freq = NOTE_FREQUENCIES[NOTE_NAMES[noteIdx]]
    const audio = gesturesAudioRef.current.get(pointerId)
    if (!freq || !audio) return
    audio.setFrequency(freq)
  }

  function handlePlayStop(pointerId: number) {
    const audio = gesturesAudioRef.current.get(pointerId)
    if (!audio) return
    audio.stop()
    gesturesAudioRef.current.delete(pointerId)
  }

  const absC = pitch ? Math.abs(pitch.cents) : 0
  const centsColor = pitch ? (absC <= 10 ? "#4ade80" : absC <= 25 ? "#facc15" : "#f87171") : "#888"
  const detectedNoteIdx = pitch ? NOTE_NAMES.indexOf(pitch.note) : null

  return (
    <div className="relative min-h-0 w-64 pb-3 low:pb-0 flex flex-col items-center touch-none select-none">
      {/* Looks like the tag player's title bar, which closes the same way. Phones held sideways need the
          height for the wheel, so there the buttons move into the corners it leaves empty. */}
      <div className="shrink-0 self-stretch pr-1 flex items-center low:absolute low:inset-x-0 low:top-0 low:pr-0 low:justify-between low:pointer-events-none">
        <button
          ref={titleRef}
          type="button"
          className="flex-1 min-w-0 min-h-11 px-4 py-0 flex items-center gap-2 text-left low:flex-none low:size-11 low:px-0 low:justify-center low:pointer-events-auto font-semibold [&:not(:focus-visible)]:outline-none focus-visible:-outline-offset-4"
          onClick={onClose}
          aria-label="Close pitch pipe"
        >
          <ChevronDown size={20} className="shrink-0 text-[var(--text-muted)]" />
          <span className="low:hidden">Pitch pipe</span>
        </button>
        <button
          type="button"
          className={`shrink-0 size-11 p-0 flex items-center justify-center rounded-full low:pointer-events-auto [&:not(:focus-visible)]:outline-none ${
            micOn
              ? "bg-[var(--accent)] text-[var(--on-accent)] bg-clip-padding border-4"
              : "text-[var(--text-muted)]"
          }`}
          onClick={toggleMic}
          aria-pressed={micOn}
          aria-label="Show tuning"
          title="Show tuning"
        >
          {micOn ? <Mic size={20} /> : <MicOff size={20} />}
        </button>
      </div>
      {/* Shrinks in height when space is short */}
      <div className="w-60 shrink basis-60 min-h-0 low:w-64 low:basis-64">
        <PitchWheel
          detectedNoteIdx={detectedNoteIdx}
          cents={pitch?.cents ?? 0}
          angleOffset={pitch?.angleOffset ?? 0}
          color={centsColor}
          noteName={detectedNoteIdx === null ? null : primaryNoteName(detectedNoteIdx)}
          octave={pitch?.octave ?? null}
          onPlayStart={handlePlayStart}
          onNoteChange={handleNoteChange}
          onPlayStop={handlePlayStop}
        />
      </div>
      {error && (
        <div
          role="alert"
          className="shrink-0 pt-2 text-xs text-center max-w-60"
          style={{ color: "#f87171" }}
        >
          {error}
        </div>
      )}
    </div>
  )
}
