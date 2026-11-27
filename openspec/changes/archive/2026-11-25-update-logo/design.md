# Design

## Context

`public/favicon.svg` is the single source for icons: `pwa-assets.config.ts` feeds it to `@vite-pwa/assets-generator` with `minimal2023Preset`, and `vite-plugin-pwa` injects the icon links, manifest icons and `theme-color` meta tag. `index.html` declares none of these itself.

The preset's maskable and Apple icons default to 30% padding on a white background, which would put a thick white border around the new navy logo.

## Goals / Non-Goals

**Goals:**
- Keep one SVG source for every icon.

**Non-Goals:**
- Different artwork per icon size or per color scheme.

## Decisions

### Use the supplied SVG as the new `public/favicon.svg`

Same path and file name, so no references change. Content, as supplied:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="140" height="140">
  <defs>
    <pattern id="stripes" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
      <rect width="40" height="10" fill="#d6342c"/>
      <rect y="10" width="40" height="10" fill="#ffffff"/>
      <rect y="20" width="40" height="10" fill="#3b78d8"/>
      <rect y="30" width="40" height="10" fill="#ffffff"/>
    </pattern>
  </defs>
  <rect width="140" height="140" rx="32" fill="#14284b"/>
  <g transform="translate(22 22)">
    <rect x="40" y="14" width="16" height="48" fill="url(#stripes)"/>
    <rect x="35" y="5" width="26" height="10" rx="3" fill="#c9a15a"/>
    <rect x="35" y="61" width="26" height="10" rx="3" fill="#c9a15a"/>
    <rect x="43" y="18" width="3" height="38" rx="1.5" fill="#fff" opacity="0.35"/>
    <circle cx="48" cy="85" r="9" fill="#c9a15a"/>
    <circle cx="45" cy="82" r="2.2" fill="#fff" opacity="0.45"/>
  </g>
</svg>
```

A test render with the generator's image library (`sharp`) drew the stripe pattern correctly.

### Override padding and background in the preset

Spread `minimal2023Preset` and override `maskable` and `apple` with `padding: 0` and `resizeOptions: { fit: "contain", background: "#14284b" }`. `resizeOptions` replaces the default object rather than merging with it, so `fit` must be repeated. The `transparent` entry stays as is.

With no padding, navy fills the SVG's rounded corners and the platform applies its own shape. The artwork reaches about 33% of the width from the center, inside the 40% maskable safe zone.

Alternative: a second, square-cornered SVG for these icons. Rejected: two files to keep in step for the same visual result.

### `theme_color` is the app background, not the logo navy

`#10141e` is `--bg` in dark mode (`src/index.css`), so window chrome blends with the UI. `background_color` uses the logo navy so the launch screen matches the icon.

## Risks / Trade-offs

- [A single theme color does not match light mode, where the UI is pale] -> Accepted. Per-scheme `theme-color` meta tags can be added later.
- [The narrow artwork loses its highlights and fine detail at tab size] -> Accepted; it still reads as a pole. A tighter-cropped favicon is a possible follow-up.
- [Installed apps may keep the old icon for a while, notably on iOS] -> Removing and re-adding the app refreshes it.
