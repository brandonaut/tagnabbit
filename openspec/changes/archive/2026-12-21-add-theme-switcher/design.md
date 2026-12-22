# Design

## Context

See `proposal.md` for the motivation. Three things in the code read the device setting today:

- `src/index.css` defines the dark tokens on `:root` and overrides them in one `prefers-color-scheme: light` block.
- `color-scheme: light dark` on `:root` lets the browser pick the look of form controls and scrollbars.
- Tailwind's default `dark:` variant, used once, for the GitHub icon in `MenuDrawer.tsx`.

Everything else uses the tokens. The player's waveform is drawn on a canvas, but it already compares its colors each frame and redraws when they change.

The app's script is a module, so it runs after the page is parsed. The page background can be painted before then.

## Goals / Non-Goals

**Goals:**

- One place decides whether the app is light or dark, and all styling reads that result.
- Each palette stays defined once.

**Non-Goals:**

- Updating other open tabs or windows when the choice changes. They pick it up on reload.
- Changing `theme-color`, which `app/icon` fixes at navy for both themes.

## Decisions

### Put the resolved theme on `<html>` as `data-theme`

`data-theme` is always `light` or `dark`, never `system`. JavaScript works out System from `matchMedia`. In the CSS, the media query becomes `:root[data-theme="light"]`, and `color-scheme` is set to the single matching value in each block.

Alternatives:

- *Leave the attribute off for System and keep the media query.* The light tokens would then be needed twice, once in the media query and once for the attribute.
- *CSS `light-dark()`.* It only accepts colors, but the `--note-l-*` and `--note-c-*` tokens are numbers. It also needs newer browsers.

Dark stays the fallback on `:root` if the attribute is ever missing.

### Point Tailwind's `dark:` variant at the attribute

`@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));` in `index.css` fixes the GitHub icon and any later use of `dark:`.

### Set the attribute in an inline script in `index.html`

A short classic script in `<head>` reads the saved choice and sets `data-theme` before anything is painted. Vite keeps it inline, and it is precached with the page, so it works offline. The site sets no content security policy that would block it.

The script repeats the storage key and the resolving rule from `src/theme.ts`, because it can't import a module without waiting for it. A comment in each file points to the other, and a test runs the inline script against the same cases as `theme.ts` so the two can't drift apart.

### Keep the logic in `src/theme.ts`

It reads and saves the choice under the `localStorage` key `theme`, following `src/cache/tunerMic.ts`: failures are swallowed and unknown values mean System. It also resolves and applies the theme.

`MenuDrawer` is always mounted, so it holds the choice in state. One effect applies the choice and, while it is System, listens for device changes. Holding it in state is what makes a choice work when storage is blocked. No other component needs to know the theme, so there is no context or prop to pass around.

### Reuse the All / Favorites button style

The choices are a labeled `fieldset` of three buttons with `aria-pressed`, like the view switch on the Tags screen. The icon is Lucide's `SunMoon`. The buttons are at least 44px tall for touch, and their horizontal padding is reduced so all three fit when the drawer is at its narrowest.

## Risks / Trade-offs

- [The inline script and `theme.ts` disagree] → The shared test cases described above.
- [`aria-pressed` buttons are announced as toggles rather than one choice of three] → Consistent with the Tags screen. Both could move to radio buttons together later.
- [The status bar stays navy above a light page] → This is already the case on light devices today.
