# Design

## Context

See proposal.md for motivation. What shapes the approach:

- `TagsPage` holds the filters in state, writes them to the URL, and decides whether a change replaces the Surprise Me sample (`handleFilterChange`).
- The filter row is hidden until `source` is set, which for All means until the catalog has loaded.
- The dots menu in `TagHeader` is the app's existing dropdown: a full-screen transparent backdrop (`z-[100]`) and a card (`z-[101]`), above the tab bar and the pitch pipe.
- The title on the Player screen matches `AppTitle` in size and position (`PlaylistList.tsx`).

The layout was chosen from interactive mockups. At 390px wide, results started at 352px in the current layout, at 265px in the new one with chips, and at about 218px without.

## Goals / Non-Goals

**Goals:**

- One layout for every screen size. The column is at most 672px wide, so desktop needs no version of its own
- No change to the filter state, the URL or the search

**Non-Goals:**

- A dropdown component shared with the dots menu. That one is a menu with arrow keys, this one holds form fields. They share only their look
- An opening animation, as the dots menu has none

## Decisions

### The filters stay in TagsPage, the controls move out

`src/FilterMenu.tsx` has the button and the card, and `src/FilterChips.tsx` the chips. Both get the filters and call back with a partial change, so everything still goes through `handleFilterChange`, including its rule for the sample. Clearing is a change that resets all three. Whether the card is open is state in `FilterMenu`, and isn't kept in the URL or history.

### An absolutely positioned card with a backdrop

The card hangs under the button, aligned with the right edge of the search row, and scrolls with the page. The backdrop makes the first tap outside only close the card, as with the dots menu, instead of also opening a tag.

Alternatives: a bottom sheet hides results and would need another form on desktop, and an expanding section pushes the results down. A native `popover` would bring closing for free, but it is placed relative to the screen, and CSS anchor positioning is too new to rely on.

The card keeps the native selects, which suit the long type names and need no keyboard handling of their own. It is a labeled `<dialog open>` that isn't modal, rather than a `menu`, whose role doesn't allow form fields. `PitchPipePanel` already looks for `dialog[open]` before it reacts to Escape, so one key press doesn't close both.

### Low screens get a wider, lower card

Stacked, the card is about 260px high and starts about 115px down, which doesn't fit a phone held sideways. There (`low:`) Type and Parts sit side by side. The card is above the tab bar, so it may cover it.

### Focus

Opening moves the focus into the card. Closing with Escape, the button or the backdrop returns it to the button, and tabbing out of the card closes it. Removing a chip, or using "Clear filters" in an empty state, removes the focused control, so the focus moves to the filter button. It doesn't go to the search box, which would open the keyboard on phones.

### Short names for the chips

The chip drops a trailing part in parentheses from the type, which covers "Female Barbershop (incl. SAI, HI, etc)" without a list of names that could become outdated. The names come from a small function with tests, and the value in the URL stays the full one.

### Surprise Me doesn't move the title

The title row keeps its current height, and the button, which is taller than the title, extends over the padding with a negative margin. Otherwise the title would jump between the Tags and Player screens. The row may wrap with very large fonts.

## Risks / Trade-offs

- [Filters are harder to discover] → The button sits beside the search box, and the count and chips show what is active
- [Changing a filter takes one more tap] → The card stays open for several changes, and removing a filter takes one tap on its chip
- [With an empty search box in All, setting a filter shows no results] → As before. The chips at least show that it was set
- [Escape in an open select might also close the card] → Check in the browser. Closing only the select is preferred, but either is acceptable
