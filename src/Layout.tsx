import type { ComponentProps, ReactNode } from "react"
import TabBar from "./TabBar"

interface Props {
  children: ReactNode
  tabBar: ComponentProps<typeof TabBar>
}

export default function Layout({ children, tabBar }: Props) {
  return (
    <div
      // The tab bar, any message above it, and the pitch pipe's button or panel. On phones held
      // sideways the panel is almost as high as the screen, so scrolling can't clear it.
      className="pb-[calc(3.75rem+env(safe-area-inset-bottom)+var(--message-space,0px)+max(4.75rem,var(--panel-height,0px)))] low:pb-[calc(3.75rem+env(safe-area-inset-bottom)+var(--message-space,0px)+4.75rem)]"
    >
      {children}
      <TabBar {...tabBar} />
    </div>
  )
}
