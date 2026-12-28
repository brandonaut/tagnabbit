export interface MidiNote {
  // MIDI note number, where 69 is A4
  pitch: number
  // In seconds
  start: number
  duration: number
  // 0 to 1
  velocity: number
}

const PERCUSSION_CHANNEL = 9
const DEFAULT_TEMPO = 500_000 // microseconds per quarter note

interface RawNote {
  pitch: number
  velocity: number
  startTick: number
  endTick: number
}

interface TempoChange {
  tick: number
  tempo: number
}

class Reader {
  private pos: number
  private readonly data: DataView
  private readonly end: number

  constructor(data: DataView, start: number, end: number) {
    this.data = data
    this.pos = start
    this.end = end
  }

  get done(): boolean {
    return this.pos >= this.end
  }

  private advance(count: number): number {
    const at = this.pos
    if (at + count > this.end) throw new Error("MIDI file is truncated")
    this.pos += count
    return at
  }

  skip(count: number) {
    this.advance(count)
  }

  peek(): number {
    if (this.done) throw new Error("MIDI file is truncated")
    return this.data.getUint8(this.pos)
  }

  uint8(): number {
    return this.data.getUint8(this.advance(1))
  }

  uint16(): number {
    return this.data.getUint16(this.advance(2))
  }

  uint32(): number {
    return this.data.getUint32(this.advance(4))
  }

  text(length: number): string {
    return String.fromCharCode(...Array.from({ length }, () => this.uint8()))
  }

  // Seven bits per byte, with the top bit set on all but the last
  varLength(): number {
    let value = 0
    for (let i = 0; i < 4; i++) {
      const byte = this.uint8()
      value = value * 128 + (byte & 0x7f)
      if (byte < 0x80) return value
    }
    throw new Error("Invalid number in MIDI file")
  }

  // A reader for the next `length` bytes, which this one skips
  section(length: number): Reader {
    const start = this.advance(length)
    return new Reader(this.data, start, start + length)
  }
}

function parseTrack(track: Reader, notes: RawNote[], tempos: TempoChange[]) {
  let tick = 0
  let status = 0
  // Sounding notes by channel and pitch, oldest first, as the same note can overlap itself
  const sounding = new Map<number, RawNote[]>()

  while (!track.done) {
    tick += track.varLength()
    // Without a new status byte the last one still applies
    if (track.peek() >= 0x80) status = track.uint8()
    if (status < 0x80) throw new Error("Invalid event in MIDI file")

    if (status === 0xff) {
      const type = track.uint8()
      const data = track.section(track.varLength())
      if (type === 0x2f) break
      if (type === 0x51) tempos.push({ tick, tempo: data.uint8() * 65536 + data.uint16() })
      status = 0
      continue
    }
    if (status >= 0xf0) {
      if (status !== 0xf0 && status !== 0xf7) throw new Error("Invalid event in MIDI file")
      track.skip(track.varLength())
      status = 0
      continue
    }

    const kind = status >> 4
    const channel = status & 0x0f
    const first = track.uint8()
    // Program changes and channel pressure have one data byte, the rest two
    const second = kind === 0xc || kind === 0xd ? 0 : track.uint8()
    if ((kind !== 0x8 && kind !== 0x9) || channel === PERCUSSION_CHANNEL) continue

    const key = channel * 128 + first
    if (kind === 0x9 && second > 0) {
      const note = { pitch: first, velocity: second / 127, startTick: tick, endTick: -1 }
      notes.push(note)
      sounding.set(key, [...(sounding.get(key) ?? []), note])
    } else {
      const note = sounding.get(key)?.shift()
      if (note) note.endTick = tick
    }
  }

  for (const left of sounding.values()) for (const note of left) note.endTick = tick
}

/** Converts ticks to seconds, given the tempo changes of the whole file. */
function createClock(tempos: TempoChange[], ticksPerQuarter: number): (tick: number) => number {
  // Latest first
  const points = [{ tick: 0, seconds: 0, perTick: DEFAULT_TEMPO / 1e6 / ticksPerQuarter }]
  for (const { tick, tempo } of [...tempos].sort((a, b) => a.tick - b.tick)) {
    const last = points[0]
    const seconds = last.seconds + (tick - last.tick) * last.perTick
    points.unshift({ tick, seconds, perTick: tempo / 1e6 / ticksPerQuarter })
  }
  return (tick) => {
    const point = points.find((p) => p.tick <= tick) ?? points[points.length - 1]
    return point.seconds + (tick - point.tick) * point.perTick
  }
}

/**
 * Reads the notes of a MIDI file of format 0 or 1, without percussion. Throws on damaged files, on
 * other kinds, and when there are no notes.
 */
export function parseMidi(file: ArrayBuffer): MidiNote[] {
  const reader = new Reader(new DataView(file), 0, file.byteLength)
  if (reader.text(4) !== "MThd") throw new Error("Not a MIDI file")
  const header = reader.section(reader.uint32())
  const format = header.uint16()
  const trackCount = header.uint16()
  const division = header.uint16()
  if (format > 1) throw new Error("Unsupported MIDI format")
  if (division === 0 || division >= 0x8000) throw new Error("Unsupported MIDI timing")

  const raw: RawNote[] = []
  const tempos: TempoChange[] = []
  for (let found = 0; found < trackCount; ) {
    const type = reader.text(4)
    const section = reader.section(reader.uint32())
    if (type !== "MTrk") continue
    parseTrack(section, raw, tempos)
    found++
  }

  const toSeconds = createClock(tempos, division)
  const notes = raw
    .filter((n) => n.endTick > n.startTick)
    .map(({ pitch, velocity, startTick, endTick }) => {
      const start = toSeconds(startTick)
      return { pitch, velocity, start, duration: toSeconds(endTick) - start }
    })
    .sort((a, b) => a.start - b.start)
  if (notes.length === 0) throw new Error("MIDI file has no notes")
  return notes
}
