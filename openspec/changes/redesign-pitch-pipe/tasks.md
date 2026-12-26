# Tasks

Verify UI in the browser as described in `CLAUDE.md`, at 390x844 and a desktop size unless a task names others.

## 1. Pitch pipe panel

- [x] 1.1 Turn `Tuner` into a solid panel attached to the bottom edge in portrait and the right edge in landscape, above the tab bar where there is one, and remove dragging, the size toggle, the transparency and `tunerPlacement.ts`. Verify in both orientations on all three screens that notes, gliding and the mic work, and that rotating keeps it open
- [x] 1.2 Shrink the wheel when the space is too small, including with a microphone error showing. Verify at 320x568 and 667x320 that the wheel, mic button and handle are fully visible
- [x] 1.3 Keep the tag page header above the panel in landscape. Verify that all header buttons work with the panel open and that hiding the header doesn't move the wheel
- [x] 1.4 Add the grab handle: tap, keyboard and swipe close the panel, and a short drag springs back. Verify each in both orientations, and that dragging off the wheel does not close it
- [x] 1.5 Add the slide animation, stopping tones and the mic when closing starts and closing without animation on navigation. Verify that the browser's mic indicator goes off at once and that reduced motion removes the slide
- [x] 1.6 Add the region name, focus handling and Escape. Verify with the keyboard only, including Escape with the dots menu and the app menu open above the panel

## 2. Floating button

- [x] 2.1 Build the shared floating button from `StartingPitch`, with the key note half only when a key is given. Verify that holding the left half sounds the note without opening the panel, that the right half opens it, and that a tag without a key shows the round button
- [x] 2.2 Show it on tag pages, faded while the header is hidden and at full strength while pressed or focused. Verify by tapping the sheet and using both halves
- [x] 2.3 Show it on Tags, and on Player while the playlist is empty, above the tab bar, the install banner and the update message, and give the Tags list space at the end. Verify with each of these showing and at the end of a long list
- [x] 2.4 Hold back messages while the panel is open. Verify with the "Update available" message using `bun run build && bun run preview`

- [x] 2.5 Add the pitch pipe button to the Speed, Balance and Mono row on Player, instead of the floating one, and keep the row above messages in portrait. Verify at 320px wide that the row fits, that the button opens and closes the panel and shows its state, and that focus returns to it

## 3. Tab bar

- [x] 3.1 Remove the pitch pipe slot from `TabBar` and the tab bar from `TagPage`. Verify that Tags and Player show three slots and tag pages none, including tags without sheet music
- [x] 3.2 Remove code that this leaves unused, such as the tab bar's `hidden` and tuner props, and move the "Link copied" message to suit. Verify that `bun run lint` and `bun run build` pass and that the message covers neither the header nor the button

## 4. Making room for the panel

- [x] 4.1 Publish the open panel's size as CSS variables and clear them on close. Verify that they follow rotation and are gone after closing and after navigating
- [x] 4.2 Add the space below and to the right of the sheet to `sheetZoom.ts`. Verify with unit tests for the scroll limits at 1x and 4x, with and without the extra space
- [x] 4.3 Use that space in `ZoomableSheet`, keeping the header pinned. Verify that the end of a long PDF clears the panel in portrait, that the right side clears it in landscape at 1x, that pinching doesn't jump, and that opening the panel doesn't move the sheet
- [x] 4.4 Let the end of the Tags list scroll clear of the panel in portrait. Verify with the last search result
- [x] 4.5 Make the Player screen give up space to the panel, animated with it. Verify at 390x844, 375x667, 320x568 and 844x390 that the header and player block stay fully visible and usable while a track plays
- [x] 4.6 Add the compact player layouts for short screens. Verify at 667x320, 844x390 and 320x568, with the panel and an adjustment open and closed, that the header and player block are fully visible without overlapping, and that rotating keeps the track playing

## 5. Documentation and integration

- [x] 5.1 Update `CLAUDE.md` (navigation, zoom and key files) to match. Verify that every file it names exists
- [x] 5.2 Update the Purpose sections of the `tuner/overlay`, `tuner/panel-size`, `tuner/microphone`, `menu/tab-bar`, `menu/drawer` and `tags/starting-pitch` specs, which deltas can't change. Verify that none describes dragging, size states or a pitch pipe slot, and that `openspec validate --specs` passes
- [x] 5.3 Go through the change's scenarios once in portrait and landscape, light and dark. Verify that the console has no errors and that `bun run lint`, `bun run test` and `bun run build` pass
- [x] 5.4 Try it on a real phone. Verify that holding the key note, gliding and swiping the handle work without triggering the system's own gestures
