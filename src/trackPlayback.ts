import type { TrackField } from "./api/tags"
import { fetchFile } from "./cache/fileCache"
import { getTrackBalance, saveTrackBalance } from "./cache/trackBalance"
import { trackCache } from "./cache/trackCache"
import { renderMidi } from "./midi/renderMidi"
import { isSplitFile } from "./splitTrack"
import { createStereoGraph, type StereoGraph } from "./stereoGraph"
import { audioMimeType, isMidi, type Track } from "./tracks"
import { countUse } from "./usage"

export const SPEEDS = [1, 0.9, 0.75, 0.5]
const SAME_LENGTH_S = 0.1

// An empty WAV file. Playing it during a tap lets iOS play the track that loads after it.
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA="

export interface PlaybackState {
  current: TrackField
  // Track being downloaded or prepared
  loading: TrackField | null
  // Whether the current track is ready to play and seek
  ready: boolean
  isPlaying: boolean
  time: number
  duration: number
  speed: number
  // Whether the current track has one part on the left and the others on the right
  split: boolean
  // From -1 (only the left channel) to 1 (only the right one). Applies to split tracks.
  balance: number
  error: { field: TrackField; kind: "download" | "unplayable" } | null
}

/** Whether switching between tracks of these lengths, in seconds, keeps the position. */
export function isSameLength(a: number, b: number): boolean {
  // Leaves room for rounding, so that exactly a tenth counts
  return Math.abs(a - b) <= SAME_LENGTH_S + 1e-6
}

class UnplayableError extends Error {}

/** Resolves to the length of an audio file, and rejects if the browser can't play it. */
function measure(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = new Audio()
    probe.preload = "metadata"
    probe.onloadedmetadata = () => resolve(probe.duration)
    probe.onerror = () => reject(new UnplayableError())
    probe.src = url
    probe.load()
  })
}

interface PreparedTrack {
  url: string
  duration: number
  split: boolean
}

// Part tracks play the same in both ears, unlike full mixes. MIDI is rendered in one channel.
function isPartRecording(track: Track | undefined): boolean {
  return track !== undefined && track.field !== "AllParts" && !isMidi(track.type)
}

async function prepare(track: Track, file: Blob): Promise<PreparedTrack> {
  let audio: Blob
  if (isMidi(track.type)) {
    try {
      audio = await renderMidi(file)
    } catch {
      throw new UnplayableError()
    }
  } else {
    // The server's own type isn't always one that browsers accept
    audio = file.slice(0, file.size, audioMimeType(track.type))
  }
  const url = URL.createObjectURL(audio)
  try {
    const [duration, split] = await Promise.all([
      measure(url),
      isPartRecording(track) && isSplitFile(audio),
    ])
    return { url, duration, split }
  } catch (err) {
    URL.revokeObjectURL(url)
    throw err
  }
}

/**
 * Plays the tracks of one tag, one at a time, in a single <audio> element. Downloads a track only
 * when it is asked for, and plays it from memory.
 */
export class TrackPlayback {
  private readonly tracks: Track[]
  private readonly listeners = new Set<() => void>()
  private state: PlaybackState
  private audio: HTMLAudioElement | null = null
  private graph: StereoGraph | null = null
  private objectUrl: string | null = null
  // Whether the user wants sound, which a track that is still loading follows once it's ready
  private wantsPlay = false
  // Where to continue once the audio element has opened its new file
  private pendingTime: number | null = null
  // Only the latest request may take over
  private request = 0
  private abort: AbortController | null = null

  constructor(tracks: Track[]) {
    this.tracks = tracks
    this.state = {
      current: tracks[0]?.field ?? "AllParts",
      loading: null,
      ready: false,
      isPlaying: false,
      time: 0,
      duration: 0,
      speed: 1,
      split: false,
      balance: getTrackBalance(),
      error: null,
    }
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  readonly getState = () => this.state

  private update(change: Partial<PlaybackState>) {
    this.state = { ...this.state, ...change }
    for (const listener of this.listeners) listener()
  }

  /** Plays or pauses. While the first track loads, this cancels it. */
  toggle() {
    if (!this.state.ready) {
      if (this.state.loading) this.cancelLoading()
      else this.load(this.state.current)
      return
    }
    if (this.wantsPlay) this.pause()
    else this.play()
  }

  pause() {
    this.wantsPlay = false
    if (this.state.ready) this.audio?.pause()
    else this.cancelLoading()
  }

  private play() {
    this.wantsPlay = true
    this.update({ error: null })
    this.connectGraph(this.findTrack(this.state.current))
    // Otherwise it starts once the new file is open
    if (this.pendingTime === null) this.startAudio()
  }

  /** Switches to a track. It plays if one was playing, or if nothing has been played yet. */
  choose(field: TrackField) {
    if (this.state.ready && field === this.state.current) {
      this.cancelLoading()
      this.update({ error: null })
      return
    }
    if (field !== this.state.loading) this.load(field)
  }

  seek(time: number) {
    if (!this.audio || !this.state.ready) return
    const target = Math.min(Math.max(time, 0), this.state.duration)
    if (this.pendingTime === null) this.audio.currentTime = target
    else this.pendingTime = target
    this.update({ time: target })
  }

  skip(seconds: number) {
    this.seek((this.pendingTime ?? this.audio?.currentTime ?? 0) + seconds)
  }

  nextSpeed() {
    const speed = SPEEDS[(SPEEDS.indexOf(this.state.speed) + 1) % SPEEDS.length]
    this.update({ speed })
    this.applySpeed()
  }

  setBalance(balance: number) {
    saveTrackBalance(balance)
    this.update({ balance })
    this.applyMix()
  }

  /** Stops all sound and downloads. The object can be used again afterwards. */
  dispose() {
    this.cancelLoading()
    this.wantsPlay = false
    this.pendingTime = null
    if (this.audio) {
      this.audio.pause()
      this.audio.removeAttribute("src")
      this.audio.load()
      this.audio = null
    }
    document.removeEventListener("visibilitychange", this.resumeWhenVisible)
    this.graph?.close()
    this.graph = null
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl)
    this.objectUrl = null
    this.update({ ready: false, isPlaying: false, time: 0, duration: 0, split: false })
  }

  private cancelLoading() {
    this.request++
    this.abort?.abort()
    this.abort = null
    if (this.state.loading) this.update({ loading: null })
  }

  private findTrack(field: TrackField): Track | undefined {
    return this.tracks.find((t) => t.field === field)
  }

  private async load(field: TrackField) {
    const track = this.findTrack(field)
    if (!track) return
    this.cancelLoading()
    const request = this.request
    const abort = new AbortController()
    this.abort = abort

    if (!this.state.ready) {
      this.wantsPlay = true
      this.update({ current: field })
      this.unlock()
    }
    this.connectGraph(track)
    this.update({ loading: field, error: null })

    try {
      const stored = await trackCache.read(track.url)
      const file = stored ?? (await fetchFile(track.url, abort.signal))
      if (request !== this.request) return
      const prepared = await prepare(track, file)
      if (!stored) trackCache.store(track.url, file)
      if (request === this.request) this.takeOver(field, prepared)
      else URL.revokeObjectURL(prepared.url)
    } catch (err) {
      if (request !== this.request) return
      if (!this.state.ready) this.wantsPlay = false
      const kind = err instanceof UnplayableError ? "unplayable" : "download"
      this.update({ loading: null, error: { field, kind } })
    }
  }

  // Replaces the track in the audio element with one that is known to be playable
  private takeOver(field: TrackField, { url, duration, split }: PreparedTrack) {
    const audio = this.getAudio()
    const position = this.pendingTime ?? audio.currentTime
    const time =
      this.state.ready && isSameLength(this.state.duration, duration)
        ? Math.min(position, duration)
        : 0

    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl)
    this.objectUrl = url
    this.pendingTime = time
    this.update({
      current: field,
      loading: null,
      ready: true,
      time,
      duration,
      // Without Web Audio the balance can't be changed
      split: split && this.graph !== null,
    })
    this.applyMix()
    audio.src = url
    audio.load()
    this.applySpeed()
  }

  private getAudio(): HTMLAudioElement {
    if (this.audio) return this.audio
    const audio = new Audio()
    audio.preload = "auto"
    // Events of the silence, and of an element that was disposed of, mean nothing here
    const on = (type: string, handle: () => void) => {
      audio.addEventListener(type, () => {
        if (this.audio === audio && this.state.ready) handle()
      })
    }
    on("loadedmetadata", () => {
      // Late event of a file that was replaced meanwhile
      if (this.pendingTime === null || audio.src !== this.objectUrl) return
      if (this.pendingTime > 0) audio.currentTime = this.pendingTime
      this.pendingTime = null
      if (this.wantsPlay) this.startAudio()
    })
    on("play", () => {
      // The system can start it too, for example from the lock screen
      if (!audio.paused) this.wantsPlay = true
      this.graph?.resume()
      this.update({ isPlaying: true })
      countUse("track-played")
    })
    on("pause", () => {
      if (!audio.paused) return
      // The system can pause too, for example when headphones are unplugged
      if (!audio.ended && this.pendingTime === null) this.wantsPlay = false
      this.update({ isPlaying: false })
    })
    on("ended", () => {
      // A track that is still loading was asked for during playback, so it plays anyway
      if (!this.state.loading) this.wantsPlay = false
      audio.currentTime = 0
      this.update({ isPlaying: false, time: 0 })
    })
    on("timeupdate", () => {
      if (this.pendingTime === null) this.update({ time: audio.currentTime })
    })
    on("error", () => {
      this.wantsPlay = false
      this.pendingTime = null
      this.update({
        ready: false,
        isPlaying: false,
        time: 0,
        duration: 0,
        split: false,
        error: { field: this.state.current, kind: "unplayable" },
      })
    })
    this.audio = audio
    return audio
  }

  private startAudio() {
    this.audio?.play().catch((err) => {
      // Without a tap the system can refuse, and then the user has to press play again
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        this.wantsPlay = false
        this.update({ isPlaying: false })
      }
    })
  }

  // iOS only plays an element that was first started during a tap, and by the time the track has
  // been downloaded the tap is over
  private unlock() {
    const audio = this.getAudio()
    audio.src = SILENCE
    audio.play().catch(() => {})
  }

  // Call this during a tap, before `track` plays. Web Audio is only used once a part track needs
  // it, as it can be suspended by the system.
  private connectGraph(track: Track | undefined) {
    if (this.audio && !this.graph && isPartRecording(track)) {
      try {
        this.graph = createStereoGraph(this.audio)
        document.addEventListener("visibilitychange", this.resumeWhenVisible)
        this.applyMix()
      } catch (err) {
        console.error("Playing without Web Audio", err)
      }
    }
    this.graph?.resume()
  }

  // The system can refuse to resume Web Audio while the app is in the background
  private readonly resumeWhenVisible = () => {
    if (document.visibilityState === "visible" && this.state.isPlaying) this.graph?.resume()
  }

  private applyMix() {
    const { current, split, balance } = this.state
    const leftShare = split ? (1 - balance) / 2 : 0.5
    this.graph?.setPartMix(isPartRecording(this.findTrack(current)) ? leftShare : null)
  }

  private applySpeed() {
    if (!this.audio) return
    // Opening a file resets the rate to the default
    this.audio.defaultPlaybackRate = this.state.speed
    this.audio.playbackRate = this.state.speed
    this.audio.preservesPitch = true
  }
}
