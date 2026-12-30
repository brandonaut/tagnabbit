# Design

## Context

See proposal.md for the motivation. What shapes the approach:

- Routes and searches live in the URL hash, so a standard page view script would either miss them or risk sending searches.
- GoatCounter documents calling its `/count` endpoint without its script. `p` is the event's name and `e=true` marks it as an event.
- GoatCounter counts visits: it recognizes a repeat of the same event from the same IP address and browser for 8 hours, in memory, and counts it once.
- An installed app can stay loaded for days, so counting only on page load would miss returning users.
- `TrackPlayback` plays a silent file to unlock audio on iOS. Its `play` handler already ignores that.

## Goals / Non-Goals

**Goals:**
- One small module that the rest of the app calls with an event name.

**Non-Goals:**
- An interface for other analytics services.
- Exact numbers. Offline use and content blockers make every count a minimum.

## Decisions

### Send the request ourselves instead of loading `count.js`
`src/usage.ts` exports `countUse(event)`, where `event` is a union of the allowed names, so nothing else can be passed by mistake. It requests `https://CODE.goatcounter.com/count?p=<event>&e=true` with `fetch`, using `mode: "no-cors"`, `credentials: "omit"`, `referrerPolicy: "no-referrer"`, `cache: "no-store"` and `keepalive: true`. Failures are caught and ignored.

`count.js` would add a third-party script that isn't available offline, and it sends the title, screen width and `location.search` by default. `sendBeacon`, which it uses, can't leave out the referrer.

### Limit repeats in memory
A map holds when each event was last sent, and an event is skipped for 8 hours after that. This matches GoatCounter's own window, so it changes the traffic and not the totals. If a request fails, its entry is removed, so the next occurrence tries again. Nothing goes in `localStorage`: a reload sends the event again, and GoatCounter recognizes the repeat.

GoatCounter's `no-session` option would count every occurrence. Visits that used a feature answer the question better than the number of taps.

### Where each event is counted

| Event | Place |
| --- | --- |
| `open-installed`, `open-browser` | `startCounting()`, called in `src/main.tsx`: once on load, and on each `visibilitychange` to visible |
| `tag-viewed` | `TagPage`, when the tag has been resolved |
| `track-played` | the guarded `play` handler in `TrackPlayback`, which runs only once a real track plays |
| `pitch-pipe-opened` | `openPanel` in `App`, which every pitch pipe button uses |

The check for the installed app moves out of `getInstallKind()` in `src/install.ts` into an exported `isStandalone()`.

### Switch it on with a build variable
The site code comes from `import.meta.env.VITE_GOATCOUNTER_CODE`. Only the build step in `deploy.yml` sets it, from the repository variable `GOATCOUNTER_CODE`. Without it `countUse` does nothing and the menu's note is hidden. The workflow prints a warning if the variable is empty.

The code isn't secret, but keeping it out of the source means that forks and local builds don't add to the counts. Checking the hostname instead would silently stop counting after a move to another domain.

## Risks / Trade-offs

- [GoatCounter sees each user's IP address and browser] → It states that it stores neither the address nor the full browser string. The menu and README say that usage is counted.
- [Users who share an address and browser version count as one visit] → Accepted, as the counts only need to show whether the app is used.
- [Existing users aren't counted until they accept the app update] → Expect low numbers for the first weeks.
- [The free service could change or stop] → Requests fail silently, and only `src/usage.ts` knows about GoatCounter.

## Migration Plan

1. Create a GoatCounter site and set its code as the `GOATCOUNTER_CODE` repository variable.
2. Release as usual.

To stop counting, delete the variable and release again. For users who haven't updated yet, deleting the GoatCounter site also ends it.
