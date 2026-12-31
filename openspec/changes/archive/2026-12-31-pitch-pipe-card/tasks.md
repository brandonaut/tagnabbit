# Tasks

Verify UI in the browser as described in `CLAUDE.md`, at 390x844 and 1280x800 unless a task names others.
Tag 4 has tracks and videos, and tag 2627 has several tracks.

## 1. Card and title bar

- [x] 1.1 Let `Tuner` draw the title bar with the arrow, "Pitch pipe" and the mic button, and remove the grab handle and dragging from `PitchPipePanel`. Verify that the title bar closes the panel by mouse and keyboard, that the mic button only toggles the mic, that a glide from the wheel onto the title bar doesn't close it, and that focus moves in and back
- [x] 1.2 Turn the panel into a card in the bottom right corner in every orientation, floating in `tall:` and attached elsewhere, with its bottom and maximum height taken from the existing size variables. Verify at 320x568, 390x844, 667x320, 768x1024 and 1280x800 that the whole wheel and title bar are visible on the Tags screen and a tag page, and that rotating keeps the mic on
- [x] 1.3 Check that a mic error still fits. Verify with microphone access denied at 390x844 and 667x320 that the error can be read and the wheel stays whole
- [x] 1.4 In `low:`, move the arrow and mic button into the corners beside the wheel and let it use the full height. Verify at 568x320, 667x320 and 844x390 on all three screens that the wheel is larger and that neither button overlaps the ring

## 2. Making room

- [x] 2.1 Publish `--panel-width` and `--panel-height` in place of `--panel-right` and `--panel-bottom`, and move `Layout`, `Toast` and the tag page's message over. Verify that the last search result clears the card at 390x844 and 1280x800, and that "Link copied" doesn't overlap the card in either orientation
- [x] 2.2 Keep the closed player bar at the bottom in `TagPlayer`, with the card on top of it in portrait and beside it in landscape. Verify on tag 2627 that the bar doesn't move when the pitch pipe opens, that the two don't overlap at 390x844, 568x320 and 1280x800, and that each still closes the other
- [x] 2.3 Give the sheet space below it, or to its right in `low:`, in `ZoomableSheet`. Verify at 1x and zoomed in that the end of a long PDF clears the card at 390x844 and 1280x800 and its right side does at 667x320, that pinching there doesn't jump, and that 1280x800 has no sideways scrolling at 1x. Extend the `sheetZoom` tests if its math changes
- [x] 2.4 Add the `cramped:` variant for landscape below 720px. On the Player screen put the card beside the screen there, and above the controls otherwise, with extra scroll space in the track list. Verify at 320x568, 390x844, 667x320, 1024x768 and 1280x600, with the speed control open, with an error showing and with an empty playlist
- [x] 2.5 Search `src` for `--panel-right` and `--panel-bottom`. Verify that neither is left

## 3. Closing with the sheet

- [x] 3.1 Close the pitch pipe and hide the header in `TagPage.handleSheetTap`. Verify that one tap clears the sheet and the next brings back the header and bar, that a playing track keeps playing, that scrolling and pinching leave the pitch pipe open, and that it works when the header was hidden before opening
- [x] 3.2 Check that nothing else outside the card closes it. Verify by using the player bar's play button, the favorite button and the Player screen's controls with the pitch pipe open

## 4. Animation

- [x] 4.1 Write the function that turns the rectangles of the button and card into the starting shape or the scale origin. Verify with unit tests for a button inside the card, a few pixels past its edge, and outside it
- [x] 4.2 Animate the card with it when opening and closing, and match the time after which the panel unmounts. Verify on tags with and without a key, on the Tags screen with the install banner showing, with an open tag player, and on the Player screen with and without tracks, that the card starts and ends at the button
- [x] 4.3 Handle interruptions and reduced motion. Verify that closing halfway doesn't jump, that leaving the screen closes at once, that reduced motion shows no movement, and that sound and the mic stop when closing starts

## 5. Documentation and integration

- [x] 5.1 Update `CLAUDE.md` (pitch pipe panel, shared sizes, tag player and key files), and the Purpose of `openspec/specs/tuner/overlay/spec.md`, which mentions sliding in from an edge. Verify that every file and variable `CLAUDE.md` names exists
- [x] 5.2 Go through the change's scenarios once in portrait and landscape, light and dark. Verify that the console has no errors and that `bun run lint`, `bun run test` and `bun run build` pass
- [x] 5.3 Try it on a real phone. Verify that the animation is smooth, that notes are easy to hit on the smallest wheel, and that tapping the sheet feels right
