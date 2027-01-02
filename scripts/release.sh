#!/usr/bin/env bash
# Usage: pnpm run release [major|minor|patch]  (default: patch)
set -euo pipefail

BUMP=${1:-patch}

if [[ ! "$BUMP" =~ ^(major|minor|patch)$ ]]; then
  echo "Usage: $0 [major|minor|patch]" >&2
  exit 1
fi

# Read current version from package.json
CURRENT=$(node -p "require('./package.json').version")
IFS='.' read -r MAJOR MINOR PATCH <<< "$CURRENT"

case "$BUMP" in
  major) MAJOR=$((MAJOR + 1)); MINOR=0; PATCH=0 ;;
  minor) MINOR=$((MINOR + 1)); PATCH=0 ;;
  patch) PATCH=$((PATCH + 1)) ;;
esac

VERSION="$MAJOR.$MINOR.$PATCH"
TODAY=$(date -u +%Y-%m-%d)

echo "Release notes for v$VERSION:"
echo ""
git-cliff --unreleased --tag "v$VERSION"
echo ""

# Without a terminal there is no answer, which stops the release here
read -rp "Release v$VERSION with these notes? [y/N] " ANSWER || ANSWER=""
if [[ ! "$ANSWER" =~ ^[Yy]([Ee][Ss])?$ ]]; then
  echo "Nothing was released." >&2
  exit 1
fi

echo "Bumping $CURRENT → $VERSION (released $TODAY)"

# Update package.json
node -e "
  const fs = require('fs');
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  pkg.version = '$VERSION';
  fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
"

# Update APP_VERSION and RELEASE_DATE in version.ts
sed -i \
  -e "s/const APP_VERSION = \"[^\"]*\"/const APP_VERSION = \"$VERSION\"/" \
  -e "s/const RELEASE_DATE = \"[^\"]*\"/const RELEASE_DATE = \"$TODAY\"/" \
  src/version.ts

git add package.json src/version.ts
git commit -m "chore(release): v$VERSION"
git tag "v$VERSION"

# Push right away: with fetch.pruneTags, any fetch would delete an unpushed tag.
git push origin main "v$VERSION"

echo ""
echo "Pushed v$VERSION. The Deploy workflow will publish it."
