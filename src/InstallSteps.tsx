import { Ellipsis, Share, SquarePlus, X } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { exportFavorites } from "./exportFavorites"
import Toast from "./Toast"

interface Props {
  hasFavorites: boolean
  onClose: () => void
}

// How to install on iPhone and iPad, where the app can't open an install prompt
export default function InstallSteps({ hasFavorites, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [toast, setToast] = useState<{ key: number; text: string } | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  // A modal dialog closes on Escape and keeps focus inside by itself
  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  function handleExport() {
    const text = exportFavorites()
    setToast((prev) => ({ key: (prev?.key ?? 0) + 1, text }))
  }

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- closes on a click outside, Escape is built in
    <dialog
      ref={dialogRef}
      className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto p-0 w-full max-w-[520px] rounded-t-[18px] bg-[var(--bg-surface)] text-[var(--text)] backdrop:bg-black/45"
      aria-labelledby="install-steps-title"
      onClose={onClose}
      // The content fills the dialog, so only the backdrop targets the dialog itself
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div className="pt-[18px] px-[26px] pb-[calc(24px+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between">
          <h2 id="install-steps-title" className="m-0 text-xl font-bold">
            Add to your home screen
          </h2>
          <button
            type="button"
            className="shrink-0 size-11 p-0 -mr-2 flex items-center justify-center [&:not(:focus-visible)]:outline-none"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <ol className="list-none p-0 my-3 flex flex-col gap-3 [&>li]:flex [&>li]:items-center [&>li]:gap-3 [&_svg]:shrink-0 [&_svg]:text-[var(--accent)]">
          <li>
            <Ellipsis size={24} aria-hidden="true" />
            <span>
              Tap <b>the three dots</b> by the address bar, if you see them
            </span>
          </li>
          <li>
            <Share size={24} aria-hidden="true" />
            <span>
              Tap <b>Share</b>
            </span>
          </li>
          <li>
            <SquarePlus size={24} aria-hidden="true" />
            <span>
              Scroll down and tap <b>Add to Home Screen</b>
            </span>
          </li>
        </ol>
        {hasFavorites && (
          <div className="pt-3 border-t border-[var(--border)] text-sm text-[var(--text-muted)]">
            <p className="m-0">
              Your favorites won't move over by themselves. Export them first, then import them in
              the installed app.
            </p>
            <button
              type="button"
              className="mt-2.5 min-h-11 px-4 py-0 text-base bg-[var(--accent)] text-[var(--on-accent)]"
              onClick={handleExport}
            >
              Export favorites
            </button>
          </div>
        )}
      </div>
      {/* Inside the dialog, which covers everything outside it */}
      {toast && <Toast message={toast.text} toastKey={toast.key} onDismiss={dismissToast} />}
    </dialog>
  )
}
