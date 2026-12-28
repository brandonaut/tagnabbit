# Tasks

Verify UI in the browser as described in `CLAUDE.md`, at 390x844 and a desktop size unless a task names others.
Archive `add-tag-track-player` before this change, as it introduces the capability changed here.
Known tags: 7374 and 2627 are split, 2214 is the same in both ears, 57 is mixed with the part to one side, and 6786 has a full mix with very different channels.

## 1. Telling tracks apart

- [ ] 1.1 Add a function that decides from two channels whether a track is split. Verify with unit tests for separate, leaky, mixed, identical, opposite-phase, silent and single channels
- [ ] 1.2 Decode each downloaded part track and pass its kind along when it takes over. Verify with the known tags, with a track that can't be decoded this way, and that a full mix or MIDI track is never split. Verify that the check takes under 1 second for tag 923's 1.4 MB file with CPU throttled 4x

## 2. Playing the mix

- [ ] 2.1 Add the part mix to `src/stereoGraph.ts`. Verify by measuring both outputs at both ends and the middle for one and two channels, and that Balance and Mono on the Player screen give the same output as before
- [ ] 2.2 Use it in `TrackPlayback` for part tracks, built during the tap, and play full mixes as recorded. Verify the measured output when switching between a full mix, a split track and a mixed one, both playing and paused
- [ ] 2.3 Remember the slider position in place of `trackMono`. Verify with unit tests, including a damaged value, and in the browser that it survives a reload and another tag

## 3. The slider

- [ ] 3.1 Replace the Mono button with the slider in `TagPlayer`. Verify the labels, the snap to the middle, keyboard use, the spoken values and a touch target of at least 44 pixels
- [ ] 3.2 Keep the player's height when the slider comes and goes. Verify at 390x844, 667x320, 844x390 and 320x568 with tag 7374, and that all track controls are visible without scrolling
- [ ] 3.3 Update `CLAUDE.md` (tag player and key files). Verify that every file it names exists

## 4. Integration

- [ ] 4.1 Go through the change's scenarios in light and dark. Verify that the console has no errors and that `bun run lint`, `bun run test` and `bun run build` pass
- [ ] 4.2 Try it on a real iPhone and an Android phone. Verify that a part track starts with the first tap, that the slider works while playing, and that sound comes back after locking the screen
