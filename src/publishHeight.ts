/**
 * Keeps a CSS variable on the root element at the height of `el`, plus any extra pixels, so the
 * rest of the page can make room for it. Returns a function that stops and removes the variable.
 */
export function publishHeight(el: HTMLElement, name: `--${string}`, extraPx = 0): () => void {
  return publish(el, name, () => el.offsetHeight + extraPx)
}

/** Like `publishHeight`, for the width. */
export function publishWidth(el: HTMLElement, name: `--${string}`): () => void {
  return publish(el, name, () => el.offsetWidth)
}

function publish(el: HTMLElement, name: string, getPixels: () => number): () => void {
  const root = document.documentElement.style
  const update = () => root.setProperty(name, `${getPixels()}px`)
  // The observer first reports after the next layout, which is too late for what is measured now
  update()
  const observer = new ResizeObserver(update)
  observer.observe(el)
  return () => {
    observer.disconnect()
    root.removeProperty(name)
  }
}
