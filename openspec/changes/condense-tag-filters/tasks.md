# Tasks

Verify UI in the browser as described in `CLAUDE.md`, at 390x844 and 1280x800 unless a task names others.
The dev server uses HTTPS when `.certs/` has a certificate.
Searching "heart" with the type SATB and 8 parts should list nothing; if the catalog has changed, pick another combination.

## 1. Filter card

- [x] 1.1 Add `src/FilterMenu.tsx` with the button, its count and the card with Type, Parts, Learning tracks and "Clear filters", and use it beside the search box in `TagsPage` in place of the filter row's controls. Verify that every filter updates the results and the URL with the card open, that the results don't move when it opens, that "Clear filters" keeps the query and view, and that a reload restores the filters
- [x] 1.2 Close the card with the backdrop, Escape, the button and tabbing out, and handle the focus. Verify with the keyboard and by tapping a tag behind the card, and check that Escape with the pitch pipe also open closes only the card
- [x] 1.3 Put Type and Parts side by side on low screens. Verify at 844x390 and 568x320 that every control can be reached, and at 320x568 that the card fits the width
- [x] 1.4 Disable the button until the view has its tags. Verify with cleared site data and a slowed network that it enables in place, and that it works right away in the Favorites view

## 2. Chips and title row

- [x] 2.1 Add the function for the chip names with tests for a type with and without parentheses, parts and Learning tracks. Verify that `bun run test` passes
- [x] 2.2 Add `src/FilterChips.tsx` below the view toggle. Verify that each chip removes only its filter and the focus moves to the filter button, that three chips wrap at 320x568, and that no gap is left without filters
- [x] 2.3 Move Surprise Me to the title row, disabled until the view has its tags. Verify that it samples with filters in both views, that going back from a sampled tag restores the sample, that the title doesn't move between the Tags and Player screens, and that nothing overflows at 320x568

## 3. Empty states

- [x] 3.1 Mention the filters and offer "Clear filters" when nothing is listed, in both views. Verify all scenarios of "All view empty states" and "Favorites view empty states", and that the focus moves to the filter button after clearing

## 4. Documentation and integration

- [x] 4.1 Add the new files to the key files in `CLAUDE.md`. Verify that every file named there exists
- [x] 4.2 Retake the images in `public/screenshots/` that show the Tags screen, at their current sizes. Verify that the README and the web app manifest still point to them
- [x] 4.3 Go through the change's scenarios in light and dark. Verify that the console has no errors, that results start about 265px down at 390px wide with two filters set, and that `bun run lint`, `bun run test` and `bun run build` pass
