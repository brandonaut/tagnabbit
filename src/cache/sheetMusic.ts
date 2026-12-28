import { getFavoriteSheetUrls } from "./favorites"
import { createFileCache, fetchFile } from "./fileCache"

const sheetCache = createFileCache({
  cacheName: "tagnabbit-sheet-music",
  lruKey: "sheet-music-lru",
  maxBytes: 50 * 1024 * 1024, // 50MB
  getIsFavorite: () => {
    const urls = getFavoriteSheetUrls()
    return (url) => urls.has(url)
  },
})

export interface SheetMusicData {
  objectUrl: string
  mimeType: string
}

export async function getSheetMusic(url: string): Promise<SheetMusicData> {
  let blob = await sheetCache.read(url)
  if (!blob) {
    blob = await fetchFile(url)
    await sheetCache.store(url, blob)
  }
  return { objectUrl: URL.createObjectURL(blob), mimeType: blob.type }
}
