# Proposal

## Why

Many learning tracks have the singer's part on the left and the other parts on the right, so that it can be brought out or left out. Tag pages only offer Mono, which mixes the two evenly. Someone learning a tag gets more from hearing their part alone, or singing it against the others.

## What Changes

- Add a slider from "Others" to "My part" for tracks that are split this way, in place of the Mono button. The mix plays in both ears, so it also works with one earbud.
- Tell split tracks from others by comparing their two channels, as the site doesn't say which is which.
- Play other part tracks, such as part-predominant ones, the same in both ears, without a control.
- Play full mixes as recorded.
- Remove the Mono button. Its middle setting lives on as the middle of the slider. Hearing the part in one ear and the others in the other is no longer possible.

The Player screen keeps its Balance and Mono.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tags/learning-tracks`: replaces Mono with the part slider, and defines how each kind of track is played

## Impact

- **Depends on:** `add-tag-track-player`, which introduces this capability and has to be archived first.
- **Code:** `src/trackPlayback.ts`, `src/stereoGraph.ts`, `src/TagPlayer.tsx`, and the remembered mono choice in `src/cache/trackMono.ts`.
- **Dependencies:** none added.
