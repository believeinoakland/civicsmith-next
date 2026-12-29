#!/usr/bin/env bash
# tree.sh <branch without claude/> ...: a worktree of each at /home/user/<name>, with its packages
cd /home/user/civicsmith-next
for n in "$@"; do git fetch -q origin claude/$n; git branch --no-track claude/$n origin/claude/$n 2>&1; git worktree add /home/user/$n claude/$n 2>&1 | tail -1; (cd /home/user/$n && pnpm install --frozen-lockfile 2>&1 | tail -1); done
