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
          "calc(3.75rem + env(safe-area-inset-bottom) + var(--install-banner-space, 0px))",
      }}
    >
      {children}
      <TabBar {...tabBar} />
    </div>
  )
}
