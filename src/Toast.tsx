import { useEffect } from "react"

const DURATION_MS = 4000

interface Props {
  message: string
  // Changes with every new toast so an identical message restarts the timer
  toastKey: number
  onDismiss: () => void
}

export default function Toast({ message, toastKey, onDismiss }: Props) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: toastKey restarts the timer
  useEffect(() => {
    const timer = setTimeout(onDismiss, DURATION_MS)
    return () => clearTimeout(timer)
  }, [toastKey, onDismiss])

  return (
    <output className="fixed bottom-[calc(9rem+var(--message-space,0px))] portrait:bottom-[calc(9rem+var(--message-space,0px)+var(--panel-height,0px))] left-1/2 -translate-x-1/2 max-w-[min(90vw,24rem)] py-2 px-4 border border-[var(--border)] rounded shadow-[3px_4px_5px_0_rgba(0,0,0,0.4)] bg-[var(--bg-surface)] text-[var(--text)] text-sm z-[200]">
      {message}
    </output>
  )
}
