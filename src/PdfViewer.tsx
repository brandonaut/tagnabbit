import * as pdfjsLib from "pdfjs-dist"
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url"
import { useEffect, useRef } from "react"
import { canvasSizes } from "./sheetZoom"

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl

// Wait after zooming or scrolling before pages are redrawn
const REDRAW_DELAY_MS = 150

interface Props {
  url: string
  title?: string
  onReady?: () => void
}

interface PageView {
  page: pdfjsLib.PDFPageProxy
  holder: HTMLDivElement
  // Drawn once at fit-to-width, and always kept below the sharp drawing
  base: HTMLCanvasElement
  // Drawn for the current zoom, only while the page is in or near view
  sharp: HTMLCanvasElement | null
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  // A touch has to outlive the canvas it started on
  canvas.className = "absolute inset-0 w-full h-full pointer-events-none"
  return canvas
}

function drawPage(page: pdfjsLib.PDFPageProxy, canvas: HTMLCanvasElement) {
  const viewport = page.getViewport({
    scale: canvas.width / page.getViewport({ scale: 1 }).width,
  })
  // oxlint-disable-next-line typescript/no-non-null-assertion -- 2d context is always available on a newly created canvas
  return page.render({ canvasContext: canvas.getContext("2d")!, viewport })
}

function removeSharp(view: PageView) {
  if (!view.sharp) return
  view.sharp.remove()
  // Safari holds on to the memory of a removed canvas until it is resized
  view.sharp.width = 0
  view.sharp.height = 0
  view.sharp = null
}

export default function PdfViewer({ url, title, onReady }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let cancelled = false
    const views: PageView[] = []
    let redrawTimer: ReturnType<typeof setTimeout> | undefined
    let redrawTask: pdfjsLib.RenderTask | null = null
    // Tells a running redraw that a newer one has replaced it
    let redrawId = 0

    const loadingTask = pdfjsLib.getDocument(url)
    loadingTask.promise.then(async (pdf) => {
      if (cancelled) return

      container.innerHTML = ""
      const containerWidth = container.clientWidth || 800
      const dpr = window.devicePixelRatio || 1

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        if (cancelled) return

        const page = await pdf.getPage(pageNum)
        const { width, height } = page.getViewport({ scale: 1 })
        const scale = (containerWidth / width) * dpr
        const base = createCanvas(width * scale, height * scale)
        if (title && pageNum === 1) base.setAttribute("aria-label", title)
        await drawPage(page, base).promise
        if (cancelled) return

        const holder = document.createElement("div")
        holder.className = "relative w-full"
        // Keeps the page's height the same whatever size its canvases are rounded to
        holder.style.aspectRatio = `${width} / ${height}`
        holder.append(base)
        container.append(holder)
        views.push({ page, holder, base, sharp: null })
      }

      onReadyRef.current?.()
    })

    function cancelRedraw() {
      clearTimeout(redrawTimer)
      redrawId++
      redrawTask?.cancel()
      redrawTask = null
    }

    function scheduleRedraw() {
      cancelRedraw()
      redrawTimer = setTimeout(redraw, REDRAW_DELAY_MS)
    }

    // Draws the pages in or near view for the size they are shown at
    async function redraw() {
      const id = redrawId
      const margin = window.innerHeight / 2
      const near: PageView[] = []
      for (const view of views) {
        const rect = view.holder.getBoundingClientRect()
        const inArea = rect.bottom > -margin && rect.top < window.innerHeight + margin
        // The first drawing is good enough at about fit-to-width
        const enlarged = rect.width * window.devicePixelRatio > view.base.width * 1.05
        if (inArea && enlarged) near.push(view)
        else removeSharp(view)
      }

      const sizes = canvasSizes(
        near.map(({ holder }) => ({ width: holder.clientWidth, height: holder.clientHeight })),
        window.devicePixelRatio,
      )
      for (const [i, view] of near.entries()) {
        const { width, height } = sizes[i]
        if (view.sharp?.width === width) continue
        const canvas = createCanvas(width, height)
        try {
          redrawTask = drawPage(view.page, canvas)
          await redrawTask.promise
        } catch (err) {
          if (id !== redrawId) return
          // The page stays readable from its first drawing
          console.warn("Could not sharpen a sheet music page", err)
          continue
        }
        if (id !== redrawId) return
        view.holder.append(canvas)
        removeSharp(view)
        view.sharp = canvas
      }
    }

    // Leaves the main thread to the pinch
    function handleTouchStart(e: TouchEvent) {
      if (e.touches.length > 1) cancelRedraw()
    }

    const resizeObserver = new ResizeObserver(scheduleRedraw)
    resizeObserver.observe(container)
    // Scroll events don't bubble, but can be captured from whatever scrolls the sheet
    document.addEventListener("scroll", scheduleRedraw, { capture: true, passive: true })
    container.addEventListener("touchstart", handleTouchStart, { passive: true })
    container.addEventListener("touchend", scheduleRedraw)
    container.addEventListener("touchcancel", scheduleRedraw)

    return () => {
      cancelled = true
      cancelRedraw()
      resizeObserver.disconnect()
      document.removeEventListener("scroll", scheduleRedraw, { capture: true })
      container.removeEventListener("touchstart", handleTouchStart)
      container.removeEventListener("touchend", scheduleRedraw)
      container.removeEventListener("touchcancel", scheduleRedraw)
      views.forEach(removeSharp)
      container.innerHTML = ""
    }
  }, [url, title])

  return <div ref={containerRef} className="w-full" />
}
