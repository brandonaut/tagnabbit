// A track's file name without its extension. The extension must contain a
// letter, so names like "Take 1.25" stay whole.
export function trackName(fileName: string): string {
  return fileName.replace(/(.)\.(?=\d*[a-z])[a-z0-9]{2,5}$/i, "$1")
}
