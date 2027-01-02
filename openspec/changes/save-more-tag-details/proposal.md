# Proposal

## Why

Tagnabbit drops much of what barbershoptags.com knows about a tag, including its lyrics and the notes on how to sing it. Singers have to open the website to read them, and the app can't build on data it doesn't have.

## What Changes

- Save these details with each tag: lyrics, notes, who sang it and when, who recorded the learning tracks and how, the year it was arranged, its collection and number in it, and its notation file.
- Show them in the Tag details dialog, where the notation file is a download link.
- Keep the dialog usable with long texts: its content scrolls while the title and Close button stay in place.
- Existing users' saved tag lists are replaced once after the update, from the list bundled with the app.

Not included: searching or filtering by the new details, opening notation files in the app, using the recording style in the player, and making web addresses in notes tappable.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tags/tag-header`: the tag details dialog lists the new details, links to the notation file and handles long texts

## Impact

- **Data:** `Tag` gains fields. This affects the API parser, the cached catalog, individually fetched tags, favorites and the bundled snapshot, which must be regenerated.
- **Tag page:** the dialog in `TagHeader`, and how `TagPage` and `resolveTag` recognize tags saved by older versions.
- **Download size:** the snapshot grows from about 490 KB to about 1,010 KB compressed, mostly from lyrics and notes.
- **Network:** a notation file is fetched from barbershoptags.com only when the user taps its link.
- **Dependencies:** none added.
