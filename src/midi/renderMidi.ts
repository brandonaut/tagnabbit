import { type MidiNote, parseMidi } from "./parseMidi"

const MAX_SECONDS = 5 * 60
// Enough for the overtones used here, and half the work and memory of 44.1 kHz
const SAMPLE_RATE = 22_050
const ATTACK_S = 0.02
const RELEASE_S = 0.08
// Loudness of each harmonic, from the fundamental up
const PARTIALS = [1, 0.45, 0.25, 0.12, 0.06]
const PEAK = 0.8

/** A 16-bit mono WAV file, scaled so its loudest sample is at `PEAK`. */
export function encodeWav(samples: Float32Array, sampleRate: number): Blob {
  let loudest = 0
  for (const s of samples) loudest = Math.max(loudest, Math.abs(s))
  const scale = loudest > 0 ? (PEAK / loudest) * 0x7fff : 0

  const header = new DataView(new ArrayBuffer(44))
  const text = (at: number, s: string) => {
    for (let i = 0; i < s.length; i++) header.setUint8(at + i, s.charCodeAt(i))
  }
  const dataSize = samples.length * 2
  text(0, "RIFF")
  header.setUint32(4, 36 + dataSize, true)
  text(8, "WAVEfmt ")
  header.setUint32(16, 16, true)
  header.setUint16(20, 1, true) // PCM
  header.setUint16(22, 1, true) // channels
  header.setUint32(24, sampleRate, true)
  header.setUint32(28, sampleRate * 2, true)
  header.setUint16(32, 2, true)
  header.setUint16(34, 16, true)
  text(36, "data")
  header.setUint32(40, dataSize, true)

  const pcm = new DataView(new ArrayBuffer(dataSize))
  for (let i = 0; i < samples.length; i++) pcm.setInt16(i * 2, samples[i] * scale, true)
  return new Blob([header, pcm], { type: "audio/wav" })
}

function scheduleNote(ctx: OfflineAudioContext, wave: PeriodicWave, note: MidiNote) {
  const end = note.start + note.duration
  const attackEnd = note.start + Math.min(ATTACK_S, note.duration)
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.setPeriodicWave(wave)
  osc.frequency.value = 440 * 2 ** ((note.pitch - 69) / 12)
  // Quiet notes stay audible, since they are here to be learned from
  const volume = 0.4 + 0.6 * note.velocity
  gain.gain.setValueAtTime(0, note.start)
  gain.gain.linearRampToValueAtTime(volume, attackEnd)
  gain.gain.setValueAtTime(volume, end)
  gain.gain.linearRampToValueAtTime(0, end + RELEASE_S)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(note.start)
  osc.stop(end + RELEASE_S)
}

/** Turns a MIDI file into a WAV file. Throws if it can't be read or is too long. */
export async function renderMidi(file: Blob): Promise<Blob> {
  const notes = parseMidi(await file.arrayBuffer())
  const seconds = notes.reduce((end, n) => Math.max(end, n.start + n.duration), 0) + RELEASE_S
  if (seconds > MAX_SECONDS) throw new Error("MIDI file is too long")

  const ctx = new OfflineAudioContext(1, Math.ceil(seconds * SAMPLE_RATE), SAMPLE_RATE)
  const harmonics = new Float32Array([0, ...PARTIALS])
  const wave = ctx.createPeriodicWave(new Float32Array(harmonics.length), harmonics)
  for (const note of notes) scheduleNote(ctx, wave, note)
  const buffer = await ctx.startRendering()
  return encodeWav(buffer.getChannelData(0), SAMPLE_RATE)
}
