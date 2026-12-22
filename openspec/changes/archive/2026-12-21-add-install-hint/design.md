# Design

## Context

See `proposal.md` for the motivation. The look was chosen with an interactive mockup: https://claude.ai/artifact/TwKW5ra2sY5TEFyeHsgz1X (private to its owner). The values needed to build it are repeated below.

What shapes the approach:

- Chromium browsers fire `beforeinstallprompt` once the app can be installed. The event can only be used once and may fire before React renders. Browsers on iPhone and iPad have no such event.
- `PWABadge` already shows its messages where the banner goes, and "App ready to work offline" appears on the first visit, just when the banner does.
- The dev server has no manifest or service worker, so the real event never fires there.

## Goals / Non-Goals

**Goals:**

- One place knows whether and how the app can be installed. The banner and the menu row both read it.
- One place decides which message is shown above the tab bar.

**Non-Goals:**

- Knowing in an iPhone browser that the app is already installed. The browser doesn't say, so the banner stays until it is dismissed.
- Combining `PWABadge` messages with the general `Toast`.

## Decisions

### Keep install state in `src/install.ts`

A small module store, read with `useSyncExternalStore`, holds `"prompt"`, `"ios"` or `null`:

- `null` when running installed (`display-mode: standalone` or `navigator.standalone`).
- `"ios"` on iPhone or iPad. iPads can report themselves as Macs, so a Mac platform with touch points also counts. The user agent must contain `Safari/`, which Safari, Chrome and others include but most in-app browsers, which can't install, leave out.
- `"prompt"` while an unused `beforeinstallprompt` event is held.

The listeners are added when the module loads, and `main.tsx` imports it before `App`, so an early event isn't missed. The handler calls `preventDefault()`, which also stops Chrome from showing its own install bar next to ours. Using the prompt or receiving `appinstalled` clears the held event. If the browser fires a new event, install is offered again.

The detection is a pure function of the user agent, platform, touch points and standalone flag, so it can be tested without a browser.

*Alternative:* a hook in `App`. Its effect runs after the first render and could miss the event.

### Let `PWABadge` choose the message

`PWABadge` gets an `installBanner` prop, the banner element or `null`, and shows the first that applies: update message, banner, offline message. When it shows the banner it also clears `offlineReady`, rather than only hiding the message, so the message can't pop up after the banner is dismissed. The banner is rendered outside the `role="alert"` wrapper, so it isn't announced as urgent.

*Alternative:* stacking the messages. On a phone that covers a third of the screen on the first visit.

### `App` decides whether the banner is wanted

It passes the banner when install is available, it isn't dismissed, the location isn't a tag page and the tuner is closed. The dismissal is state in `App`, first read from `localStorage` through `src/cache/installHint.ts`, which follows `tunerMic.ts`. Holding it in state makes dismissing work when storage is blocked.

`App` also owns the one function that starts an install, used by the banner and the menu, and whether the steps are open. Like the tuner and menu, the steps close when the location changes.

### The banner reports its own height

While mounted, the banner keeps its height in a CSS variable on `<html>`, using a `ResizeObserver`, and removes it when unmounted. `Layout` adds that variable to its bottom padding, with `0px` as the fallback. This covers wrapped text on narrow screens and needs no props between them.

*Alternative:* a fixed allowance. It would be wrong when the text wraps.

### The steps are a native `<dialog>`

Opened with `showModal()`, like Tag details in `TagHeader.tsx`, it gets Escape and focus handling from the browser. It is styled as a sheet at the bottom of the screen. The export toast has to be rendered inside the dialog, because anything outside is covered by it.

When opened from the menu, the menu closes first and focus must end up on the Menu tab when the steps close, not on the hidden row.

### Share the export

The part of `handleExport` that builds and downloads the file moves to `src/exportFavorites.ts` and returns the confirmation text. The menu and the steps each show it in their own `Toast`.

### Values from the mockup

- **Banner:** 8px from the screen edges and 8px above the tab bar, at most 560px wide and centered. `--bg-surface` background, `--border` outline, 12px corners and a `0 4px 20px` shadow at 35% black. 32px app icon (`favicon.svg`) with 8px corners, title in weight 650, 13px muted second line. Accent button "Install", or "How" on iPhone and iPad, and an X labeled "Dismiss". Both buttons are 44px tall.
- **Layering:** above the tab bar and below the menu's backdrop.
- **Menu row:** a phone with a down arrow as its icon, in the accent color.
- **Steps:** title "Add to your home screen", which fits iPad too (the mockup said "Install on iPhone"). Three steps, each with an icon: "Tap **the three dots** by the address bar, if you see them", "Tap **Share**", "Scroll down and tap **Add to Home Screen**". Below a divider: "Your favorites won't move over by themselves. Export them first, then import them in the installed app." and an accent "Export favorites" button.

## Risks / Trade-offs

- [Apple moves the Share button again, making the steps wrong] → The steps name the controls and don't point at screen positions.
- [An in-app browser on iPhone does include `Safari/`] → The user sees steps that don't work there and can dismiss the banner.
- [A cancelled prompt hides the menu row until the browser fires the event again] → Chrome and Edge keep their own install command in the browser menu.
- [The banner shows before a new user knows what the app does] → It doesn't block anything, and one tap removes it for good.
- [The event can't be produced in dev] → Tests and dev checks use a fake event. The real prompt is checked on a deployed or preview build.
