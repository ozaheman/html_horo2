#!/usr/bin/env bash
set -u
cd "$(dirname "$0")/.."
fail=0
for file in tests/*TEST.js; do
  printf '\n=== %s ===\n' "$file"
  node "$file" || fail=1
done
exit "$fail"
