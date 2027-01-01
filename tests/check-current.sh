#!/usr/bin/env bash
# Run every current top-level suite, the immutable stable channel, and the rewrite.
# Only exact, unchanged legacy suites run in check-glass-098.sh instead.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
snapshot=0f18d2ac08acd72138642b6243d4261d2c675bea
git cat-file -e "$snapshot^{commit}"
shopt -s nullglob
current=()
for suite in tests/*.test.js; do
  if [[ "$suite" == tests/glass-*.test.js ]] && git cat-file -e "$snapshot:$suite" 2>/dev/null; then
    # Compare canonical content; the CRLF test matrix changes local line endings.
    if ! git show "$snapshot:$suite" | tr -d '\r' | cmp --silent - <(tr -d '\r' < "$suite"); then
      printf 'Legacy suite %s was changed; move the new assertions into the current suite.\n' "$suite" >&2
      exit 1
    fi
  else
    current+=("$suite")
  fi
done
current+=(tests/stable/*.test.js src/tvos-dubl/*.test.cjs)
node --test "${current[@]}"
