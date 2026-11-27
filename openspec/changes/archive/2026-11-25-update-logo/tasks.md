# Tasks

## 1. Logo and icons

- [x] 1.1 Replace `public/favicon.svg` with the SVG in design.md and verify the file matches it and contains nothing from the old logo
- [x] 1.2 In `pwa-assets.config.ts`, override the preset's `maskable` and `apple` entries as described in design.md, then run `bun run build` and verify `maskable-icon-512x512.png` and `apple-touch-icon-180x180.png` in `dist/` are navy to every edge with the whole pole and dot visible

## 2. Launch and theme colors

- [x] 2.1 In `vite.config.ts`, set the manifest `background_color` to `#14284b` and `theme_color` to `#10141e`, then run `bun run build` and verify `dist/manifest.webmanifest` has both values and `dist/index.html` has a `theme-color` meta tag of `#10141e`

## 3. Integration check

- [x] 3.1 Run `bun run lint` and `bun run build`, and verify both succeed, `dist/index.html` links the favicon and Apple touch icon, and the manifest lists the generated icons
- [x] 3.2 Run `bun run preview` and verify the browser tab shows the barber pole logo
