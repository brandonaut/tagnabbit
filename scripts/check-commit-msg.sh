#!/usr/bin/env bash
# Checks that a commit message follows Conventional Commits. Runs as the commit-msg hook.
# Usage: scripts/check-commit-msg.sh <message file>
set -euo pipefail

# Keep in sync with cliff.toml, which groups the release notes by type
TYPES="feat|fix|perf|docs|refactor|style|test|build|ci|chore|revert"

# Git ignores comments and blank lines above the subject
SUBJECT=$(grep -m1 -vE '^(#|[[:space:]]*$)' "$1" || true)

# Git's own subjects, such as "Merge branch 'x'" or "fixup! feat: y"
GENERATED='^(Merge |Revert "|Reapply "|(fixup|squash|amend)! )'
CONVENTIONAL="^($TYPES)(\([^()]+\))?!?: [^[:space:]]"

if [[ "$SUBJECT" =~ $GENERATED || "$SUBJECT" =~ $CONVENTIONAL ]]; then
  exit 0
fi

cat >&2 <<EOF
Not a conventional commit: $SUBJECT

Expected: type: subject  or  type(scope): subject
Types:    ${TYPES//|/, }
Example:  feat(player): add a loop button
EOF
exit 1
