# Tasks

Verify UI in the browser as described in `CLAUDE.md`, at 390x844 and a desktop size.
To see requests without adding to the real counts, build with `VITE_GOATCOUNTER_CODE=example-test` and have Playwright intercept `*.goatcounter.com`, so that nothing leaves the machine.

## 1. Sending counts

- [x] 1.1 Add `src/usage.ts` with `countUse(event)`. Verify with unit tests for the exact URL and request options, no request without a site code, one request per event within 8 hours, another after that, and a failed request that is ignored and tried again on the next occurrence
- [x] 1.2 Export `isStandalone()` from `src/install.ts` and add `startCounting()`, called in `src/main.tsx`. Verify with unit tests for the installed app, a browser tab, a return within 8 hours and a return after it, and that the existing install tests pass

## 2. Counting features

- [x] 2.1 Count `tag-viewed` in `TagPage`. Verify in the browser that a tag link sends it, a tag that doesn't exist doesn't, and that no request contains a tag number or a search
- [x] 2.2 Count `track-played` in `TrackPlayback`. Verify in the browser that it is sent when a track starts, and not when its download fails or a file plays on the Player screen
- [x] 2.3 Count `pitch-pipe-opened` in `App`. Verify in the browser from the Tags screen, the Player screen and a tag page

## 3. Telling users

- [x] 3.1 Add the note below the menu's rows. Verify in light and dark that it is readable, shown with a site code and missing without one
- [x] 3.2 Describe what is counted in `README.md`, and add `src/usage.ts` and the build variable to `CLAUDE.md`. Verify that both match the events in the code

## 4. Deployment

- [x] 4.1 Pass `vars.GOATCOUNTER_CODE` to the build step in `deploy.yml`, with a warning when it is empty. Verify that a build with the variable set contains the site code, one without it doesn't, and the warning's shell condition works for both
- [x] 4.2 Add the setup of the repository variable to the README's deployment section. Verify that the steps match the workflow

## 5. Integration

- [x] 5.1 Go through the change's scenarios with a production build, including offline and with the requests blocked. Verify that the user sees no errors and that `bun run lint`, `bun run test` and `bun run build` pass

## Workflow follow-up

- Brandon creates the GoatCounter site and sets the `GOATCOUNTER_CODE` repository variable before the release.
- After the release, open the live app and check that the open appears in GoatCounter.
