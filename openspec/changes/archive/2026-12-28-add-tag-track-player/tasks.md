# Tasks

Verify UI in the browser as described in `CLAUDE.md`, at 390x844 and a desktop size unless a task names others.
Don't download tracks in bulk: barbershoptags.com stopped answering after about 200 files during planning.

## 1. Track and video data

- [x] 1.1 Parse `tracks` and `videos` in `src/api/tags.ts` and replace `hasLearningTracks` with a playable-track helper. Verify with unit tests for all nine track fields, each file type, video order, duplicates, Facebook entries and malformed video codes
- [x] 1.2 Add the catalog format version and reseed old catalogs from the snapshot. Verify with a catalog saved by the current release that the app replaces it offline, and that a failed seed keeps the old list
- [x] 1.3 Fetch individually saved tags without `tracks` again in `resolveTag`, falling back to the old record, and leave `videos` out of saved favorites. Verify with unit tests
- [x] 1.4 Regenerate `public/tags-snapshot.json`. Verify that it has about 3,970 tags with a playable track, and that `bun run build` still precaches it

## 2. Learning tracks filter

- [x] 2.1 Fill in missing `tracks` of favorites from the catalog when filtering. Verify with unit tests, including a favorite missing from the catalog
- [x] 2.2 Replace the commented-out checkbox in `TagsPage` with a working filter, kept in the URL and in the Surprise Me snapshot. Verify in both views that it combines with a query, the other filters and Surprise Me, and survives a reload and the back button. Verify at 320px wide that the filter row wraps cleanly

## 3. Track loading and playback

- [x] 3.1 Move the caching logic of `sheetMusic.ts` into a shared module and add the track cache. Verify with unit tests for eviction order, favorites and missing Cache Storage, and that sheets cached by the current release still open offline
- [x] 3.2 Move the mono graph out of `PlayerPage` into a shared module. Verify that balance and mono on the Player screen work as before
- [x] 3.3 Build the playback hook: load, play, pause, seek, skip, speed, mono, end of track, and stopping on unmount. Verify that leaving during playback or loading leaves no sound, and that mono survives a reload while speed resets
- [x] 3.4 Add switching with the same-length rule and the latest-request check. Verify with unit tests for the rule, and in the browser with tag 2627 (same lengths) and tag 7374 (full mix differs)
- [x] 3.5 Handle failed downloads and tracks that can't be decoded. Verify offline and with a corrupted response, both on first play and while another track plays, that nothing broken is stored and that a retry works

## 4. Player bar

- [x] 4.1 Build the closed bar and the open player with track buttons, slider, times, skips, speed and mono. Verify with tags that have five tracks, nine tracks (8), only a full mix (923) and no full mix, and by keyboard, including Escape and focus
- [x] 4.2 Show unplayable files with a message and download link. Verify with a WMA-only tag
- [x] 4.3 Publish the bar's height, and move the floating button and messages above it. Verify the button, "Link copied" and "Update available", with the player open and closed
- [x] 4.4 Hide the bar with the header, closing it first if it's open. Verify that the track keeps playing, that the floating button stays in place when a closed bar hides, and that the next tap shows the closed bar
- [x] 4.5 Make the player and the pitch pipe close each other, and keep the closed bar beside the panel. Verify in both orientations while a track plays, and that the microphone is released
- [x] 4.6 Add the space below the sheet to `ZoomableSheet` and `sheetZoom.ts`. Verify with unit tests at 1x and 4x, and in the browser that the end of a long PDF clears the open player and that pinching doesn't jump
- [x] 4.7 Show the player as a card in landscape, with the portrait layout inside. Verify at 568x320, 667x320, 844x390 and 1280x800 that all track controls, the header and the floating button are visible and that messages don't overlap the player, and at 320x568 that everything can be reached
- [x] 4.8 Keep the screen on during playback on tags without sheet music. Verify that the wake lock is requested on play and released on pause

## 5. Videos

- [x] 5.1 Add the tabs and the video list. Verify with tags that have tracks and videos (4), only videos (1344) and an offline browser, and in the network log that nothing goes to YouTube before the list is shown
- [x] 5.2 Play videos in the player, with a link to YouTube. Verify that tracks and videos stop each other, that closing the player, the pitch pipe and the Tracks tab stop the video, and at 667x320 that the video is at least 200px tall

## 6. MIDI

- [x] 6.1 Write the MIDI parser. Verify with unit tests for formats 0 and 1, running status, tempo changes, overlapping notes, percussion, truncated files and unsupported kinds
- [x] 6.2 Render notes to a WAV blob and use it for MIDI tracks. Verify that tag 996 plays with a working slider, speed and mono, and that rendering takes under 2 seconds with CPU throttled 4x
- [x] 6.3 Try at least 20 MIDI files, spaced out and including tags with separate MIDI parts. Verify by ear that they sound right, that failures show the download link, and record what was tested
  - Rendered without errors on 2026-12-28. The user listened to MIDI playback and judged that it sounds good. Full mixes: 939, 948, 954, 996, 1178, 1803, 1904, 2079, 2423, 2820, 2839, 3389, 3601, 3890, 4180, 4702, 5101, 6909. Parts: 1302 Lead, 4702 Tenor and Bass, 5864 Bari. An empty file showed the download link

## 7. Documentation and integration

- [x] 7.1 Update `CLAUDE.md` (data flow, navigation, shared sizes and key files). Verify that every file it names exists
- [x] 7.2 Go through the change's scenarios once in portrait and landscape, light and dark. Verify that the console has no errors and that `bun run lint`, `bun run test` and `bun run build` pass
- [x] 7.3 Verify offline use with `bun run build && bun run preview`: a played track replays and an unplayed one shows the error
- [x] 7.4 Try it on a real Android phone. Verify that the first tap on play is enough, that mono works, and that sound stops on leaving the tag

Not tested: a real iPhone, as none was available. iOS may refuse to start a track after its download, in which case the play button should come back with the track loaded. Mono on iOS is also untested.
