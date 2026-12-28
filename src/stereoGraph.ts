export interface StereoGraph {
  // iOS can leave a context suspended, so call this whenever the user starts playback
  resume: () => void
  setMono: (on: boolean) => void
  /** -1 = full left, 0 = centered (original volume), 1 = full right. */
  setBalance: (value: number) => void
  /**
   * Plays one mix of both channels in both ears, with this share (0 to 1) of the left one and the
   * rest of the right one. Null plays the channels as recorded. Replaces mono and balance.
   */
  setPartMix: (leftShare: number | null) => void
  close: () => void
}

/**
 * Plays an <audio> element through Web Audio, for mono, balance and part mixes. Create it only
 * once per element, as an element can't be connected twice.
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

  // Multiple connections into the same merger input sum automatically, so playing the same in
  // both ears is just wiring both gain outputs into both merger inputs instead of one each.
  let blended: boolean | null = null
  function setBlended(on: boolean) {
    if (on === blended) return
    blended = on
    gainL.disconnect()
    gainR.disconnect()
    gainL.connect(merger, 0, 0)
    gainR.connect(merger, 0, 1)
    if (on) {
      gainL.connect(merger, 0, 1)
      gainR.connect(merger, 0, 0)
    }
  }

  function setMono(on: boolean) {
    setBlended(on)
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
    setPartMix: (leftShare) => {
      setBlended(leftShare !== null)
      // The shares add up to one, so nothing can distort
      input.gain.value = 1
      gainL.gain.value = leftShare ?? 1
      gainR.gain.value = leftShare === null ? 1 : 1 - leftShare
    },
    close: () => {
      ctx.close().catch(() => {})
    },
  }
}
