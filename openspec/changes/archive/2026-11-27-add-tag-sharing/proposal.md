# Proposal

## Why

Each tag already has its own directly loadable URL, but the tag page offers no way to send it to someone, and the installed app has no address bar to copy it from. Sharing also brings people straight to a tag page, where the Back button has nowhere in the app to go.

## What Changes

- Add a share button to the tag page header.
- The button opens the operating system's share sheet with the tag's ID, title, alternate title, arranger and URL.
- Where sharing through the system is unavailable or fails, the button copies the tag's URL and confirms it.
- The tag page's Back buttons (header and "Tag not found") go to the tags screen when there is no earlier screen in the app.

Out of scope: per-tag link previews in messaging apps, sharing from tag lists, sharing sheet music files, and controlling whether a link opens in the installed app.

## Capabilities

### New Capabilities
- `tags/sharing`: Sharing a link to an individual tag from its detail page.

### Modified Capabilities
- `app/routing`: Adds the behavior of the in-app Back button on a tag screen, including when the screen was opened directly.

## Impact

- `src/TagPage.tsx`: share button, copy confirmation, Back buttons.
- `src/hashLocation.ts`: records which history entries have an earlier in-app screen.
- New module and tests for building and sending the share content.
- No new dependencies, and no changes to data, caching or the URL format.
