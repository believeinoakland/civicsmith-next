#!/usr/bin/env bash
# pushes this session's scratch, and no other branch, to claude/p18-scratch (Bob's word, 25 December 2026: "Push the scratch")
S=/tmp/claude-0/s/345130541451/scratchpad; cd /home/user/civicsmith-next || exit 1
export GIT_INDEX_FILE=$S/save.index; rm -f "$GIT_INDEX_FILE"
T=$S/save.tree; rm -rf "$T"; mkdir -p "$T/scratch/p18"
python3 "$S/runs/copy.py" "$S" "$T/scratch/p18"
rm -rf "$T/scratch/p18/old-runs-1503" "$T/scratch/p18/p15x" "$T/scratch/p18/save.tree"
if grep -rlE --exclude=save.sh --exclude=copy.py '(sk-ant-|ghp_|github_pat_|BEGIN [A-Z ]*PRIVATE KEY)' "$T" ; then echo "looks like a secret: not saved"; exit 1; fi
git --work-tree="$T" add -A -f scratch; tree=$(git write-tree)
p=$(git rev-parse -q --verify origin/claude/p18-scratch || git rev-parse origin/main)
c=$(git commit-tree "$tree" -p "$p" -m "Port #18's scratch: run arguments, accounts, what is left

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RAN5eoGYMVF2A8QHhPiWjN")
git push -q origin "$c:refs/heads/claude/p18-scratch" && git fetch -q origin claude/p18-scratch:refs/remotes/origin/claude/p18-scratch; du -sh "$T" | cut -f1
