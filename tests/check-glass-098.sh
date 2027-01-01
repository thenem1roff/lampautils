#!/usr/bin/env bash
# Keep every 0.9.8 assertion on the exact contract it was written against.
# ./tests/check-glass-098.sh [LF|CRLF] (invoke with bash)
set -euo pipefail

mode="${1:-LF}"
case "$mode" in LF|CRLF) ;; *) echo "Expected LF or CRLF" >&2; exit 2 ;; esac
repo="$(git rev-parse --show-toplevel)"
snapshot=0f18d2ac08acd72138642b6243d4261d2c675bea
checkout="$(mktemp -d)"
trap 'rm -rf -- "$checkout"' EXIT

# This cannot modify the current checkout or use current tests with old source.
git -C "$repo" archive "$snapshot" | tar -xf - -C "$checkout"
cd "$checkout"
if [[ "$mode" == CRLF ]]; then
  git -C "$repo" ls-tree -r --name-only -z "$snapshot" |
    node -e '
      const fs=require("node:fs");
      for(const file of fs.readFileSync(0,"utf8").split("\0")) {
        if (!/\.(?:js|cjs|html|css)$/.test(file)) continue;
        fs.writeFileSync(file,fs.readFileSync(file,"utf8").replace(/\r?\n/g,"\r\n"));
      }'
fi
echo "Historical LampaUtils snapshot: $snapshot ($mode)"
node --test tests/*.test.js tests/stable/*.test.js
