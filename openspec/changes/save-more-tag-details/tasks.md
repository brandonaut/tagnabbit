# Tasks

Verify UI in the browser as described in `CLAUDE.md`, at 390x844 and 1280x800 unless a task names others.

## 1. Data

- [x] 1.1 Add the new fields to `Tag` and `parseTagsXml()`, with `notation` as a lowercase file type. Verify with tests in `src/api/tags.test.ts` for filled and empty fields, line breaks in lyrics, and a tag whose own `SungBy` is empty while its video has one
- [x] 1.2 Extend the URL builder in `src/tracks.ts` to notation files. Verify with a test that the URL matches the form in design.md
- [x] 1.3 Add the helper that recognizes tags from older versions and use it in `resolveTag` and `TagPage`. Verify by extending `src/resolveTag.test.ts`: a saved tag with `tracks` but no `lyrics` is fetched again, and is used as it is when that fails
- [x] 1.4 Leave the new fields out of saved favorites. Verify in `src/cache/favorites.test.ts`
- [x] 1.5 Raise `CATALOG_FORMAT` to 3 and run `bun run fetch-tags`. Verify that the snapshot has the new fields, that all notation types in it have a name or fall back to their extension, and report its size before and after, raw and gzipped
- [x] 1.6 Update the data flow notes in `CLAUDE.md` for the new fields and the older-version check. Verify that they match the code

## 2. Tag details

- [x] 2.1 Add `src/tagDetails.ts`, which formats the collection, the singer with year, the track style, and the notation label, and list it under key files in `CLAUDE.md`. Verify with tests, including an unknown collection, an unknown notation type, and a singer without a year
- [x] 2.2 Show the new rows, the notation link, and the lyrics and notes blocks in the dialog. Verify in the browser on a tag with all or most of them and on one with none, in light and dark themes, and that the link downloads the file
- [x] 2.3 Limit the dialog's height and scroll only the details. Verify at 390x844, 844x390 and 1280x800 with the longest notes in the snapshot and with notes that contain a long web address: Close stays visible, nothing scrolls sideways, the content can be scrolled by keyboard, and Escape, a tap outside and Close return focus to the dots button

## 3. Integration checks

- [x] 3.1 Verify the update: save a format 2 list in the browser from the current snapshot, load the new build, and check that the list is replaced and a tag opened directly on that first start shows the new details
- [x] 3.2 Compare the time until the tag list is ready with the old and new snapshots, with 4x CPU throttling, and report both
- [x] 3.3 Verify that searches return the same results as before the change, and that `bun run lint`, `bun run test` and `bun run build` pass
