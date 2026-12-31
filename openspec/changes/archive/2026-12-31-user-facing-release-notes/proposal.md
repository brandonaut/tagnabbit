# Proposal

## Why

The app links to its release notes as "What's new", but they list every commit since the last release, in one flat list, so what changed for the user is lost among spec, CI and tooling commits. The link in the update message also opens the notes of the version the user already has, not the new one.

## What Changes

- Write commit messages as [Conventional Commits](https://www.conventionalcommits.org), checked by a commit hook. The scope is optional.
- Generate the release notes with [git-cliff](https://git-cliff.org), written first of all for people who use the app:
  - New features, fixes and performance improvements come first, in groups.
  - All other commits, such as docs, specs, CI and refactoring, are grouped by type in a collapsed "Other changes" section at the end. Only the release commit is left out.
  - A "Full changelog" link to the comparison with the previous version follows.
  - A release without any user-facing changes says so above the collapsed section.
- Show the notes when releasing, and ask for confirmation before anything is committed, tagged or pushed.
- Open the latest release from "What's new" in the update message. The menu keeps linking to the running version.
- Document how to write commits: subjects of features, fixes and performance improvements are worded for users, and a fix for something not yet released isn't a `fix`.
- Correct the README, which says to push the release tag by hand.

The commits since v0.5.0 have no types, so the git-cliff config temporarily maps each of them to its group. Pushed history isn't rewritten, and the mapping is removed after the next release.

Not included: choosing the version number from the commits, a `CHANGELOG.md`, showing the notes inside the app, and changing the notes of earlier releases.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `menu/release-notes`: the notes group the commits by type, with user-facing changes first and the rest collapsed, instead of listing all subjects, and the update message links to the latest release

## Impact

- **Code:** `src/version.ts` and `src/PWABadge.tsx` for the link in the update message.
- **Releasing:** `scripts/release.sh` previews the notes and uses a conventional release commit; the release job in `.github/workflows/deploy.yml` generates the notes with git-cliff.
- **Tooling:** a new git-cliff config, and a `commit-msg` hook in `prek.toml` with a small script that checks the message.
- **Docs:** `CLAUDE.md` and `README.md`.
- **Dependencies:** adds `git-cliff` as a dev dependency, so releases use the same version locally and in CI. Nothing is added to the app itself.
