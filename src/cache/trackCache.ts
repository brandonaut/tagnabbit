import { trackTagId } from "../tracks"
import { getFavorites } from "./favorites"
import { createFileCache } from "./fileCache"

/** Played tracks, kept apart from the sheet music so that listening never evicts any. */
export const trackCache = createFileCache({
  cacheName: "tagnabbit-tracks",
  lruKey: "tracks-lru",
  maxBytes: 50 * 1024 * 1024, // 50MB
  getIsFavorite: () => {
    const favorites = getFavorites()
    return (url) => (trackTagId(url) ?? "") in favorites
  },
})
