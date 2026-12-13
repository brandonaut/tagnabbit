import type { ReactNode } from "react"

interface Props {
  // The tag's id, possibly with search matches highlighted
  children: ReactNode
  className?: string
}

export default function TagNumber({ children, className = "" }: Props) {
  return (
    <span
      // Matches use the text color: accent on the highlight is hard to read in dark mode
      className={`inline-block whitespace-nowrap rounded-md px-[0.45em] py-[0.12em] font-bold leading-[1.2] tracking-normal tabular-nums text-[var(--accent)] bg-[var(--accent)]/16 [&_mark]:text-[var(--text)] ${className}`}
    >
      #{children}
    </span>
  )
}
