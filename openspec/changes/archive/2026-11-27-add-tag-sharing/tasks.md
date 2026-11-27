# Tasks

## 1. Back button

- [x] 1.1 Mark history entries in `navigate` (`src/hashLocation.ts`) and add `goBack()`; verify with new tests in `src/hashLocation.test.ts` covering push, replace with and without state, and both `goBack()` paths (`bun run test`)
- [x] 1.2 Use `goBack()` for both Back buttons in `src/TagPage.tsx`; verify in the browser that Back returns to prior results (including a Surprise Me sample, also after refreshing the tag page), and that a directly loaded valid and invalid tag URL both go to `/tags` without the browser's back button returning to the tag

## 2. Sharing

- [x] 2.1 Add `src/shareTag.ts` for the text, URL and share-then-copy outcome; verify with `src/shareTag.test.ts` covering each combination of alternate title and arranger, the URL, shared, cancelled, unsupported, share error and copy failure (`bun run test`)
- [x] 2.2 Add the share button and status message to `src/TagPage.tsx`; verify in the browser at 390x844 and desktop that the header fits, "Link copied" appears and clears, the clipboard holds the tag URL, a stubbed `navigator.share` receives the title, text and URL, and the console has no errors
- [x] 2.3 Update `CLAUDE.md` (key files table and navigation notes) and remove "Make tags shareable" from `TODO.md`; verify the text matches the implementation

## 3. Integration

- [x] 3.1 Verify `bun run lint`, `bun run test` and `bun run build` pass
- [x] 3.2 Have the user try the share sheet on a phone against an HTTPS build and confirm what the receiving apps show
