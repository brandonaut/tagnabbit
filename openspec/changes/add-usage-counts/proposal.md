# Proposal

## Why

There is no way to tell whether anyone uses Tagnabbit, as GitHub Pages gives no visitor numbers. A few anonymous counts would show whether it is used, and which of its main features are.

## What Changes

- Count four events with [GoatCounter](https://www.goatcounter.com), a free analytics service without cookies:
  - the app is opened, counted separately for the installed app and a browser tab
  - a tag is viewed
  - a tag's learning track is played
  - the pitch pipe is opened
- Send only the event's name. Which tag, what was searched for and the page's address are never sent.
- Count only in the deployed app, not in development, local previews or forks.
- Say in the menu and the README that usage is counted.

Not included: a dashboard in the app, an opt-out setting, counting individual people, and counting events that happen offline.

## Capabilities

### New Capabilities

- `app/usage-counts`: which events are counted, what is sent, and when nothing is

### Modified Capabilities

- `menu/drawer`: adds a note under the rows that usage is counted

## Impact

- **Code:** a new `src/usage.ts`, called from `src/main.tsx`, `src/App.tsx`, `src/TagPage.tsx` and `src/trackPlayback.ts`; `src/install.ts` shares its check for the installed app; the note goes in `src/MenuDrawer.tsx`.
- **Deployment:** `.github/workflows/deploy.yml` passes the GoatCounter site code to the build from a repository variable.
- **External service:** needs a GoatCounter account. The app contacts `goatcounter.com`, which sees the user's IP address and browser like any site does.
- **Dependencies:** none added.
