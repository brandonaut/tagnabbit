# Tasks

## 1. Shared pieces

- [x] 1.1 Add `formatKeyWithMode` to `src/formatKey.ts` with unit tests for major, minor, Dorian, sharps and flats, a value without a colon, and an empty value; verify `bun run test` passes
- [x] 1.2 Add a `TagNumber` badge component with the design's values, taking its content as children and giving matches inside it the normal text color; verify `bun run build` passes
- [x] 1.3 Use `TagNumber` at 13px in `src/TagListItem.tsx`; verify in the browser that both views show the badge, and that a search for "18" gives readable highlighted digits in light and dark

## 2. Tag header

- [x] 2.1 Create `src/TagHeader.tsx` with the muted Back chevron, wrapping title with the flowing badge, alternate title, arranger and key line, and favorite heart, and use it in `TagPage`; verify with tags 1809 (short), 36 (wraps) and 4678 (longest) that nothing in the title or badge is cut off
- [x] 2.2 Verify the arranger and key line with tag 4 at 320px: the arranger is shortened and the key is shown in full; verify a tag with only one of the two has no separator
- [x] 2.3 Put the header in normal flow when there is no sheet music and remove `pt-14`; verify that the "no sheet music" and load error messages are fully visible under a wrapped title, and that nothing jumps when a sheet loads

## 3. Actions menu

- [x] 3.1 Add the dots button and menu with Share and Tag details, and remove the two header icons; verify that Share still opens the share sheet or shows "Link copied", and that tapping the sheet closes the menu without hiding the header
- [x] 3.2 Add keyboard and focus handling to the menu; verify opening, arrow keys and Escape using only the keyboard
- [x] 3.3 Move the details dialog into `TagHeader`, adding Escape and focus handling; verify that Close, a tap outside and Escape each close it and return focus to the dots button

## 4. Integration

- [x] 4.1 Add the new components to the key files table in `CLAUDE.md` and update the `formatKey.ts` row; verify every path in the table exists
- [x] 4.2 Check the tag page and tag lists at 390x844 and a desktop size, in light and dark; verify that hiding and showing the header works, the tab bar and tuner are unaffected, and the console has no errors
- [x] 4.3 Run `bun run lint`, `bun run test` and `bun run build`; verify all pass
