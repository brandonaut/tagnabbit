import type { ComponentProps, ReactNode } from "react"
import TabBar from "./TabBar"

interface Props {
  children: ReactNode
  tabBar: ComponentProps<typeof TabBar>
}

export default function Layout({ children, tabBar }: Props) {
  return (
    <div
      style={{
        paddingBottom:
          // The tab bar, any message above it, and the pitch pipe's button or panel
          "calc(3.75rem + env(safe-area-inset-bottom) + var(--message-space, 0px) + max(4.75rem, var(--panel-bottom, 0px)))",
      }}
    >
      {children}
      <TabBar {...tabBar} />
    </div>
  )
}
