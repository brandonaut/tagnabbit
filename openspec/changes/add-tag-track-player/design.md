# Design

## Context

See proposal.md for motivation. What shapes the approach:

- `Tag` only stores `hasLearningTracks`. Tags are saved in four places: the IndexedDB catalog, individually fetched tags, favorites in `localStorage`, and the bundled snapshot.
- Track URLs on barbershoptags.com redirect to a file that allows cross-origin reads but ignores range requests. The direct file URL is the reverse. A redirected track can't be seeked while it streams, and a direct one can't go through Web Audio.
- In a survey of the live catalog (7,212 tags, December 2026), 3,975 tags had audio files: nearly all MP3, some M4A, one OGG, 265 tags with only MIDI and 9 with only WMA. Every track URL had the same form.
- In 20 sampled tags, the full mix and bass had the same length in 9, and all tracks in those lined up. In most others the full mix was offset or cut differently.
- Sampled files were about 400 KB at the median and 1.4 MB at most.
- `sheetZoom.ts` repeats the layout math of `ZoomableSheet`, including the space below the sheet.

## Goals / Non-Goals

**Goals:**

- One playback path for every audio format
- Follow the existing patterns for shared sizes, file caching and remembered settings

**Non-Goals:**

- Sharing UI with the Player screen, whose playlist, waveform and balance don't apply here
- Realistic instrument sounds for MIDI
- Lock screen controls

## Decisions

### Store formats and videos, not URLs

`Tag` gets `tracks`, a map from track field (`AllParts`, `Tenor`, …) to file type, and `videos`, a list of `{ code, kind, by }` that includes the teaching video. Track URLs are built from the tag id and field.
Storing about 13,000 near-identical URLs would add over 1 MB to the snapshot.
Both fields are optional: a missing `tracks` marks a record from an older version, while an empty one means the tag has none.
`hasLearningTracks` is removed, and a helper decides from `tracks` whether a tag is playable, so the filter and the player can't disagree.
Video codes go into URLs, so the parser keeps only those that look like YouTube ids.

### Replace old catalogs from the bundled snapshot

The catalog metadata gets a format version. When it is missing or old, `useTagCatalog` seeds from the snapshot as if there were no cache, and the usual staleness check follows.
This works offline and reuses existing code. Downloading the whole catalog instead would leave the filter wrong until it finished, and would send every user to the API at once.
If seeding fails, the old list is kept and the next start tries again.
Tags newer than the snapshot are missing until the next refresh, as they are for a new user; links to them still resolve live.

### Older favorites borrow from the catalog

The Favorites view fills in missing `tracks` from the catalog by id when filtering. Favorites are not rewritten.
New favorites are saved without `videos`, which only the tag page needs and which it gets from the catalog. This keeps `localStorage` small.
`resolveTag` treats individually fetched tags without `tracks` as missing and fetches them again, falling back to the old record when that fails.

### Download whole tracks, then play from a blob

A track is fetched through its redirecting URL and played from an object URL in one `<audio>` element.
This gives reliable seeking, mono and offline storage at the cost of a short wait before the first play. Streaming the direct URL would start sooner but rules out mono and storage.

### One file cache module for sheets and tracks

The storage and eviction logic in `sheetMusic.ts` moves into a shared module that takes a cache name, a size limit and a check for favorites. Sheet music keeps its cache name and `localStorage` key, so nothing already stored is lost.
Tracks get their own 50 MB, so that listening never evicts sheet music. A track belongs to a favorite if its tag id does.

### Track lengths decide whether to keep the place

The new track loads in the background while the old one plays. Once its length is known, it takes over at the current position if the lengths match to 0.1 s, and otherwise at zero.
Always keeping the time would often land a second or more off, because switching from the full mix is the most common case. Matching by audio analysis would be more precise but isn't worth its cost.
Each request has a number, and only the latest may take over.

### Web Audio only when Mono is used

Mono needs Web Audio, but plain playback doesn't. The graph is built the first time Mono is on, because an `AudioContext` can be suspended by the system and adds failure modes on phones.
The graph moves out of `PlayerPage` into a small shared module, since both screens downmix the same way.

### MIDI is rendered to audio before playing

A MIDI file is parsed into notes, rendered with `OfflineAudioContext` using a few sine partials and a soft envelope, and wrapped as a WAV blob. From there it is an ordinary track, so the slider, speed and mono need no MIDI code.
Playing notes live would need its own clock, seeking and speed handling. A library with instrument samples would sound better but adds megabytes.
The parser is separate from the renderer so it can be unit tested. It handles formats 0 and 1, running status and tempo changes, skips percussion, and rejects anything else. Rendering is limited to 5 minutes. The original file is what gets cached.

### The bar is fixed, and publishes its height

`TagPage` renders the player as a fixed bar whose offsets use `--panel-bottom` and `--panel-right`, so it moves aside for the pitch pipe. It publishes its own height as `--track-player-height`, as other elements do through `publishHeight`.
The floating button, messages and the space below the sheet add that variable. The value stays while the bar is hidden, so the button doesn't move and the sheet doesn't shift.
`sheetZoom.ts` gets the same extra space, or ending a pinch would snap the sheet back behind the player.

### The same layout in both orientations

In landscape the player is a 390px wide card in the bottom left corner, with the portrait layout inside. It is flush with the corner on phones and set off from the edges on larger screens. It publishes its width as `--track-player-width`, so messages can stay beside it.
A full-width bar with two columns was built first. It kept more of the sheet's height free on phones, but put the controls in other places than in portrait, and far apart on desktop.


### Videos use the privacy-enhanced embed

An iframe from `youtube-nocookie.com` is created when a video is chosen, and removed to stop it. The YouTube IFrame API would allow pausing, but loads a script into the app.

## Risks / Trade-offs

- [iOS may refuse to play audio that starts after a download, because the tap is over] → Reuse one `<audio>` element and unlock it during the tap. If play is still refused, show the play button again with the track loaded. Test on a real iPhone.
- [barbershoptags.com stopped answering during the survey after about 200 downloads, possibly rate limiting] → Download only what the user asks for, never ahead of time. Show an error with a retry.
- [Only one real MIDI file could be inspected] → Test at least 20 during the build. Files that fail get the download link.
- [The open card covers much of the sheet on a phone held sideways] → One tap on the sheet closes and hides it, and the sheet can still be scrolled clear of it.
- [The filter counts a MIDI or M4A file that later fails to play] → Accepted, as checking would mean downloading every file.
- [Two tracks can share a length without lining up] → None of the sampled ones did, and the user can seek.
- [The snapshot grows with videos and formats] → Measure it, and check that it stays below the service worker's precache size limit.
- [YouTube may change its embed or thumbnails] → Every video keeps a plain link.

## Migration Plan

1. Regenerate the snapshot with the new fields in the same release as the code. Without it, updated apps would seed a list without track details.
2. On first start after the update, old catalogs are replaced as described above.
3. To roll back, release the previous code. It ignores the new fields, but its filter is hidden, so the missing `hasLearningTracks` has no effect.
