# Design

## Context

`SettingsDrawer` is rendered by `TagsPage`, which also owns everything the drawer shows about the cache: the loaded tags, cache metadata, download progress, seeding and the background staleness check. All of that is lost when `TagsPage` unmounts. `TagPage` renders its own `TabBar` outside `Layout` so the bar can slide away with the header. `App` already owns the one tuner overlay and closes it on every screen change. See proposal.md for motivation.

The look was chosen with an interactive mockup; the resulting values are listed under Decisions.

## Goals / Non-Goals

**Goals:**
- One menu instance for the whole app, using the same ownership pattern as the tuner.
- Cache state that outlives any single screen.

**Non-Goals:**
- A menu for actions on the current screen. The likely direction is a dots button in the Tag detail header, as its own change.
- Changing how tags are fetched, how staleness is decided or how favorites are transferred.

## Decisions

**`App` owns the menu.** `App` holds `menuOpen`, renders the drawer once next to `Tuner`, and closes it in the existing effect that runs on location changes. `TabBar` gets `menuOpen` and `onOpenMenu` props through `Layout` and `TagPage`, like the tuner props. Alternative: let `TabBar` own the drawer. There are two `TabBar` render sites, so navigation would unmount it and lose a running import.

**Move catalog state into a `useTagCatalog()` hook called once in `App`.** It takes over the tags, metadata, seeding, background check, download, progress and download error from `TagsPage` and passes them down as props to `TagsPage` and the drawer. Tags stay in memory across screens, so returning to Tags no longer re-reads IndexedDB. Alternatives: a React context, which is unnecessary for two direct children; or a second copy of the state in the drawer, which would not update the Tags screen after a refresh.

**The catalog loads on app start, on every screen.** Today it loads only when Tags mounts, so a user who opens a tag link would see "no tags cached" in the menu. Until the first load finishes, the Refresh row is disabled and its detail line reads "Loading tag database…", so "Download all tags" appears only when the cache really is empty.

**Rename `SettingsDrawer` to `MenuDrawer`.** It is titled "Menu", and keeping the old name would mislead. It stays mounted while closed, as now, so a running import and its toast survive closing it.

**Closed drawer is hidden with `inert` and `visibility: hidden`, not unmounted.** This allows the closing animation and keeps it out of the tab order. While it is open, the app content behind it is `inert`, which keeps focus inside without a focus-trap library. The drawer and its toast must therefore render outside that content wrapper. Alternative: native `<dialog>` with `showModal()`. Its top layer would cover the toast and the update prompt, and its closing animation is harder to support consistently.

**Values from the mockup.**

| Part | Value |
| --- | --- |
| Slot | Last; `Menu` icon, 20px, line weight 2; label "Menu" |
| Drawer | Right side; 320px wide, at most 92vw; 16px radius on the two left corners; 20px padding plus safe-area insets |
| Backdrop | Black at 45% |
| Animation | 220ms, off under `prefers-reduced-motion` |
| Header | Title "Menu" and a close button |
| Rows | At least 52px tall; icon, label and a muted second line |

The mockup's "About" row is replaced by two link rows, so every row does something directly. The mockup's setting that moves Share and Tag information into the menu is left out on purpose (see Non-Goals).

**Layering is unchanged.** The backdrop and drawer keep z-index 100 and 101, above the tab bar (40), tuner (50) and update prompt (60). Toasts stay above the drawer (200).

**A download error is shown in the menu only.** The download can now be started from any screen, so the error belongs next to the row that started it. It clears on the next attempt. The Tags screen's own error line goes away because nothing else sets it. Its "Downloading…" line stays.

## Risks / Trade-offs

- [The catalog now loads, and may refresh over the network, when the app opens on Player or a tag link] → The check still runs only for a cache older than about 7 days and in the background. Verify that opening a tag link is not visibly slower.
- [Moving the load effect could cause double seeding or a lost refresh] → Move it with its existing cancellation logic, and check the first-run, fresh-cache and stale-cache paths separately.
- [Menu is unavailable while sheet music is full screen] → Accepted. One tap on the sheet music brings the tab bar back.
- [Four slots are narrower: 80px each on a 320px screen] → The labels are short. Check at 320px wide.
- [On Android, the back button leaves the screen instead of only closing the menu] → Accepted, because it matches how the tuner overlay behaves today.
- [The tuner keeps using the microphone behind the open menu] → Accepted. The menu is opened briefly, and closing the tuner would lose its position and size.
