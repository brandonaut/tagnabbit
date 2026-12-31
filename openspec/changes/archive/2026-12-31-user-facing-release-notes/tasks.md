# Tasks

Test commits, tags and releases in a temporary clone without a GitHub remote, so that nothing is pushed or published.

## 1. Release notes

- [x] 1.1 Add `git-cliff` as a dev dependency and a `release-notes` script. Verify that `bun run release-notes --version` works in the Devbox shell
- [x] 1.2 Add `cliff.toml` with the groups, the template and the temporary `sha` parsers from design.md. Verify that `bun run release-notes --unreleased --tag v0.6.0` lists all 15 commits since v0.5.0 in the groups from design.md and ends with the comparison link
- [x] 1.3 Verify the remaining notes scenarios of the spec in a temporary clone: no user-facing changes, only user-facing changes, a commit without a type, and no previous tag

## 2. Commit messages

- [x] 2.1 Add `scripts/check-commit-msg.sh` and the `commit-msg` hook in `prek.toml`, with the default hook types and stages. Verify in a temporary clone that `prek install` installs both hooks, that each subject from the spec's scenarios is accepted or refused as described, and that linting still runs before a commit
- [x] 2.2 Describe the commit types, the wording rules and the hook in `CLAUDE.md`, with a short version in `README.md`. Verify that the types match the script and `cliff.toml`

## 3. Releasing

- [x] 3.1 Show the notes and ask for confirmation at the start of `scripts/release.sh`, and commit as `chore(release): vX.Y.Z`. Verify in a temporary clone with a local bare remote that confirming releases and passes the commit hook, and that declining or running without a terminal changes nothing
- [x] 3.2 Generate the notes with `git-cliff --current` in the release job of `deploy.yml`, with the pinned `setup-bun` action and `bun install`. Verify by running the job's commands on the tag from 3.1, with `gh` replaced by a stub, that the notes equal the ones shown before releasing
- [x] 3.3 Update the release section of `README.md` with the preview and the automatic push, and the commands in `CLAUDE.md`. Verify that both match `release.sh`

## 4. Update message

- [x] 4.1 Add `LATEST_RELEASE_URL` to `src/version.ts` and use it in `PWABadge`. Verify with `bun run build && bun run preview` and a second build that the toast links to `/releases/latest`, and that the menu still links to the running version

## 5. Integration

- [x] 5.1 Verify that `bun run lint`, `bun run test` and `bun run build` pass

## Workflow follow-up

- Brandon reopens the Devbox shell or runs `prek install`, so the commit hook is active in the working copy.
- After the next release, check its notes on GitHub, including the collapsed section, and delete the `sha` parsers from `cliff.toml`.
