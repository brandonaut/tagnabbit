# Proposal

## Why

Tagnabbit can be installed and works offline, but nothing in the app says so. Most people don't know a website can be installed, and on iPhone the steps are hidden behind Safari's Share button.

## What Changes

- Add a banner above the tab bar on the Tags and Player screens, from the first visit: "Install Tagnabbit", "Open it from your home screen, even offline."
- Its button opens the browser's install prompt where there is one (such as Chrome and Edge). On iPhone and iPad it opens a sheet with the Add to Home Screen steps.
- The iPhone and iPad sheet offers to export favorites first when there are any, because the installed app doesn't share storage with the browser.
- Once dismissed, the banner never comes back on that browser.
- Add an "Install app" row at the top of the menu. It stays after the banner is dismissed.
- Show neither one in the installed app, or in browsers where the app can't offer an install.
- Don't show "App ready to work offline" when the banner is showing. "Update available" takes the banner's place until it is closed.

Not included: a hint on tag pages, a dot on the Menu tab, steps for browsers with neither an install prompt nor iOS's Add to Home Screen (such as Firefox and Safari on Mac), and moving favorites into the installed app automatically.

## Capabilities

### New Capabilities

- `app/install-hint`: when the app offers to be installed, how the offer looks and is dismissed, and what installing does on each platform.

### Modified Capabilities

- `menu/drawer`: the menu lists an Install app row first, while the app can be installed.

## Impact

- New `src/install.ts` (what kind of install is available), `src/cache/installHint.ts` (remembered dismissal), `src/InstallBanner.tsx` and `src/InstallSteps.tsx`, with tests for the first two.
- `src/main.tsx`: starts listening for the browser's install event before the app renders.
- `src/App.tsx`, `src/PWABadge.tsx`, `src/Layout.tsx` and `src/MenuDrawer.tsx`: show the banner, steps and row.
- The favorites export moves out of `MenuDrawer.tsx` so the steps can use it too. Its behavior doesn't change.
- `CLAUDE.md`: key files table.
- No new dependencies, and no change to the manifest or to stored favorites and tags.
