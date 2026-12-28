# Design

## Context

See proposal.md for motivation. What shapes the approach:

- Playback runs through one `<audio>` element, and through Web Audio only once Mono is on (`src/trackPlayback.ts`, `src/stereoGraph.ts`). The Player screen uses the same graph.
- iOS only starts sound during a tap, but a track's channels are only known after it has been downloaded.
- The open player just fits its height limit on small landscape phones, so another row of controls doesn't fit.
- In a survey of 22 tags with all four parts as MP3 (December 2026), comparing Lead and Bass, similarity is the correlation of a track's two channels:

| Similarity | Tags | What they are |
| --- | --- | --- |
| Up to 0.2 | 11 | Cleanly split |
| 0.2 to 0.5 | 1 | Split, with some of each in both channels |
| 0.5 to 0.8 | 3 | Mixed, with the part towards one side |
| Above 0.85 | 7 | The same or nearly the same in both ears |

- In 9 of the 11 cleanly split tags, Lead and Bass had the same length and could be compared. In all 9, the right channels were alike and the left ones weren't, so the part is on the left. The other two didn't allow a conclusion.
- One of 11 full mixes had a similarity of 0.15, so full mixes can't be recognized by sound.

## Goals / Non-Goals

**Goals:**

- One simple rule for each kind of track, with no setting for the kind

**Non-Goals:**

- Separating voices that are mixed together
- Detecting or showing which side the part is on
- Changing the Player screen

## Decisions

### Compare the channels when a track loads

After the download, the file is decoded and the correlation of its channels calculated. Below 0.5, a part track counts as split. Full mixes are ruled out by their track field, and MIDI is rendered by the app in a single channel.
The cutoff lies in the gap between the leaky splits, up to 0.47 including tag 2627, and the mixed tracks, from 0.54 (tag 6852). Above it, the slider could barely turn the part up or down.
Results aren't stored, as decoding a typical track is quick and the audio is in memory anyway. Doing this ahead of time for the snapshot would mean downloading about 13,000 files. A switch for the user to set the kind would be exact, but leaves the work to them.
A track whose channels can't be compared, such as a silent one or one that only the `<audio>` element can decode, counts as not split.

### Label the channels, not the parts

The slider's ends are L and R, with L on the left, and its value reads like the Balance on the Player screen, such as "Center" or "50% L". This is correct whichever side the part is on. Naming the ends "My part" and "Others" would rely on the part being on the left. The survey found no exception, but checking it would need a second track of the same tag, and more downloads.

### One mix for every part track

A part track is always played as `left × p + right × (1 − p)` in both ears. `p` is the slider position for split tracks, from 1 at L to 0 at R, and one half for others. Its ends are full volume and nothing can distort, as the two shares always add up to one.
Full mixes bypass this and keep their two channels. The kind changes when a new track takes over, together with its audio.

### Build the graph in the tap for part tracks

Whether a track is split isn't known during the tap, so the Web Audio graph is created and resumed whenever the user plays or chooses a part track. Full mixes and MIDI tracks played on their own still don't need it.
Baking the mix into a new file would avoid Web Audio, but the slider would then have to rebuild it at every move.

### The slider takes the place of Mono, beside Speed

Speed shrinks to its value while the slider is shown, and takes the whole row otherwise. This keeps the player's height, so the floating button and the sheet's scroll range don't jump when switching tracks.
The slider snaps to the middle when close to it.

### Remember the position like other settings

The position is kept in `localStorage`, in place of `trackMono`. If the tag player hasn't been released by then, the old key needs no cleanup. Otherwise it is left behind, which is harmless.

## Risks / Trade-offs

- [iOS can suspend Web Audio, and part tracks now always use it] → Resume it on every play. Test on a real iPhone, including after a call and after locking the screen.
- [A track near the cutoff gets the wrong treatment, or one part of a tag gets a slider and another doesn't] → Accepted. It still plays all voices in both ears by default.
- [A leaky split doesn't silence the other side at the ends] → Accepted, as it still brings the part out.
- [L and R don't say which side the part is on, and could suggest sound moving between the ears] → Accepted. Moving the slider makes both clear at once.
- [Decoding takes extra time and memory before the first play] → Decode at a reduced sample rate, and measure it with a slowed-down CPU.
- [Full mixes can no longer be played in mono] → Accepted. Phones have a system setting for listening with one ear.
