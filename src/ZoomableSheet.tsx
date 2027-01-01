import { type CSSProperties, type ReactNode, useEffect, useRef } from "react"
import { publishHeight } from "./publishHeight"
import {
  clampZoom,
  type Point,
  type SheetLayout,
  type SheetView,
  SPACE_BELOW_SHEET,
  sheetTop,
  zoomView,
} from "./sheetZoom"

// Safari's own event for a trackpad pinch, also sent for touch on iOS
interface GestureEvent extends UIEvent {
  scale: number
  clientX: number
  clientY: number
}

interface Pinch {
  ids: [number, number]
  distance: number
  from: Point
  layout: SheetLayout
  start: SheetView
  current: SheetView
}

interface Props {
  // Stays mounted while the sheet loads, so its open menu and focus are kept
  header: ReactNode
  // The sheet, or null to show `fallback` on a normal page instead
  sheet: ReactNode | null
  fallback: ReactNode
  // Whether the sheet is fully drawn
  ready: boolean
  zoomable: boolean
  onTap: () => void
}

/** Scroll area for the sheet music, where pinching zooms the sheet and nothing else. */
export default function ZoomableSheet({ header, sheet, fallback, ready, zoomable, onTap }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  // Whether the next click comes from lifting the fingers after a pinch
  const ignoreClickRef = useRef(false)

  // The page itself no longer scrolls, so keys like Page Down need the focus in here
  useEffect(() => {
    if (ready && document.activeElement === document.body) {
      scrollerRef.current?.focus({ preventScroll: true })
    }
  }, [ready])

  // The header lies over the scroll area and its height varies, for example with a wrapped title
  useEffect(() => {
    const headerEl = headerRef.current?.querySelector("header")
    if (!headerEl) return
    // On the root element, because the pitch pipe keeps clear of the header too
    return publishHeight(headerEl, "--header-height")
  }, [])

  useEffect(() => {
    const scroller = scrollerRef.current
    const content = contentRef.current
    const area = areaRef.current
    const sheetEl = sheetRef.current
    if (!zoomable || !scroller || !content || !area || !sheetEl) return

    let zoom = 1
    let pinch: Pinch | null = null
    let sheetTouches = 0
    let gestureZoom = 1
    let clickTimer: ReturnType<typeof setTimeout> | undefined

    function measure(): { layout: SheetLayout; view: SheetView } {
      // biome-ignore-start lint/style/noNonNullAssertion: checked above
      return {
        layout: {
          viewWidth: scroller!.clientWidth,
          viewHeight: scroller!.clientHeight,
          spaceAbove: headerRef.current?.querySelector("header")?.offsetHeight ?? 0,
          areaHeight: scroller!.offsetHeight,
          spaceBelow: Number.parseFloat(getComputedStyle(content!).paddingBottom),
          spaceRight: Number.parseFloat(getComputedStyle(area!).paddingRight),
          fitHeight: sheetEl!.offsetHeight / zoom,
        },
        view: { zoom, scrollLeft: scroller!.scrollLeft, scrollTop: scroller!.scrollTop },
      }
      // biome-ignore-end lint/style/noNonNullAssertion: checked above
    }

    // Gives the sheet its real size, so the browser can scroll all of it
    function commit(view: SheetView) {
      zoom = view.zoom
      if (sheetEl) sheetEl.style.transform = ""
      scroller?.style.setProperty("--sheet-zoom", String(zoom))
      scroller?.scrollTo(view.scrollLeft, view.scrollTop)
    }

    function toPoint(clientX: number, clientY: number): Point {
      const rect = scroller?.getBoundingClientRect()
      return { x: clientX - (rect?.left ?? 0), y: clientY - (rect?.top ?? 0) }
    }

    function zoomAt(nextZoom: number, clientX: number, clientY: number) {
      const { layout, view } = measure()
      commit(zoomView(layout, view, nextZoom, toPoint(clientX, clientY)))
    }

    // Leaves out other fingers, like one that holds the starting pitch
    function touchesOnSheet(e: TouchEvent): Touch[] {
      return Array.from(e.touches).filter((t) => area?.contains(t.target as Node))
    }

    function span(a: Touch, b: Touch) {
      return {
        distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
        middle: toPoint((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2),
      }
    }

    function startPinch(a: Touch, b: Touch) {
      const { distance, middle } = span(a, b)
      const { layout, view } = measure()
      pinch = {
        ids: [a.identifier, b.identifier],
        distance,
        from: middle,
        layout,
        start: view,
        current: view,
      }
      ignoreClickRef.current = true
      clearTimeout(clickTimer)
    }

    function handleTouchStart(e: TouchEvent) {
      const touches = touchesOnSheet(e)
      sheetTouches = touches.length
      if (sheetTouches === 1) ignoreClickRef.current = false
      if (sheetTouches < 2) return
      // Not cancelable when the browser is already scrolling, but the pinch still works then
      if (e.cancelable) e.preventDefault()
      if (!pinch) startPinch(touches[0], touches[1])
    }

    function handleTouchMove(e: TouchEvent) {
      const touches = touchesOnSheet(e)
      if (touches.length < 2) return
      if (e.cancelable) e.preventDefault()
      if (!pinch) {
        startPinch(touches[0], touches[1])
        return
      }
      const { ids, layout, start } = pinch
      const a = touches.find((t) => t.identifier === ids[0])
      const b = touches.find((t) => t.identifier === ids[1])
      if (!a || !b || !scroller || !sheetEl) return
      const { distance, middle } = span(a, b)
      const next = zoomView(
        layout,
        start,
        (start.zoom * distance) / pinch.distance,
        pinch.from,
        middle,
      )
      pinch.current = next
      // Shows what commit() will, without laying out the page on every move. Uses the live
      // scroll position, which the browser may still be changing.
      const x = scroller.scrollLeft - next.scrollLeft
      const y =
        scroller.scrollTop -
        next.scrollTop +
        sheetTop(layout, next.zoom) -
        sheetTop(layout, start.zoom)
      sheetEl.style.transform = `translate(${x}px, ${y}px) scale(${next.zoom / start.zoom})`
    }

    function handleTouchEnd(e: TouchEvent) {
      const touches = touchesOnSheet(e)
      sheetTouches = touches.length
      if (pinch && !pinch.ids.every((id) => touches.some((t) => t.identifier === id))) {
        commit(pinch.current)
        pinch = null
      }
      if (sheetTouches === 0 && ignoreClickRef.current) {
        clearTimeout(clickTimer)
        clickTimer = setTimeout(() => {
          ignoreClickRef.current = false
        }, 400)
      }
    }

    // Browsers report a trackpad pinch as a wheel event with Ctrl
    function handleWheel(e: WheelEvent) {
      if (!e.ctrlKey) return
      e.preventDefault()
      const delta = e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? e.deltaY : e.deltaY * 16
      // One notch of a mouse wheel is far more than one step of a trackpad pinch
      const step = Math.min(Math.max(delta, -25), 25)
      zoomAt(zoom * Math.exp(-step / 100), e.clientX, e.clientY)
    }

    function handleGestureStart(e: Event) {
      e.preventDefault()
      gestureZoom = zoom
    }

    function handleGestureChange(e: Event) {
      e.preventDefault()
      if (sheetTouches > 0) return
      const { scale, clientX, clientY } = e as GestureEvent
      zoomAt(clampZoom(gestureZoom * scale), clientX, clientY)
    }

    // Added here because React's touch and wheel listeners are passive and can't cancel
    const active = { passive: false }
    area.addEventListener("touchstart", handleTouchStart, active)
    area.addEventListener("touchmove", handleTouchMove, active)
    area.addEventListener("touchend", handleTouchEnd)
    area.addEventListener("touchcancel", handleTouchEnd)
    area.addEventListener("wheel", handleWheel, active)
    area.addEventListener("gesturestart", handleGestureStart)
    area.addEventListener("gesturechange", handleGestureChange)
    return () => {
      clearTimeout(clickTimer)
      area.removeEventListener("touchstart", handleTouchStart)
      area.removeEventListener("touchmove", handleTouchMove)
      area.removeEventListener("touchend", handleTouchEnd)
      area.removeEventListener("touchcancel", handleTouchEnd)
      area.removeEventListener("wheel", handleWheel)
      area.removeEventListener("gesturestart", handleGestureStart)
      area.removeEventListener("gesturechange", handleGestureChange)
      sheetEl.style.transform = ""
      scroller.style.removeProperty("--sheet-zoom")
    }
  }, [zoomable])

  const hasSheet = sheet !== null

  return (
    <div
      ref={scrollerRef}
      tabIndex={-1}
      className={hasSheet ? "h-dvh overflow-auto outline-none [touch-action:pan-x_pan-y]" : ""}
    >
      <div
        ref={contentRef}
        // Clears the two pills, the open tag player and the pitch pipe, of which only one is open at
        // a time. On narrow phones the pitch pipe is above the player's pill. On phones held sideways
        // it's almost as high as the screen, so there the sheet scrolls clear of it to the side.
        className={`pb-[max(var(--track-player-height,0px)+var(--space-below),var(--panel-height,0px)+1rem)]
          narrow:pb-[calc(max(var(--track-player-height,0px),var(--panel-height,0px))+var(--space-below))]
          low:pb-[calc(var(--track-player-height,0px)+var(--space-below))]
          ${hasSheet ? "w-[calc(var(--sheet-zoom,1)*100%)] low:w-[calc(var(--sheet-zoom,1)*100%+var(--panel-width,0px))]" : ""}`}
        style={
          {
            "--space-below": `calc(${SPACE_BELOW_SHEET}px + env(safe-area-inset-bottom))`,
          } as CSSProperties
        }
      >
        {/* As wide as the screen and pinned to its top. An open menu has to cover everything else
            on the page. */}
        <div
          ref={headerRef}
          className={
            hasSheet
              ? "sticky top-0 left-0 z-50 h-0 w-[calc(100%/var(--sheet-zoom,1))] low:w-[calc((100%-var(--panel-width,0px))/var(--sheet-zoom,1))] has-[[role=menu]]:z-[100]"
              : ""
          }
        >
          {header}
        </div>
        {hasSheet ? (
          // biome-ignore lint/a11y/useKeyWithClickEvents: tap-to-toggle UI overlay
          // biome-ignore lint/a11y/noStaticElementInteractions: tap-to-toggle UI overlay
          <div
            ref={areaRef}
            className="min-h-dvh low:pr-(--panel-width) flex flex-col items-center"
            onClick={() => {
              if (!ignoreClickRef.current) onTap()
            }}
          >
            {/* Center a short sheet, but never let it start behind the header */}
            <div className="flex-1 min-h-(--header-height)" />
            <div ref={sheetRef} className={`w-full origin-top-left ${ready ? "" : "opacity-0"}`}>
              {sheet}
            </div>
            <div className="flex-1" />
          </div>
        ) : (
          fallback
        )}
      </div>
    </div>
  )
}
