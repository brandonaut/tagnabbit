# Tasks

Verify UI in the browser as described in `CLAUDE.md`, with at least 12 tracks in the playlist unless a task says otherwise.
The dev server uses HTTPS when `.certs/` has a certificate.

## 1. Pill on the Player screen

- [x] 1.1 Always render `PitchPipeButton` in `PlayerPage`, positioned above the player block or, when `cramped:`, above the tab bar. Remove the button from the adjustment row with its ref and focus effect. Verify at 390x844, 320x568, 1024x768 and 1280x800 that the pill sits just above the block, moves up when Speed or Balance opens, and is unchanged on the Tags screen, tag pages and with an empty playlist
- [x] 1.2 Leave space for the pill in the block when `cramped:`. Verify at 568x320, 667x320, 844x390 and 1280x600, with Speed, Balance and neither open, that the pill covers no control or part of the header, that it has the same size and look as in portrait, and that the block and the waveform don't jump when the card opens and closes
- [x] 1.3 Add space for the pill at the end of the track list. Verify at 390x844 and 320x568 that the last track scrolls clear of the pill, and of the card while it is open

## 2. Editing

- [x] 2.1 Hide the pill while the playlist is being edited. Verify in portrait and landscape that every remove button can be tapped, that Done brings the pill back, and that removing the last track while editing shows it above the tab bar
- [x] 2.2 Move the focus to the Done button when the card is closed while editing. Verify with Escape and the title bar that focus lands there, and that it returns to the pill when not editing

## 3. Documentation and integration

- [x] 3.1 Update `CLAUDE.md` (Navigation and Pitch pipe panel) and comments in `src` that mention the button beside the adjustments. Verify with a search that no mention is left
- [x] 3.2 Go through the change's scenarios in portrait and landscape, light and dark. Include opening and closing the card, closing it halfway, reduced motion, rotating with the card open, and the install banner. Verify that the track keeps playing, that the console has no errors, and that `bun run lint`, `bun run test` and `bun run build` pass
