export interface Tone {
  setFrequency: (freq: number) => void
  stop: () => void
}

const VOLUME = 0.15
// Long enough to avoid a click when the tone starts or stops, too short to hear as a fade
const FADE_S = 0.015

// Shared by all sounding tones; closed once the last one ends.
let sharedCtx: AudioContext | null = null
let soundingCount = 0

/** Sounds a steady tone until its `stop` is called. */
export function startTone(freq: number): Tone {
  sharedCtx ??= new AudioContext()
  const ctx = sharedCtx
  soundingCount++
  // iOS can leave a context suspended, e.g. after a phone call
  if (ctx.state !== "running") ctx.resume().catch(() => {})

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = "square"
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0, ctx.currentTime)
  gain.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + FADE_S)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()

  let released = false
  function release() {
    if (released) return
    released = true
    osc.disconnect()
    gain.disconnect()
    soundingCount--
    if (soundingCount === 0) {
      ctx.close()
      sharedCtx = null
    }
  }

  let stopped = false
  return {
    setFrequency: (next) => {
      osc.frequency.value = next
    },
    stop: () => {
      if (stopped) return
      stopped = true
      // Time stands still in a suspended context, so a fade would never end
      if (ctx.state !== "running") {
        release()
        return
      }
      const now = ctx.currentTime
      const level = gain.gain.value
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(level, now)
      gain.gain.linearRampToValueAtTime(0, now + FADE_S)
      osc.onended = release
      osc.stop(now + FADE_S)
    },
  }
}
