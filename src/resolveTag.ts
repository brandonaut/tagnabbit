import { fetchTagById, type Tag } from "./api/tags"
import { getAdhocTag, getCachedTagById, storeAdhocTag } from "./cache/tagDatabase"
import { isFromOlderVersion } from "./tagDetails"

// Resolves a tag by id for direct/deep-link navigation: full-catalog cache,
// then previously fetched ad-hoc tags, then a live fetch (cached for next time).
// Ad-hoc tags saved by an older version are fetched again, and used as they are if that fails.
export async function resolveTag(id: string): Promise<Tag | null> {
  const cached = await getCachedTagById(id)
  if (cached) return cached

  const adhoc = await getAdhocTag(id)
  if (adhoc && !isFromOlderVersion(adhoc)) return adhoc

  try {
    const fetched = await fetchTagById(id)
    if (fetched) await storeAdhocTag(fetched).catch(() => {})
    return fetched ?? adhoc
  } catch {
    return adhoc
  }
}
