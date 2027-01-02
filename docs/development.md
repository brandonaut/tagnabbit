# Development

Tagnabbit is a PWA built with React, TypeScript and [Vite+](https://viteplus.dev), which bundles Vite, Vitest, Oxlint and Oxfmt.

## Prerequisites

- [Devbox](https://www.jetify.com/devbox) (provides Node, pnpm, prek, and OpenSpec)

Alternatively, install [Node](https://nodejs.org/) 24, [pnpm](https://pnpm.io/) and [prek](https://github.com/j178/prek) yourself.

## Setup

```sh
devbox shell   # installs the commit hooks via prek on startup
pnpm install
```

Without Devbox, run `prek install` once to set up the commit hooks.

The lint hook runs `pnpm`, so it has to be on your `PATH` when you commit, also from an IDE or Git GUI. With Devbox, start those from inside `devbox shell`.

## Dev server

```sh
pnpm run dev
```

Opens the app at `http://localhost:5173/tagnabbit` with hot module replacement.

### Testing on your phone

The pitch pipe works without a microphone, but showing tuning needs microphone access, which browsers only grant in a secure context (`https://` or `localhost`).
To test on a phone over your LAN, generate a locally-trusted certificate with [mkcert](https://github.com/FiloSottile/mkcert):

```sh
sudo apt-get install -y mkcert libnss3-tools   # or your OS's equivalent
mkcert -install

mkdir -p .certs
cd .certs
mkcert -key-file key.pem -cert-file cert.pem localhost 127.0.0.1 <your-lan-ip> ::1
cp "$(mkcert -CAROOT)/rootCA.pem" .
```

`vite.config.ts` picks up `.certs/cert.pem` and `.certs/key.pem` automatically when they exist, so `pnpm run dev --host` will serve over HTTPS on your LAN IP once they're present.
The `.certs/` directory is gitignored.

Your phone also needs to trust the mkcert root CA, since it's a locally-generated CA it doesn't know about yet.
Get `.certs/rootCA.pem` onto the phone with AirDrop, or serve a copy of it over your LAN (press Ctrl-C when done):

```sh
d=$(mktemp -d) && cp .certs/rootCA.pem "$d/rootCA.crt" && python3 -m http.server 8000 --directory "$d"
```

Run that from the project root, then open `http://<your-lan-ip>:8000/rootCA.crt` on the phone.
Don't serve `.certs/` itself: it also holds `key.pem`, the dev server's private key, which anyone on your network could then download.

Then trust it:

- **iOS**: opening the file installs a profile (Settings → prompt to install), then go to Settings → General → About → Certificate Trust Settings and toggle it on.
- **Android**: Settings → Security → Encryption & credentials → Install a certificate → CA certificate.

Once trusted, `https://<your-lan-ip>:5173/tagnabbit/` should load with a valid padlock and the microphone should work.

## Checks and builds

```sh
pnpm run lint      # check formatting and lint with Oxfmt and Oxlint; add --fix to fix them
pnpm run test      # run the unit tests once
pnpm run build     # compile TypeScript and build to dist/
pnpm run preview   # serve dist/ locally to verify the production build
```

CI runs the prek lint hook, test and build in Devbox, on pull requests and pushes to `main`.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org), and a commit hook checks the format:

```
feat(player): add a loop button
fix: keep removed tracks out of the playlist
```

[git-cliff](https://git-cliff.org) builds the release notes from them, as set up in `cliff.toml`.
`feat`, `fix` and `perf` are listed first, so word them for people who use the app.
`docs`, `refactor`, `style`, `test`, `build`, `ci`, `chore` and `revert` go in a collapsed section.

## Deploying

Deployments are triggered automatically by pushing a version tag to GitHub.
The workflow fetches a fresh tags snapshot, builds the app, and publishes it to GitHub Pages.

### Releasing a new version

```sh
pnpm run release          # bump patch (0.0.1 → 0.0.2)
pnpm run release minor    # bump minor (0.0.1 → 0.1.0)
pnpm run release major    # bump major (0.0.1 → 1.0.0)
```

This shows the release notes and asks for confirmation.
Then it updates the version in `package.json` and `src/version.ts`, commits the change, creates a git tag and pushes both, which triggers the deployment.
The workflow publishes the same notes as a GitHub Release, which the app links to as "What's new".

To see the notes for the next release at any time:

```sh
pnpm run release-notes --unreleased
```

### Setting up usage counts

The [README](../README.md#privacy) lists what is counted.
Development and local builds don't count anything.

1. Create a site at [goatcounter.com](https://www.goatcounter.com). Its code is the `CODE` in `CODE.goatcounter.com`.
2. In the GitHub repository, go to Settings → Secrets and variables → Actions → Variables and add a repository variable named `GOATCOUNTER_CODE` with that code.
3. Optionally, turn off the data you don't need, such as browser, country and region, under "Data collection" in the GoatCounter site's settings.

The next deployment starts counting.
Without the variable, the workflow shows a warning and the app counts nothing.
