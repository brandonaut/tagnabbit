import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { VitePWA } from "vite-plugin-pwa"
import { defineConfig, lazyPlugins } from "vite-plus"

const certFile = resolve(__dirname, ".certs/cert.pem")
const keyFile = resolve(__dirname, ".certs/key.pem")
const mkcertHttps =
  existsSync(certFile) && existsSync(keyFile)
    ? { cert: readFileSync(certFile), key: readFileSync(keyFile) }
    : undefined

// https://vitejs.dev/config/
export default defineConfig(() => ({
  base: "/tagnabbit/",
  server: {
    https: mkcertHttps,
    // proxy: {
    //   '/bst-proxy': {
    //     target: 'https://www.barbershoptags.com',
    //     changeOrigin: true,
    //     rewrite: (path) => path.replace(/^\/bst-proxy/, ''),
    //   },
    // },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  fmt: {
    printWidth: 100,
    semi: false,
    // Imports are only sorted between blank lines, so a blank line keeps an order that matters
    sortImports: { newlinesBetween: false, partitionByNewline: true },
    sortPackageJson: false,
    ignorePatterns: ["**/*.md", "public/**", "openspec/**", ".agents/**", ".claude/**"],
  },
  lint: {
    plugins: ["eslint", "typescript", "unicorn", "oxc", "react", "jsx-a11y"],
    categories: { correctness: "error" },
    options: { reportUnusedDisableDirectives: "error" },
    rules: {
      eqeqeq: "error",
      "no-fallthrough": "error",
      "no-unused-vars": "error",
      "no-var": "error",
      "prefer-const": "error",
      "jsx-a11y/no-noninteractive-tabindex": "error",
      "jsx-a11y/no-static-element-interactions": "error",
      "react/button-has-type": "error",
      "react/exhaustive-deps": "warn",
      "react/no-array-index-key": "error",
      "react/rules-of-hooks": "error",
      "typescript/consistent-type-imports": "error",
      "typescript/no-explicit-any": "error",
      "typescript/no-non-null-assertion": "error",
      "unicorn/prefer-node-protocol": "error",
      // React Compiler rules, which the app doesn't follow
      "react/refs": "off",
      "react/set-state-in-effect": "off",
      // These reject the custom dialogs, tab lists and clickable list items
      "jsx-a11y/interactive-supports-focus": "off",
      "jsx-a11y/no-noninteractive-element-interactions": "off",
      "jsx-a11y/prefer-tag-over-role": "off",
    },
  },
  plugins: lazyPlugins(() => [
    tailwindcss(),
    react(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,

      pwaAssets: {
        disabled: false,
        config: true,
      },

      manifest: {
        name: "tagnabbit",
        short_name: "tagnabbit",
        description: "Search Barbershop Tags Fast",
        theme_color: "#0d1a33",
        background_color: "#14284b",
        display: "standalone",
        screenshots: [
          {
            src: "screenshots/narrow.png",
            sizes: "780x1688",
            type: "image/png",
            form_factor: "narrow",
            label: "Search barbershop tags",
          },
          {
            src: "screenshots/wide.png",
            sizes: "2560x1600",
            type: "image/png",
            form_factor: "wide",
            label: "Search barbershop tags",
          },
        ],
      },

      workbox: {
        // mjs is the PDF worker, without which no PDF opens offline
        globPatterns: ["**/*.{js,mjs,css,html,svg,png,ico}", "tags-snapshot.json"],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
      },

      devOptions: {
        enabled: false,
        navigateFallback: "index.html",
        suppressWarnings: true,
        type: "module",
      },
    }),
  ]),
}))
