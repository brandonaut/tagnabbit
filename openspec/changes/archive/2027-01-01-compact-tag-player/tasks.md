# Tasks

Verify UI in the browser as described in `CLAUDE.md`, at 390x844, 844x390 and 1280x800 unless a task names others.
The dev server uses HTTPS when `.certs/` has a certificate.
Tag 2252 has five tracks and three videos, 6958 has nine tracks, 1056 has only videos, and 2093 has only a file that can't be played.

## 1. Shared parts

- [x] 1.1 Move the animation from `PitchPipePanel` into `src/useGrowFromButton.ts` without changing it. Verify that the pitch pipe opens from and closes into its button on the Tags screen, a tag page and the Player screen with tracks, that closing halfway doesn't jump, that reduced motion shows no movement, and that the `panelOrigin` tests pass
- [x] 1.2 Move the look and fading of the pitch pipe pill into `FloatingPill`, and use it in `PitchPipeButton`. Verify that the button looks the same as before on tags with and without a key, in light and dark, faded and pressed

## 2. Pill and card

- [x] 2.1 Split `TagPlayer` into the pill and the card, with playback above both, and give `TagPage` the closing phase. Verify on tag 2252 that either half works, that a track keeps playing while the player opens and closes, that a video stops when closing starts, and that leaving the tag stops the track
- [x] 2.2 Show the right form of the pill for each kind of tag. Verify tags 2252, 1056 and 2093, a tag with nothing to play, and a tag with tracks but no sheet music
- [x] 2.3 Add the play button's states: play, pause, loading with cancel, and the progress ring. Verify on a slowed network that cancelling works, that the ring follows the track and a seek, and that the accessible name includes the track
- [x] 2.4 Open the card when a track fails while it is closed. Verify offline that the message shows and is in an alert, that pressing play again retries, and that a cancelled download opens nothing
- [x] 2.5 Animate the card out of the pill and back with the shared hook. Verify in portrait and landscape, when closing halfway, when the pitch pipe opens instead, and with reduced motion
- [x] 2.6 Handle the keyboard. Verify that focus moves to the title bar on opening and back to the pill on Escape, that Escape with the dots menu open closes only the menu, and that the invisible pill can't be focused

## 3. Sharing the screen

- [x] 3.1 Fade the pill with the header instead of hiding the player in `TagPage`. Verify with no track played, while playing and while paused that a tap fades both pills and the next brings them back, that the faded pill works without showing the header, and that a tap with the player open closes it and hides the header
- [x] 3.2 Publish the player's size only while it is open, and the pill's height separately. Verify that the last line of a long sheet clears the pill, the open player and the pitch pipe at 1x and zoomed in, that pinching there doesn't jump, and that "Link copied" and "Update available" cover neither pill, also at 568x320 with the player open
- [x] 3.3 Put the pitch pipe card at the bottom in portrait, and above the pill below 384px. Verify at 320x568, 360x740, 390x844, 568x320 and 667x320 that the card and the pill don't overlap, that the pill works while the card is open, and that the card is in the corner on a tag without a pill at 360x740
- [x] 3.4 Check the open player against the smallest screens. Verify tags 2252 and 6958 at 320x568, 568x320 and 667x320 that the header and the pitch pipe pill stay clear and every track can be reached

## 4. Documentation and integration

- [x] 4.1 Update `CLAUDE.md` (tag player, pitch pipe panel, shared sizes and key files), comments in `src` that mention the player bar, and the Purpose of `openspec/specs/tags/track-player/spec.md`. Verify that every file and variable `CLAUDE.md` names exists
- [x] 4.2 Go through the change's scenarios in portrait and landscape, light and dark. Verify that the console has no errors and that `bun run lint`, `bun run test` and `bun run build` pass
- [ ] 4.3 Try it on a real phone. Verify that the pill is easy to hit, that the faded pill can be seen over dense music, that the first play works on iOS, and that the animation is smooth
