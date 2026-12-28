export interface StereoGraph {
  // iOS can leave a context suspended, so call this whenever the user starts playback
  resume: () => void
  setMono: (on: boolean) => void
  /** -1 = full left, 0 = centered (original volume), 1 = full right. */
  setBalance: (value: number) => void
  close: () => void
}

/**
 * Plays an <audio> element through Web Audio, for mono and balance. Create it only once per
 * element, as an element can't be connected twice.
 */
export function createStereoGraph(audio: HTMLAudioElement): StereoGraph {
  const ctx = new AudioContext()
  const source = ctx.createMediaElementSource(audio)
  const input = ctx.createGain()
  const splitter = ctx.createChannelSplitter(2)
  const gainL = ctx.createGain()
  const gainR = ctx.createGain()
  const merger = ctx.createChannelMerger(2)
  // The splitter alone would leave the right side of a single-channel file silent
  input.channelCount = 2
  input.channelCountMode = "explicit"
  source.connect(input)
  input.connect(splitter)
  splitter.connect(gainL, 0)
  splitter.connect(gainR, 1)
  merger.connect(ctx.destination)

  // Multiple connections into the same merger input sum automatically, so mono
  // is just wiring both gain outputs into both merger inputs instead of one each.
  function setMono(on: boolean) {
    gainL.disconnect()
    gainR.disconnect()
    gainL.connect(merger, 0, 0)
    gainR.connect(merger, 0, 1)
    if (on) {
      gainL.connect(merger, 0, 1)
      gainR.connect(merger, 0, 0)
    }
    // Averages the channels, as adding them up could distort
    input.gain.value = on ? 0.5 : 1
  }
  setMono(false)

  return {
    resume: () => {
      ctx.resume().catch(() => {})
    },
    setMono,
    setBalance: (value) => {
      gainL.gain.value = value > 0 ? 1 - value : 1
      gainR.gain.value = value < 0 ? 1 + value : 1
    },
    close: () => {
      ctx.close().catch(() => {})
    },
  }
}
