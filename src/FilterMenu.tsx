import { SlidersHorizontal } from "lucide-react"
import { type KeyboardEvent, type RefObject, useEffect, useRef, useState } from "react"
import { getActiveFilters, NO_FILTERS } from "./activeFilters"
import type { TagFilters } from "./searchTags"

const FIELD = "flex flex-col gap-1 min-w-0 text-[13px] text-[var(--text-muted)]"
const SELECT =
  "w-full h-11 px-2 font-sans text-sm border border-[var(--border)] rounded-md bg-[var(--bg-surface)] text-[var(--text)] cursor-pointer"

interface Props {
  filters: TagFilters
  typeOptions: string[]
  partsOptions: string[]
  onChange: (change: Partial<TagFilters>) => void
  disabled: boolean
  // Also gets the focus when a filter is removed elsewhere on the screen
  buttonRef: RefObject<HTMLButtonElement | null>
}

/** Button that opens a card with the filters. Its parent must be positioned, as the card hangs below it. */
export default function FilterMenu({
  filters,
  typeOptions,
  partsOptions,
  onChange,
  disabled,
  buttonRef,
}: Props) {
  const [open, setOpen] = useState(false)
  const cardRef = useRef<HTMLDialogElement>(null)
  const count = getActiveFilters(filters).length

  useEffect(() => {
    if (open) cardRef.current?.focus({ preventScroll: true })
  }, [open])

  function close() {
    setOpen(false)
    buttonRef.current?.focus({ preventScroll: true })
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") close()
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="relative shrink-0 w-11 p-0 flex items-center justify-center rounded-md border-[var(--border)] bg-[var(--bg-surface)] disabled:opacity-50 disabled:cursor-default [&:not(:focus-visible)]:outline-none"
        onClick={() => (open ? close() : setOpen(true))}
        disabled={disabled}
        aria-label={count > 0 ? `Filters, ${count} active` : "Filters"}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <SlidersHorizontal size={18} />
        {count > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-xs font-bold leading-[18px] text-center">
            {count}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: backdrop overlay, the card handles Escape */}
          {/* biome-ignore lint/a11y/noStaticElementInteractions: backdrop overlay */}
          <div className="fixed inset-0 z-[100]" onClick={close} />
          {/* A dialog element, as the pitch pipe looks for one before it closes on Escape */}
          <dialog
            ref={cardRef}
            open
            tabIndex={-1}
            aria-label="Filters"
            className="absolute left-auto right-0 top-[calc(100%+6px)] z-[101] m-0 w-[300px] low:w-[440px] max-w-full p-3.5 flex flex-col gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text)] shadow-[0_8px_32px_rgba(0,0,0,0.35)] outline-none"
            onKeyDown={handleKeyDown}
            // Tabbing out closes the card and leaves the focus where it went
            onBlur={(e) => {
              if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
            }}
          >
            <div className="grid gap-3 low:grid-cols-2">
              <label className={FIELD}>
                Type
                <select
                  className={SELECT}
                  value={filters.type}
                  onChange={(e) => onChange({ type: e.target.value })}
                >
                  <option value="">All types</option>
                  {typeOptions.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <label className={FIELD}>
                Parts
                <select
                  className={SELECT}
                  value={filters.parts}
                  onChange={(e) => onChange({ parts: e.target.value })}
                >
                  <option value="">All parts</option>
                  {partsOptions.map((p) => (
                    <option key={p} value={p}>
                      {p} parts
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 min-h-11 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  className="size-4 m-0 accent-[var(--accent)]"
                  checked={filters.learningTracks}
                  onChange={(e) => onChange({ learningTracks: e.target.checked })}
                />
                Learning tracks
              </label>
              <button
                type="button"
                className="min-h-11 px-2 py-0 text-sm text-[var(--accent)] disabled:opacity-50 disabled:cursor-default"
                disabled={count === 0}
                onClick={() => {
                  onChange(NO_FILTERS)
                  // The button is now disabled and would lose the focus
                  cardRef.current?.focus({ preventScroll: true })
                }}
              >
                Clear filters
              </button>
            </div>
          </dialog>
        </>
      )}
    </>
  )
}
