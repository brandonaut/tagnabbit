# Design

## Context

See proposal.md for motivation. The chosen look comes from an interactive mockup (layout A, "One bar"): https://claude.ai/artifact/HSAbRJtemG624diU77chV4 (private to its owner). The values needed to build it are repeated below.

What shapes the approach:

- `TagPage` overlays the header on the sheet (`absolute`), and slides it away with a `translate` transform when the sheet is tapped.
- The "no sheet music" and error messages clear the header with a fixed `pt-14` (56px). The new header is usually taller than that.
- The details dialog has no Escape handler and does not manage focus.
- Vitest runs in a node environment, so only pure functions have unit tests. UI is checked in the browser.

### Visual values

| Element | Value |
| --- | --- |
| Back, heart and dots | 44x44px targets; 22px chevron, 20px heart, 22px vertical dots; `--text-muted` (a favorited heart uses `--accent`) |
| Header padding | 8px top and bottom, 6px right, 4px left; 8px gap between items |
| Title | 20px, weight 700, line height about 1.18 |
| Badge | weight 700, `--accent` text on a 16% `--accent` tint, 6px radius; 15px in the header, 13px in lists |
| Alternate title | 14px, normal text color, one line with an ellipsis |
| Arranger and key | 13px, `--text-muted`, separated by `·` |
| Surface | solid `--bg-surface` with a soft shadow in place of the 1px line |

## Goals / Non-Goals

**Goals:**
- One definition of the badge, used by the header and the lists.
- A header that can be any height without layout code depending on that height.

**Non-Goals:**
- Moving tall sheet music below the header. This was considered and turned down, so `tags/sheet-music` does not change.
- Showing major or minor in search results, or changing how the details dialog shows the key.
- A general-purpose menu component.
- Restyling the Back button of the not-found state.

## Decisions

### Let the title wrap without a line limit
The title and badge are inline content in one block, and the badge is an `inline-block` with `white-space: nowrap`.
Laying out all 6,867 titles at 390px gave 97.5% within two lines and only 4 titles needing four.
*Alternative:* a two-line limit. CSS line clamping would cut off the badge along with the title, so keeping the badge visible would mean measuring and trimming text in code, again on every resize.

### Separate `TagHeader` and `TagNumber` components
`TagHeader` holds the header, the menu and the details dialog, so focus can return to the dots button without passing refs through `TagPage`. `TagNumber` takes its content as children, so the list can pass highlighted digits.
*Alternative:* keep it all in `TagPage`, which already mixes loading, sheet display and the header.

### Small hand-written menu
Two items do not justify a dependency. The button uses `aria-haspopup="menu"` and `aria-expanded`, and the items use `role="menu"` and `role="menuitem"` with arrow keys and Escape.
Share is called directly from the item's click handler, because the system share sheet only opens in response to a user action.
*Alternative:* the native `popover` attribute. Its light dismiss lets the same tap reach the sheet, which would also hide the header.

### Full-screen backdrop outside the header
A transparent fixed backdrop closes the menu and stops the tap from reaching the sheet, as the details dialog does today. An element with a `translate` value becomes the containing block for fixed descendants, so a backdrop inside the sliding element would only cover the header. `TagHeader` therefore renders the backdrop, menu and dialog as siblings of the sliding element, all above it.
The menu is positioned from the dots button's bottom edge when it opens, since the header's height varies. It is `absolute` like the header, so the two scroll together.

### Native modal `<dialog>` for the details
`showModal()` provides Escape and keeps focus inside the dialog. Close and an outside tap call `close()` and the dialog's close event then updates the state and focuses the dots button, because nothing outside a modal dialog can take focus while it is open.
*Alternative:* keep the hand-built dialog and add its own Escape and focus handling.

### Put the header in normal flow when there is no sheet
With sheet music the header stays `absolute`. Otherwise it is in normal flow, so messages land below it at any height and `pt-14` goes away.
*Alternative:* measure the header and pad by its height, which needs a resize observer for the same result.

### Matched digits use the normal text color
Highlighted text inherits its color, so in dark mode a match in the badge would be gold on translucent gold, at roughly 3.3:1. Matches inside the badge use `--text` instead.

### `formatKeyWithMode` beside `formatKey`
`"Minor:G"` becomes `"G minor"` and `"Dorian:C"` becomes `"C Dorian"`. Values without a colon are returned trimmed. `formatKey` stays as it is for the lists.

## Risks / Trade-offs

- [A taller header covers more of the first staff on tall sheets: about 77px for "Lost" and 82px for a two-line title, against 61px today] → Accepted. Tapping the sheet hides the header.
- [At 320px about 28% of titles need three or more lines] → Accepted, since nothing is cut off and the header can be hidden.
- [Share and details each take one more tap] → The key, the detail most useful while singing, is now in the header.
- [Moving the header from normal flow to overlay when the sheet arrives could cause a visible jump] → The header is at the same position in both modes, and the sheet stays hidden until it is ready. Check this in the browser.
