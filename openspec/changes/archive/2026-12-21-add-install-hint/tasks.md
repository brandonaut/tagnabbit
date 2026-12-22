# Tasks

## 1. Install state

- [x] 1.1 Add `src/install.ts` with the detection function and the store, and import it in `src/main.tsx` before `App`. Verify with `src/install.test.ts`: iPhone Safari and Chrome, an iPad that reports as a Mac, a real Mac, an iPhone in-app browser, Firefox, standalone, a held event, a used event, a second event and `appinstalled`.
- [x] 1.2 Add `src/cache/installHint.ts` to remember the dismissal. Verify with tests that follow `tunerMic.test.ts`, including storage that throws.
- [x] 1.3 Add both files to the key files table in `CLAUDE.md`, and verify that the rows match their purpose.

## 2. Banner

- [x] 2.1 Add `src/InstallBanner.tsx` with the values from `design.md`, and show it from `App` through `PWABadge`. Verify in the browser, with a fake `beforeinstallprompt` event, that it shows on Tags and Player, not on a tag page, and hides while the pitch pipe is open.
- [x] 2.2 Make `PWABadge` choose between the update message, the banner and the offline message. Verify all four scenarios under "Only one message shows above the tab bar", temporarily forcing the service worker states if needed.
- [x] 2.3 Add the banner's height to the bottom padding in `Layout`. Verify at 320, 390 and 1280 pixels wide that the last search result scrolls clear of the banner, and that the space goes away when it is dismissed.
- [x] 2.4 Connect Install and Dismiss. Verify with a fake event that accepting hides the banner, that cancelling or dismissing keeps it hidden after a reload, and that dismissing works with storage blocked.
- [x] 2.5 Add the banner to the key files table in `CLAUDE.md`, and verify that the row matches.

## 3. iPhone and iPad steps

- [x] 3.1 Move the favorites download from `src/MenuDrawer.tsx` to `src/exportFavorites.ts`. Verify that the menu's export still saves the same file and shows the same toast.
- [x] 3.2 Add `src/InstallSteps.tsx` and open it from the banner on iPhone and iPad. Verify with an iPhone user agent that it closes with the X, a tap outside, Escape and the back button, that focus stays inside, and that the banner is still there afterwards.
- [x] 3.3 Show the favorites note and export button only when there are favorites. Verify with none and with 2 that the note matches, and that the export's toast is visible above the dialog.
- [x] 3.4 Add both files to the key files table in `CLAUDE.md`, and verify that the rows match.

## 4. Menu row

- [x] 4.1 Add the Install app row at the top of `src/MenuDrawer.tsx`, shown only while install is available. Verify that it starts the same install as the banner, remains after the banner is dismissed, and is missing when install is not available.
- [x] 4.2 Close the menu before starting the install. Verify that focus is on the Menu tab after the iPhone steps close.
- [x] 4.3 Mention the row in the `MenuDrawer.tsx` entry in `CLAUDE.md`, and verify that it matches the menu.

## 5. Integration checks

- [x] 5.1 Run `bun run lint`, `bun run test` and `bun run build`, and verify that all pass.
- [x] 5.2 In the browser, at 390x844 and a desktop size, check the banner, steps and menu row in both themes. Verify that they match the mockup's values and that the console has no errors.
- [x] 5.3 With `bun run build && bun run preview`, open the app in desktop Chrome with a new profile. Verify that the real prompt opens from the banner, and that after installing, neither the banner nor the menu row shows in the app window.

## Workflow follow-up

- Not yet tested on a real iPhone, as none was available. Once it is live, have someone with an iPhone follow the steps as written, and check that they match what Safari shows and that the installed app shows neither the banner nor the menu row. So far this was only checked with a simulated iPhone in Chromium and with unit tests.
