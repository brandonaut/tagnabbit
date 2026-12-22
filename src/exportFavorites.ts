import { getFavorites } from "./cache/favorites"
import { buildExport, exportFilename, exportMessage } from "./cache/favoritesTransfer"

// Saves the favorites to a file and returns the confirmation to show
export function exportFavorites(): string {
  const data = buildExport(getFavorites())
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = exportFilename()
  // Attached while clicked (Firefox needs it), and revoked later so the browser can start the download
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return exportMessage(data.favorites.length)
}
