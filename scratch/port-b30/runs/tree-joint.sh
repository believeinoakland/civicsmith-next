#!/usr/bin/env bash
# tree-joint.sh <name>...: a worktree and branch claude/sm-b30-<name> on the joint
cd /home/user/civicsmith-next
for n in "$@"; do git worktree add --no-track -b claude/sm-b30-$n /home/user/sm-b30-$n claude/sm-b29-rest 2>&1 | tail -1; (cd /home/user/sm-b30-$n && pnpm install --frozen-lockfile 2>&1 | tail -1); done
