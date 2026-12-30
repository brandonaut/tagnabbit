import "./polyfills"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
// Before App, so an early install event isn't missed
import { isStandalone } from "./install"
import "./index.css"
import App from "./App.tsx"
import { blockPageZoom } from "./blockPageZoom.ts"
import { startCounting } from "./usage.ts"

blockPageZoom()
startCounting(isStandalone)

// biome-ignore lint/style/noNonNullAssertion: root element is guaranteed by index.html
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
