// Lies between tracks that are split but leak a little (up to 0.47 in a survey of 22 tags) and
// those with all parts in both channels (from 0.54)
const MAX_SIMILARITY = 0.5
// Plenty for comparing voices, and quick to decode
const SAMPLE_RATE = 8000

/**
 * Whether two channels are clearly different, by their correlation. Channels that can't be
 * compared, such as silent ones, don't count as different.
 */
export function isSplit(left: Float32Array, right: Float32Array): boolean {
  const length = Math.min(left.length, right.length)
  let sumL = 0
  let sumR = 0
  let sumLL = 0
  let sumRR = 0
  let sumLR = 0
  for (let i = 0; i < length; i++) {
    const l = left[i]
    const r = right[i]
    sumL += l
    sumR += r
    sumLL += l * l
    sumRR += r * r
    sumLR += l * r
  }
  const varianceL = length * sumLL - sumL * sumL
  const varianceR = length * sumRR - sumR * sumR
  if (!(varianceL > 0 && varianceR > 0)) return false
  const similarity = (length * sumLR - sumL * sumR) / Math.sqrt(varianceL * varianceR)
  return similarity < MAX_SIMILARITY
}

/** Whether an audio file has different parts on the left and right. False if it can't be decoded. */
export async function isSplitFile(file: Blob): Promise<boolean> {
  try {
    const ctx = new OfflineAudioContext(2, 1, SAMPLE_RATE)
    const buffer = await ctx.decodeAudioData(await file.arrayBuffer())
    if (buffer.numberOfChannels !== 2) return false
    return isSplit(buffer.getChannelData(0), buffer.getChannelData(1))
  } catch {
    return false
  }
}
