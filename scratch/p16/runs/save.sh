#!/usr/bin/env bash
# pushes every branch a worker is on, and this session's scratch to claude/p16-scratch
S=/tmp/claude-0/s/952222146101/scratchpad; cd /home/user/civicsmith-next || exit 1
git worktree list --porcelain | sed -n 's#^branch refs/heads/##p' | while read -r b; do
  case $b in claude/w[3-9]*|claude/p16-*) [ "$(git rev-parse "$b")" = "$(git rev-parse -q --verify "origin/$b")" ] || git push -q origin "$b" 2>&1 | tail -1;; esac; done
export GIT_INDEX_FILE=$S/save.index; rm -f "$GIT_INDEX_FILE"
T=$S/save.tree; rm -rf "$T"; mkdir -p "$T/scratch/p16"
rsync -a --max-size=300k --include='*/' --include='*.json' --include='*.md' --include='*.py' --include='*.sh' --include='*.mjs' --include='*.txt' --exclude='*' --exclude=node_modules --prune-empty-dirs --exclude=/p15x --exclude=/save.tree "$S/" "$T/scratch/p16/" 2>/dev/null || cp -r "$S/runs" "$T/scratch/p16/"
rm -rf "$T/scratch/p16/p15x" "$T/scratch/p16/save.tree"
if grep -rlE --exclude=save.sh '(sk-ant-|ghp_|github_pat_|BEGIN [A-Z ]*PRIVATE KEY)' "$T" ; then echo "looks like a secret: not saved"; exit 1; fi
git --work-tree="$T" add -A -f scratch; tree=$(git write-tree)
p=$(git rev-parse -q --verify origin/claude/p16-scratch || git rev-parse origin/main)
c=$(git commit-tree "$tree" -p "$p" -m "Port #16's scratch: run arguments, accounts, what is left

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn")
git push -q origin "$c:refs/heads/claude/p16-scratch" && git fetch -q origin claude/p16-scratch:refs/remotes/origin/claude/p16-scratch; du -sh "$T" | cut -f1
