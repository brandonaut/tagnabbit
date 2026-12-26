import { Menu, Music, Search } from "lucide-react"
import { useLocation } from "wouter"

const TABS = [
  { path: "/tags", label: "Tags", Icon: Search },
  { path: "/player", label: "Player", Icon: Music },
] as const

interface Props {
  menuOpen: boolean
  // Receives the Menu button so focus can return to it when the menu closes
  onOpenMenu: (button: HTMLElement) => void
}

export default function TabBar({ menuOpen, onOpenMenu }: Props) {
  const [location, navigate] = useLocation()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex bg-[var(--bg-surface)] border-t border-[var(--border)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {TABS.map(({ path, label, Icon }) => {
        const active = location === path
        return (
          <button
            key={path}
            type="button"
            className="flex-1 flex flex-col items-center gap-0.5 py-2 bg-transparent border-transparent rounded-none"
            style={{ color: active ? "var(--accent)" : "var(--text-muted)" }}
            // Re-navigating to the current screen would strip its search from the URL
            onClick={() => !active && navigate(path)}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={20} strokeWidth={active ? 2.75 : 2} />
            <span className={`text-[0.65rem] ${active ? "font-bold" : "font-medium"}`}>
              {label}
            </span>
          </button>
        )
      })}
      <button
        type="button"
        className="flex-1 flex flex-col items-center gap-0.5 py-2 bg-transparent border-transparent rounded-none"
        style={{ color: "var(--text-muted)" }}
        onClick={(e) => onOpenMenu(e.currentTarget)}
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
      >
        <Menu size={20} />
        <span className="text-[0.65rem] font-medium">Menu</span>
      </button>
    </nav>
  )
}
