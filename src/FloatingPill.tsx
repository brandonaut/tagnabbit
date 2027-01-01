import type { ComponentProps } from "react"

interface Props extends ComponentProps<"div"> {
  // Lets the sheet music show through, except while the pill is used
  faded: boolean
  // While what the pill opens is open. It keeps its place, as that closes back into it.
  hidden: boolean
}

/** Floating button, or two in one, that opens something in its corner of the screen. */
export default function FloatingPill({ faded, hidden, className, ...props }: Props) {
  return (
    <div
      className={`fixed z-[38] h-13 flex rounded-full bg-[color-mix(in_srgb,var(--accent)_16%,var(--bg-surface))] text-[var(--accent)] shadow-[0_3px_12px_rgba(0,0,0,0.35)] transition-opacity duration-300 has-[:active]:opacity-100 has-[:focus-visible]:opacity-100 has-[[data-playing]]:opacity-100 ${
        faded ? "opacity-35" : ""
      } ${hidden ? "invisible" : ""} ${className ?? ""}`}
      {...props}
    />
  )
}
