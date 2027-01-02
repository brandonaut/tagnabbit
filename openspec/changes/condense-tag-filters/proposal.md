# Proposal

## Why

On a phone, the filters and Surprise Me wrap onto three rows, so the first result starts about 350px down the Tags screen. Most searches don't need the filters: 94% of tags have 4 parts and 85% are of the type Barbershop.

## What Changes

- Move the Type, Parts and Learning tracks filters into a card that opens from a filter button beside the search box. Changes still apply at once. The card also has "Clear filters".
- Show the number of active filters on the button, and each active filter as a chip that removes it when tapped.
- Move Surprise Me to the title row. It is disabled, instead of missing, until there are tags to sample.
- When filters are set and nothing is listed, say so and offer "Clear filters", in the All view when searching and in the Favorites view.

With two filters set, results start about 85px higher on a 390px wide phone, and about 130px higher with none.

Not included: new filters, and changes to what the filters, search or Surprise Me match, to the URL, or to the All view listing nothing while the search box is empty.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tags/browsing`: where the filters and Surprise Me are, how active filters are shown and removed, and what the empty states say and offer

## Impact

- **Tags screen:** `TagsPage` gets a new layout, and the filter button, card and chips become new components.
- **Docs:** the key files in `CLAUDE.md`, and the screenshots used by the README and the install prompt.
- **URLs, stored data and dependencies:** no changes. Existing links with filters keep working.
