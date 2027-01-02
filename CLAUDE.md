# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Tooling (Node, pnpm, prek, OpenSpec) is provided by Devbox. Entering `devbox shell` runs `prek install` to set up the commit hooks (configured in `prek.toml`).

```sh
pnpm install        # install dependencies
pnpm run dev        # start dev server at http://localhost:5173/tagnabbit/
pnpm run build      # tsc -b && vp build (output to dist/)
pnpm run preview    # serve dist/ locally to verify production build
pnpm run lint       # vp check: formatting (Oxfmt) and lint (Oxlint); add --fix to fix both
pnpm run test       # vp test run (Vitest)
pnpm run fetch-tags # refresh public/tags-snapshot.json
pnpm run release    # show the notes, ask, then bump version, commit, tag and push (patch by default)
pnpm run release-notes --unreleased # show the notes for the next release
```

Vite+ (`vp`) bundles Vite, Vitest, Oxlint and Oxfmt, configured together in `vite.config.ts`. Import test functions from `vite-plus/test`, and `defineConfig` from `vite-plus`. Its version is set in the catalog in `pnpm-workspace.yaml`, together with the matching `vite`.

CI runs the prek lint hook, test and build in Devbox, on pull requests and pushes to `main`. Pushing a `v*` tag deploys to GitHub Pages.

## Architecture

Tagnabbit is a PWA (React + TypeScript + Vite, through [Vite+](https://viteplus.dev)) for searching barbershop tags from [barbershoptags.com](https://www.barbershoptags.com).

### Data flow

Search is local: `TagsPage` runs `Fuse.js` (via `searchTags()`) over the selected view — the tag list cached in IndexedDB (All) or the saved favorites (Favorites) — updating as the user types, with highlighted match indices. Submitting the form does not search.

The tag list and its cache state live in `useTagCatalog()`, called once in `App`, so loading starts on any screen and a refresh continues across screens.

- **Seeding:** with no cache, the app loads the bundled `public/tags-snapshot.json` into IndexedDB automatically.
- **Refresh:** a cache older than about 7 days is checked in the background against the live tag count and re-downloaded if it changed. The menu can also force a re-download.
- **Downloading:** `fetchAllTags()` pages through `barbershoptags.com/api.php` in batches of 500 and parses the XML.
- **Deep links:** `resolveTag()` looks up the cached catalog, then previously fetched individual tags, then the live API.
- **Format:** the catalog metadata has a format version. A list saved in an older format is replaced from the snapshot, so raise `CATALOG_FORMAT` in `src/cache/tagDatabase.ts` and run `pnpm run fetch-tags` when `Tag` gains a field.
- **Tracks and videos:** `Tag` stores each track's file type and the YouTube ids of its videos, not URLs. `src/tracks.ts` builds the URLs and decides which files are playable. Favorites saved by older versions lack `tracks` and take it from the catalog.
- **Details:** `Tag` also stores the lyrics, notes, singers, track makers, collection and notation file type shown in Tag details. `notationUrl()` in `src/tracks.ts` builds the file's URL. Favorites are saved without these and without videos. A tag without `lyrics` was saved by an older version (`isFromOlderVersion()`): if it was fetched individually it is fetched again, and the tag page replaces it with the catalog's once that is loaded.

### Tag player

Tags with tracks or videos have a split pill in the bottom left corner of their page, which opens the player and plays or pauses. The open player spans the bottom in portrait; in landscape it is a card in the corner with the same layout. It opens out of the pill like the pitch pipe does, and a track that fails to load opens it to show the error. Tapping the sheet hides the header and fades both pills. `TrackPlayback` downloads a track when the user asks for it, stores it for offline use, and plays it from a blob in one `<audio>` element, because the site's downloads can't be seeked while streaming. MIDI files are first rendered to WAV. Recorded part tracks play through Web Audio as one mix in both ears. If their two channels are clearly different (`src/splitTrack.ts`), a balance slider sets how much of each is heard, otherwise it is half of each. Full mixes play as recorded. YouTube is contacted only when the video list is shown.

### Navigation

Routing uses `wouter` with a custom hash location hook (`src/hashLocation.ts`) that keeps the query string inside the hash, e.g. `#/tags?view=all&q=heart`. Routes are `/tags`, `/player` and `/tag/:id`; the old `/search` and `/favorites` redirect to `/tags`. The tuner (labeled "Pitch pipe" in the app, with its mic off by default) and the app menu are overlays, not routes; `App` renders one of each. A floating button opens the pitch pipe; the tab bar, which tag pages don't have, opens the menu. The view, search query and filters live in the URL; only the Surprise Me sample is stashed in history state so the back button restores it. The last view the user chose is remembered. `navigate` marks history entries that have an earlier in-app screen, so `goBack()` can fall back to `/tags` when the app was opened directly on a tag.

### Pitch pipe panel

The panel is a card of fixed size in the bottom right corner, floating on landscape screens over 500px high. It opens out of the button that opened it (`[data-opens-pitch-pipe]`) and closes back into it. Its title bar, Escape or a tap on the sheet music closes it. While open it publishes the space it takes from the right and from below as `--panel-width` and `--panel-height` on the root element. It covers the Tags list and the sheet music, which get extra scroll space instead. On the Player screen it sits above the controls and covers part of the track list, but in landscape below 720px high (`cramped:`) the screen gets narrower to make room. The floating button follows the same rule: above the controls, or in the corner beside them, where they leave space for it. It is hidden while the playlist is edited. On tag pages it sits beside the player's pill, or above it on portrait screens under 24rem wide (`narrow:`, 384px at the default font size), and opening the player closes the pitch pipe and the other way around. The sheet's extra space is also part of the zoom limits in `src/sheetZoom.ts`. Other sizes are shared the same way: `--header-height`, `--message-space`, `--player-header-height`, `--player-block-height`, `--player-pill-height` (the closed player on tag pages) and `--track-player-height` and `--track-player-width` (the open one).

### Zoom

Pinching never zooms the page, by touch or trackpad (`index.html`, `src/index.css`, `src/blockPageZoom.ts`). Only the sheet music zooms, inside `ZoomableSheet`, which is also what scrolls on a tag page with a sheet; the document doesn't.

### Key files

| File                       | Purpose                                                                           |
| -------------------------- | --------------------------------------------------------------------------------- |
| `src/App.tsx`              | Routes, favorites state, pitch pipe panel and app menu                            |
| `src/TagsPage.tsx`         | The Tags screen: All / Favorites views, search, filters and Surprise Me         |
| `src/TagHeader.tsx`        | Tag page header: title, favorite, and the dots menu with Share and Tag details    |
| `src/tagDetails.ts`        | Formats values for Tag details; recognizes tags from older versions (with tests)  |
| `src/TagPlayer.tsx`        | Player on tag pages: track buttons, slider, speed, balance and the tabs           |
| `src/TagPlayerPill.tsx`    | The closed player: opens it, plays and pauses, and shows the progress             |
| `src/TagVideos.tsx`        | A tag's YouTube videos, and the embedded one that plays                           |
| `src/trackPlayback.ts`     | Loads, switches and plays a tag's tracks, without any UI                          |
| `src/tracks.ts`            | Track names, order, URLs and which file types can be played (with tests)          |
| `src/midi/`                | Reads MIDI files (with tests) and renders them to WAV                             |
| `src/splitTrack.ts`        | Decides whether a track has different parts on the left and right (with tests)    |
| `src/stereoGraph.ts`       | Mono, balance and part mixes through Web Audio; shared by both players            |
| `src/formatBalance.ts`     | Formats a balance as `"Center"` or `"50% L"`; shared by both players              |
| `src/ZoomableSheet.tsx`    | Scroll area for the sheet music; pinching zooms the sheet and nothing else        |
| `src/sheetZoom.ts`         | Zoom limits, anchoring and canvas size limits for the sheet music (with tests)    |
| `src/PdfViewer.tsx`        | Draws PDF pages, and redraws those in or near view for the current zoom           |
| `src/FloatingPill.tsx`     | Look and fading of the two floating pills, for the pitch pipe and the tag player  |
| `src/PitchPipeButton.tsx`  | Floating button that opens the pitch pipe; a split pill on tags with a key        |
| `src/StartingPitch.tsx`    | Left half of that pill, which sounds the key note while held                      |
| `src/PitchPipePanel.tsx`   | The card around the tuner: its position, focus and size                           |
| `src/useGrowFromButton.ts` | Opens a card out of its button and closes it back; for pitch pipe and tag player  |
| `src/panelOrigin.ts`       | Where the card's animation starts, given the button and the card (with tests)     |
| `src/Tuner.tsx`            | Contents of the panel: title bar, note wheel, and tuning when the mic is on       |
| `src/TagNumber.tsx`        | Tag number badge, used by the tag header and the tag lists                        |
| `src/useTagCatalog.ts`     | Loads, seeds and refreshes the tag list; holds its cache state                    |
| `src/install.ts`           | Whether and how the app can be installed; opens the install prompt (with tests)   |
| `src/InstallBanner.tsx`    | Install banner above the tab bar on Tags and Player, until dismissed              |
| `src/useMessageSpace.ts`   | Publishes the height of the message or banner above the tab bar                   |
| `src/publishHeight.ts`     | Keeps a CSS variable at an element's height, for sizes that are shared            |
| `src/InstallSteps.tsx`     | iPhone and iPad install steps, with a favorites export if there are any           |
| `src/MenuDrawer.tsx`       | App menu: install, refresh tags, favorites transfer, theme, release notes, links  |
| `src/FilterMenu.tsx`       | Filter button beside the search box, and the card with the filters it opens       |
| `src/FilterChips.tsx`      | The active filters on the Tags screen, each removed by tapping it                 |
| `src/activeFilters.ts`     | Which filters are set, and their short names (with tests)                         |
| `src/searchTags.ts`        | Matching, ranking and filtering of a tag list (with tests)                        |
| `src/theme.ts`             | Saves and applies the System / Light / Dark theme choice (with tests)             |
| `src/exportFavorites.ts`   | Downloads the favorites file; shared by the menu and the install steps            |
| `src/api/tags.ts`          | Fetch and parse XML from the API; defines the `Tag` and `SearchResult` types      |
| `src/cache/tagDatabase.ts` | IndexedDB wrapper for the tag list, metadata and individually fetched tags        |
| `src/cache/fileCache.ts`   | Cache API wrapper with LRU eviction that spares favorites (with tests)            |
| `src/cache/sheetMusic.ts`  | Stored sheet music (50MB)                                                         |
| `src/cache/trackCache.ts`  | Stored learning tracks (50MB)                                                     |
| `src/cache/trackBalance.ts` | Remembered balance of the tag player in `localStorage`                           |
| `src/cache/favorites.ts`   | Favorites in `localStorage`                                                       |
| `src/cache/tagsView.ts`    | Remembered All / Favorites view in `localStorage`                                 |
| `src/cache/tunerMic.ts`    | Remembered tuner mic on/off choice in `localStorage`                              |
| `src/cache/installHint.ts` | Remembered dismissal of the install banner in `localStorage`                      |
| `src/cache/playerFile.ts`  | IndexedDB storage for the audio player's playlist                                 |
| `src/tuner/`               | Tuner geometry, pitch detection and tuning math (with tests)                      |
| `src/tuner/tone.ts`        | Plays a tone; shared by the tuner wheel and the starting pitch button             |
| `src/shareTag.ts`          | Shares a tag link via the system share sheet, else copies it (with tests)         |
| `src/usage.ts`             | Anonymous usage counts, sent to GoatCounter by the deployed app (with tests)      |
| `src/proxyUrl.ts`          | Currently returns URLs unchanged (dev proxy disabled)                             |
| `src/formatKey.ts`         | Formats `WritKey` values like `"Major:G"` as `"G"` or, with the mode, `"G major"` |

### CORS

The app requests `barbershoptags.com` directly in dev and production. The `/bst-proxy` dev proxy is commented out in `vite.config.ts` and `src/proxyUrl.ts`.

### Usage counts

`countUse()` in `src/usage.ts` sends an event's name to GoatCounter, at most once in 8 hours per event, and ignores failures. Never send tags, searches or URLs. It does nothing unless the build has `VITE_GOATCOUNTER_CODE`, which only `deploy.yml` sets, from the repository variable `GOATCOUNTER_CODE`. When an event is added, list it in the README too.

### PWA

`vite-plugin-pwa` with Workbox precaches the built assets and the tag snapshot. Service worker registration is `'prompt'` (the user must approve updates). The `PWABadge` component handles showing the update prompt. PWA dev options are disabled (`devOptions.enabled: false`).

### API response format

The barbershoptags.com API returns XML. See `src/api/example.md` for an example response. `parseTagsXml()` in `src/api/tags.ts` maps the fields to `Tag`.

## Development

Don't commit anything without user consent.

### Commit messages

Use Conventional Commits: `type: subject` or `type(scope): subject`. A `commit-msg` hook (`scripts/check-commit-msg.sh`) checks the format, and git-cliff builds the release notes from the subjects (`cliff.toml`). Keep the types in both files in sync.

- `feat` (new or improved), `fix` and `perf` are only for changes that users of the app notice. They come first in the release notes, so word the subject for users: "keep removed tracks out of the playlist", not "fix playlist state sync".
- A fix or adjustment to something that hasn't been released yet is `refactor` or `chore`, because users never saw the problem.
- `docs(spec)` is for OpenSpec proposals, archives and spec updates.
- The other types are `docs`, `refactor`, `style`, `test`, `build`, `ci`, `chore` and `revert`. They go in a collapsed section.
- The scope is optional and follows the spec areas: `tags`, `player`, `tuner`, `menu`, `app`.

### UI verification

For UI changes, verify them in the browser with the Playwright MCP server at http://localhost:5173/tagnabbit/.
If the dev server is already running, use it. Otherwise start it in the background and stop it when done.
Don't start it for changes that don't need UI verification.

- Check both a phone viewport (390x844) and a desktop viewport, and check the console for errors.
- A fresh test browser seeds the tag database from the bundled snapshot; wait for "Loading tag database…" to disappear before searching.
- The dev and preview servers use HTTPS when `.certs/` exists, and plain `http://` then fails. A service worker left from an earlier check can hide that by showing an old build, so confirm which bundle loaded.
- The service worker is disabled in dev, so verify PWA behavior (e.g. the update prompt) with `pnpm run build && pnpm run preview`.
