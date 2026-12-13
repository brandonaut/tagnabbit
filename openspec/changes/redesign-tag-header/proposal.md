# Proposal

## Why

The tag page header gives its strongest color to the back button, while the title and tag number, which tell singers what they are looking at, are small and muted. Three action icons also take so much width that titles are often cut off on a phone.

## What Changes

- The back button becomes a plain muted chevron.
- The title is larger and wraps instead of being cut off. The alternate title moves to its own line below it.
- The tag number becomes a tinted badge that flows after the last word of the title.
- The line under the title shows the arranger and the key, separated by a dot. The key was previously only in the tag details.
- Share and Tag details move into a dots menu. The favorite heart stays in the header.
- The header's bottom line becomes a shadow.
- Search results and favorites show the tag number in the same badge style.
- The "no sheet music" and error messages stay clear of the header whatever its height.

Not changing: tall sheet music still starts underneath the header, tapping the sheet still hides the header, and search results still show the key without major or minor.

## Capabilities

### New Capabilities
- `tags/tag-header`: what the tag page header shows about a tag, its controls, and its actions menu

### Modified Capabilities
- `tags/sharing`: the share control moves from the header into the header's actions menu
- `tags/browsing`: listed tags show their number as a badge that stays readable when it contains a search match

## Impact

- `src/TagPage.tsx`: header markup, details dialog and message layout
- `src/TagListItem.tsx`: tag number
- `src/formatKey.ts`: a second format that includes the mode
- New components for the header and the shared badge
- `CLAUDE.md`: key files table
- No new dependencies, and no API or stored data changes
