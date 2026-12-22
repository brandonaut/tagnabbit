# Tasks

## 1. Mic setting

- [x] 1.1 Add `src/cache/tunerMic.ts` to read and save the mic choice, off when missing, invalid or unavailable. Verify with `src/cache/tunerMic.test.ts` covering each case, following `tagsView.test.ts`.
- [x] 1.2 Add `tunerMic.ts` to the key files table in `CLAUDE.md`, and verify the row matches the file's purpose.

## 2. Mic control in the panel

- [x] 2.1 In `src/Tuner.tsx`, add the `micOn` state and make the start/stop effect depend on it. Clear the reading when it turns off. Verify in the browser that opening with no saved choice never calls `getUserMedia`, and that turning the mic off stops its tracks.
- [x] 2.2 Save "on" when listening starts and "off" when tapped. Verify that each choice survives closing the overlay and reloading.
- [x] 2.3 On failure, return to off, show the message and save nothing. Ignore late results after closing or turning off. Verify with permission denied, `getUserMedia` missing, a retry, and a prompt answered after closing.
- [x] 2.4 Add the 44px mic button in the wheel's bottom right corner, with its on and off looks, tooltip, accessible name and `aria-pressed`. Verify at both panel sizes that it clears the ring and the nearby wedges still play.
- [x] 2.5 Re-clamp the panel when the message appears, and announce the message to screen readers. Verify that the panel stays above the tab bar on a phone viewport.
- [x] 2.6 Update the microphone note in `README.md` to say access is only needed for tuning, and verify it matches the behavior.

## 3. Held note names

- [x] 3.1 Show held notes in the center of the wheel, using primary names and smaller text for several notes. Verify with one note, a glide, two notes and four notes that the names are right and stay inside the center, with the mic on and off.

## 4. Pitch pipe tab

- [x] 4.1 Move `PitchPipeIcon` to its own file with size and stroke width props. Verify that the starting pitch button looks unchanged.
- [x] 4.2 Use the icon and the label "Pitch pipe" in `src/TabBar.tsx`, keeping the chevron. Verify that the label fits on one line at 320px wide, open and closed.
- [x] 4.3 Change the panel's remaining user-visible "tuner" wording, such as the resize button's tooltip, to "pitch pipe". Verify by searching `src/Tuner.tsx` for labels and titles.
- [x] 4.4 Update the pitch pipe line in `README.md` and the affected descriptions in `CLAUDE.md`, and verify that they describe the optional mic.

## 5. Follow-up fixes

- [x] 5.1 Name the detected note as its wedge does, via `primaryNoteName()`. Verify with a unit test, and that a sung B flat reads `Bb` in the browser.
- [x] 5.2 Cap the large panel to the viewport width. Verify at 320, 360 and 390 pixels wide, and after a resize, that the whole panel is on screen.

## 6. Integration checks

- [x] 6.1 Run `bun run lint`, `bun run test` and `bun run build`, and verify that all pass.
- [x] 6.2 In the browser, at 390x844 and a desktop size, in light and dark, open the overlay on the tags, player and tag screens with the mic on and off. Verify the layout, that navigating away releases the mic, and that the console has no errors.
