/**
 * Stops pinches from zooming the page where CSS can't. The sheet music has its own zoom, see
 * ZoomableSheet. Ctrl with the mouse wheel and the browser's zoom shortcuts keep working.
 */
export function blockPageZoom() {
  // Safari, for touch and trackpads
  document.addEventListener("gesturestart", (e) => e.preventDefault())

  // Other browsers report a trackpad pinch as a wheel event with Ctrl, though no key is down
  let ctrlDown = false
  const trackCtrl = (e: KeyboardEvent) => {
    ctrlDown = e.ctrlKey
  }
  window.addEventListener("keydown", trackCtrl, true)
  window.addEventListener("keyup", trackCtrl, true)
  window.addEventListener("blur", () => {
    ctrlDown = false
  })
  document.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey && !ctrlDown) e.preventDefault()
    },
    { passive: false },
  )
}
