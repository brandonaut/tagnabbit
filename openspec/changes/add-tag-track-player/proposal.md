# Proposal

## Why

More than half of the tags on barbershoptags.com have learning tracks, and others have videos to learn from, but Tagnabbit can show neither. Singers have to leave the app, and the sheet music, to hear a tag.

## What Changes

- Add a player bar at the bottom of tag pages that have tracks or videos. It opens into the full controls while the sheet music stays on screen.
- Play the full mix, the individual parts and any extra tracks, with a position slider, 5-second skips, speed and mono. Mono is remembered; speed resets on leaving the tag.
- Play MIDI tracks with a built-in tone. For files that can't be played, such as WMA, offer a download link.
- Keep played tracks for offline use, up to a storage limit.
- List a tag's YouTube videos in a Videos tab and play them inside the app.
- Turn on the Learning tracks filter on the Tags screen, counting only tags with audio the app can play.
- Store which tracks and videos each tag has. Existing users' saved tag lists are replaced once after the update.

Not included: separating a part from the others in stereo tracks, repeat, playing on after leaving the tag, and sending tracks to the Player screen.

## Capabilities

### New Capabilities

- `tags/track-player`: the player bar on tag pages: when it appears, how it opens and closes, and how it shares the screen with the sheet, header, floating button and pitch pipe
- `tags/learning-tracks`: choosing and playing a tag's audio tracks, including MIDI, unplayable files and offline use
- `tags/videos`: listing and playing a tag's YouTube videos

### Modified Capabilities

- `tags/browsing`: adds the Learning tracks filter
- `tags/sheet-music`: the sheet can be scrolled clear of the player

## Impact

- **Data:** `Tag` gains its track formats and videos, replacing `hasLearningTracks`. This affects the API parser, the cached catalog, individually fetched tags, favorites and the bundled snapshot, which must be regenerated.
- **Tag page:** `TagPage`, `ZoomableSheet`, `sheetZoom.ts`, `PitchPipeButton` and `PitchPipePanel` make room for the player.
- **Tags screen:** `TagsPage` and `searchTags.ts` for the filter.
- **Storage:** a second file cache of up to 50 MB beside the one for sheet music.
- **Network:** tracks come from barbershoptags.com, and videos and their thumbnails from YouTube.
- **Dependencies:** none added.
