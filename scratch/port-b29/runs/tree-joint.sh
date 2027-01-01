#!/usr/bin/env bash
# tree-joint.sh <name>...: a worktree and branch claude/sm-b29-<name> on the joint
cd /home/user/civicsmith-next
for n in "$@"; do git worktree add --no-track -b claude/sm-b29-$n /home/user/sm-b29-$n claude/sm-b28-joint 2>&1 | tail -1; (cd /home/user/sm-b29-$n && pnpm install --frozen-lockfile 2>&1 | tail -1); done
