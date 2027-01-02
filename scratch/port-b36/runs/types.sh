#!/usr/bin/env bash
# types.sh <turbo filters...>: types, one such run at a time over the whole machine, three tasks at once
exec 8>/tmp/types-b30.lock; flock 8
cd "$(git rev-parse --show-toplevel)" && nice -n 19 pnpm turbo run typecheck --concurrency=3 --continue "$@" 8>&- 2>&1 | grep -vE 'cache hit|^\s*$' | tail -60; exit ${PIPESTATUS[0]}
