# Design

## Context

- `#/tag/:id` already resolves on a direct load (`src/resolveTag.ts`), so sharing needs no routing or data changes.
- Both Back buttons in `src/TagPage.tsx` call `history.back()`.
- All in-app navigation goes through `navigate` in `src/hashLocation.ts`.
- `src/TagsPage.tsx` stores the Surprise Me sample in `history.state` and rewrites it with `replace: true`, passing `undefined` when there is no sample.
- Tests run in Vitest's node environment and cover `src/**/*.test.ts` only.

## Goals / Non-Goals

**Goals:**
- Share and Back logic that is testable outside React.

**Non-Goals:**
- A general toast system.
- Changing how `PWABadge` shows its messages.

## Decisions

### Mark history entries in `navigate`
`navigate` records in `history.state` that an entry has an earlier in-app screen:
- push: the new entry is marked.
- replace: the entry keeps whatever mark it had, even when the caller passes new or no state. Without this, `TagsPage`'s URL updates would erase it.

The mark is merged alongside the caller's state, so the sample snapshot stays where `TagsPage` reads it. A `goBack()` helper next to `navigate` calls `history.back()` on a marked entry and otherwise replaces the entry with `/tags`.

Alternatives: `history.length` counts pages from before the app was opened; `document.referrer` is unreliable for hash routes and installed apps; an in-memory counter is lost on refresh.

### Build the URL from its parts
Origin + `import.meta.env.BASE_URL` + `#/tag/<id>`, instead of `location.href`, so stray query parameters are not shared.

### Share logic in its own module
`src/shareTag.ts` builds the text and URL and runs share-then-copy, returning an outcome (shared, cancelled, copied, failed). `TagPage` only renders the button and the message. An `AbortError` means cancelled; any other rejection falls back to copying.

### Share content
`{ title, text, url }`. The text format is defined in `specs/tags/sharing`. The arranger value is inserted as stored, without rewriting.

### Placement and feedback
A `Share2` icon button between the heart and info buttons, styled like them. The message is a small `role="status"` element fixed above the tab bar, so it stays visible if the header is hidden, and clears after about two seconds.

## Risks / Trade-offs

- [Arranger values are free-form, so one beginning "Arranged by" reads as "arr. Arranged by ..."] -> Accepted.
- [Receiving apps decide how to combine text and URL, and may drop one] -> Check on a real phone with the apps in use.
- [One more header button narrows the title on phones] -> It already truncates; verify at 390px.
- [An entry created by editing the address bar is unmarked, so Back goes to `/tags` despite earlier app screens] -> Accepted; it still lands in the app.
- [The clipboard API needs a secure context] -> Production is HTTPS; over plain-HTTP LAN dev the failure message appears.
- [Link previews are generic because the hash never reaches the server] -> Out of scope.
