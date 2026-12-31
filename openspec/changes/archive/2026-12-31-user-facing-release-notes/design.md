# Design

## Context

See proposal.md for the motivation. What shapes the approach:

- Releases start locally with `scripts/release.sh`, and the `release` job in `deploy.yml` creates the GitHub Release once the tag is pushed.
- CI has Bun but not Devbox. Devbox has Bun but no Node.js; `bun run` provides a `node` command to scripts, which `release.sh` already relies on.
- Most commits go straight to `main`, and CI runs only on pull requests, so only a local hook sees every commit message.
- `RELEASE_URL` in `src/version.ts` is built from the running version. The menu needs that, but the update toast runs in the old version and needs the new one's notes.

The git-cliff config, the commit mapping and the hook setup below were tried out in a copy of the repository with git-cliff 2.14.2 and prek 0.5.11.

## Goals / Non-Goals

**Goals:**
- The notes shown before a release and the published ones come from the same config and git-cliff version.

**Non-Goals:**
- Judging whether a subject is well worded. The hook checks only the format.
- Checking commit messages in CI.

## Decisions

### Install git-cliff from npm
`git-cliff` becomes a dev dependency, pinned by `bun.lock`, and works the same locally and in CI. Devbox would provide it only locally, and the git-cliff GitHub Action only in CI, so their versions could differ.

A `release-notes` script in `package.json` runs `git-cliff`, so `bun run release-notes --unreleased` shows the notes so far at any time.

### Group with commit parsers, and lay out in the template
`cliff.toml` maps types to groups. Numbered HTML comments in the group names set their order, and the template strips them.

| Type | Heading | Place |
| --- | --- | --- |
| `feat` | New and improved | top |
| `fix` | Fixed | top |
| `perf` | Faster | top |
| `docs` | Documentation | collapsed |
| `refactor`, `style` | Refactoring | collapsed |
| `test` | Tests | collapsed |
| `build`, `ci` | Build and CI | collapsed |
| `chore`, `revert`, anything else | Miscellaneous | collapsed |

`chore(release)` commits are skipped, and so are the older `Release v…` ones. "New and improved" rather than "New", because redesigns are `feat` too.

The template goes through the groups twice, first for the three top ones and then for the rest inside `<details>`, which GitHub shows collapsed. It uses only the first line of each message, because `filter_unconventional = false` keeps commits without a type and their message includes the body. A final catch-all parser puts them in Miscellaneous, so a commit is never silently lost.

### Map the untyped commits by hash
The 15 commits since v0.5.0 get `sha` parsers at the top of the list, under a comment that says to delete them after the next release:

| Group | Commits |
| --- | --- |
| New and improved | `07c2833`, `e6950de`, `77cef38`, `fc29d75`, `70de309` |
| Fixed | `4bce8c0`, `b709a55` |
| Documentation | `251af84`, `56daaf6`, `b85fcbd`, `4bf1cb3` |
| Refactoring | `35ccdf8`, `92ff681`, `b6fa0e0`, `5930871` |

The parsers need the full hashes. The Refactoring commits adjust work that hasn't been released: `92ff681` fixes a problem caused by `4bce8c0`, and `e6950de` replaces `35ccdf8`, so only its result is listed at the top.

### Preview first, change afterwards
`release.sh` works out the version, prints `git-cliff --unreleased --tag vX.Y.Z` and asks for confirmation before it touches any file. Only an explicit yes continues, and without a terminal `read` fails, which stops the script. The release commit becomes `chore(release): vX.Y.Z`.

CI runs `git-cliff --current` on the pushed tag. Unlike `--latest`, it also gives the right notes when the job of an older tag is run again. The published notes equal the previewed ones, since the release commit is skipped. CI passes them to `gh release create` with `--notes-file`. The job needs `setup-bun`, `bun install` and the full history it already fetches.

### Check messages with a small script
A `commit-msg` hook runs `scripts/check-commit-msg.sh`, which matches the subject against one regular expression and otherwise prints the format and the known types. commitlint would do the same with several more dependencies.

`prek.toml` sets `default_install_hook_types = ["pre-commit", "commit-msg"]`, so the `prek install` that Devbox already runs installs both. `default_stages = ["pre-commit"]` keeps the lint hook out of the new stage.

### Link the toast to `/releases/latest`
`src/version.ts` gets a `LATEST_RELEASE_URL`, `https://github.com/brandonaut/tagnabbit/releases/latest`, which `PWABadge` uses. GitHub redirects it to the newest release. Finding the pending version from the new service worker would be exact, but needs an extra request or message for the same result.

### Put the wording rules in `CLAUDE.md`
Most commits are written with Claude Code, so `CLAUDE.md` holds the rules, and the README has a short version:

- `feat`, `fix` and `perf` are for changes users notice, with subjects they understand.
- A fix or adjustment to unreleased work is `refactor` or `chore`.
- OpenSpec proposals and archives are `docs(spec)`.
- Scopes are optional and follow the spec areas: `tags`, `player`, `tuner`, `menu`, `app`.

## Risks / Trade-offs

- [A wrong type puts a commit in the wrong place, for example a fix to unreleased work under "Fixed"] → The preview shows it before the release. Pushed commits can be corrected with a temporary `sha` parser.
- [A feature that is reverted before its release is still listed at the top] → Same remedy; reverts are rare.
- [The hook can be skipped with `--no-verify`, or be missing in a clone without Devbox] → Such commits still appear under Miscellaneous.
- [The release job runs next to the deployment, so if it fails, the toast opens the previous release] → The failed job is visible in GitHub and can be run again.
- [Users of v0.5.0 still get the wrong link once] → The link is part of the version they already have. It works from the update after that.

## Migration Plan

1. Reopen the Devbox shell, or run `prek install`, to install the new hook.
2. Release as usual and check the notes in the preview.
3. After the release, delete the `sha` parsers from `cliff.toml`.

To go back, restore the previous release job and release script. Earlier releases aren't affected.
