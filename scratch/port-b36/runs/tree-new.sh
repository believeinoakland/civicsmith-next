#!/usr/bin/env bash
cd /home/user/civicsmith-next; git fetch -q origin main
for n in "$@"; do git worktree add --no-track -b claude/sm-b36-$n /home/user/sm-b36-$n origin/main 2>&1 | tail -1; (cd /home/user/sm-b36-$n && pnpm install 2>&1 | tail -2); done
