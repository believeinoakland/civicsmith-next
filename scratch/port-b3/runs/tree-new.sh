#!/usr/bin/env bash
cd /home/user/civicsmith-next; git fetch -q origin main
for n in "$@"; do git worktree add --no-track -b claude/sm-b3-$n /home/user/sm-b3-$n origin/main 2>&1 | tail -1; (cd /home/user/sm-b3-$n && pnpm install 2>&1 | tail -2); done
