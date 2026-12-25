import "./polyfills"
// Before App, so an early install event isn't missed
import "./install"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"
import { blockPageZoom } from "./blockPageZoom.ts"

blockPageZoom()

// biome-ignore lint/style/noNonNullAssertion: root element is guaranteed by index.html
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
