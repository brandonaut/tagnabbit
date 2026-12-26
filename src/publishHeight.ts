/**
 * Keeps a CSS variable on the root element at the height of `el`, plus any extra pixels, so the
 * rest of the page can make room for it. Returns a function that stops and removes the variable.
 */
export function publishHeight(el: HTMLElement, name: `--${string}`, extraPx = 0): () => void {
  const root = document.documentElement.style
  const observer = new ResizeObserver(() => {
    root.setProperty(name, `${el.offsetHeight + extraPx}px`)
  })
  observer.observe(el)
  return () => {
    observer.disconnect()
    root.removeProperty(name)
  }
}
