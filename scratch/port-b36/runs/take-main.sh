#!/usr/bin/env bash
# take-main.sh <worktree>: main merged in, installed; then types of what differs from before, biome, key lists and the dry run side by side
S=/tmp/claude-0/s/003111130468/scratchpad; R=$S/p18/runs; cd "$1" || exit 1; L=$S/take-$(basename "$1"); mkdir -p $L; rm -f $L/*
[ -z "$(git status --porcelain)" ] || { echo "not clean"; exit 1; }
before=$(git rev-parse HEAD); git fetch -q origin main
git merge -q --no-edit -m "Main taken in

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_018BhcecL7iAcuTd7mCjezAG" origin/main || { echo CONFLICT; git diff --name-only --diff-filter=U; exit 1; }
git merge-base --is-ancestor origin/main HEAD || { echo "main isn't in"; exit 1; }
pnpm install --frozen-lockfile > $L/install.log 2>&1 || { echo INSTALL; exit 1; }
git diff --stat "$before" HEAD | tail -1
(bash $R/types.sh "--filter=...[$before]" > $L/types.log 2>&1; echo "types $?" >> $L/out) &
(pnpm exec biome ci --changed --since=origin/main --no-errors-on-unmatched > $L/biome.log 2>&1; echo "biome $?" >> $L/out) &
(bash $R/canon.sh package-keys --check --since origin/main > $L/keys.log 2>&1; echo "keys $?" >> $L/out
 bash $R/canon.sh merged --dry-run > $L/dry.log 2>&1; echo "dry $? not-stated $(grep -c 'not stated' $L/dry.log)" >> $L/out) &
wait; cat $L/out; echo "logs in $L"
