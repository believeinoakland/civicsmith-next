#!/usr/bin/env bash
# state of the running units' worktrees
for w in "$@"; do d=/home/user/$w; echo "$w: $(git -C $d log -1 --format='%h %cr' 2>&1 | head -1); uncommitted $(git -C $d status -s 2>/dev/null | wc -l); unpushed $(git -C $d rev-list --count origin/claude/$w..HEAD 2>/dev/null || echo new)$([ -e $(git -C $d rev-parse --git-dir)/index.lock ] && echo ' LOCK')$([ -e $(git -C $d rev-parse --git-dir)/MERGE_HEAD ] && echo ' MERGING')"; done
