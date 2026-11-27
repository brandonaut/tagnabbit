import { defineConfig, minimal2023Preset as preset } from "@vite-pwa/assets-generator/config"

// Platforms crop these icons to their own shape, so fill them edge to edge with the logo's navy.
const fullBleed = {
  padding: 0,
  resizeOptions: { fit: "contain", background: "#14284b" },
} as const

export default defineConfig({
  headLinkOptions: {
    preset: "2023",
  },
  preset: {
    ...preset,
    maskable: { ...preset.maskable, ...fullBleed },
    apple: { ...preset.apple, ...fullBleed },
  },
  images: ["public/favicon.svg"],
})
