#!/usr/bin/env bash
# Pushes this session's scratch, and no other branch, to claude/p51-scratch. Bob, 26 December 2026, to Port #19: "Of course you can
# push your scratch folder to the branch claude/p19-scratch now, and again as work goes on. That should be automatic."
S=/tmp/claude-0/s/654016858079/scratchpad; cd /home/user/civicsmith-next || exit 1
export GIT_INDEX_FILE=$S/save.index; rm -f "$GIT_INDEX_FILE"
T=$S/save.tree; rm -rf "$T"; mkdir -p "$T/scratch/p51"
python3 -I "$S/p18/runs/copy.py" "$S/p18" "$T/scratch/p51" && python3 -I "$S/p18/runs/copy.py" "$S/p19" "$T/scratch/p51/units" || exit 1
if grep -rlE --exclude=save.sh '(sk-ant-|ghp_|gho_|github_pat_|xox[bp]-|AKIA[0-9A-Z]{16}|BEGIN [A-Z ]*PRIVATE KEY|Bearer [A-Za-z0-9_-]{20,})' "$T"; then echo "looks like a secret: not saved"; exit 1; fi
git --work-tree="$T" add -A -f scratch || exit 1; tree=$(git write-tree) || exit 1
git fetch -q origin +claude/p51-scratch:refs/remotes/origin/claude/p51-scratch 2>/dev/null
p=$(git rev-parse -q --verify refs/remotes/origin/claude/p51-scratch || git rev-parse origin/main)
[ "$tree" = "$(git rev-parse -q --verify "$p^{tree}")" ] && { echo same; exit 0; }
c=$(git commit-tree "$tree" -p "$p" -m "Port #51's scratch: run arguments, accounts, what is left

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RAN5ekP8QvPUuTff3RBBSD") || exit 1
git push -q origin "$c:refs/heads/claude/p51-scratch" || exit 1; du -sh "$T" | cut -f1
