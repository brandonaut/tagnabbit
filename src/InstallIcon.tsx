interface Props {
  size: number
  className?: string
}

// Lucide has no phone with a down arrow; drawn to match its icons
export default function InstallIcon({ size, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M12 7v7M9 11l3 3 3-3M11 18h2" />
    </svg>
  )
}
