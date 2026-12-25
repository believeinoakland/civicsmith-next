#!/usr/bin/env bash
# pushes every branch a worker is on, and this session's scratch to claude/p17-scratch
S=/tmp/claude-0/s/429246476114/scratchpad; cd /home/user/civicsmith-next || exit 1
# a branch with an open pull request is the workflow's to push: auto-merge would land what nobody has looked at
open=" $(gh api 'repos/believeinoakland/civicsmith-next/pulls?state=open&per_page=100' --jq '.[].head.ref' | tr '\n' ' ') " || exit 1
git worktree list --porcelain | sed -n 's#^branch refs/heads/##p' | while read -r b; do
  case $open in *" $b "*) continue;; esac
  case $b in claude/friendly-*|claude/p17-scratch) continue;; claude/*) [ "$(git rev-parse "$b")" = "$(git rev-parse -q --verify "origin/$b")" ] || git push -q origin "$b" 2>&1 | tail -1;; esac; done
export GIT_INDEX_FILE=$S/save.index; rm -f "$GIT_INDEX_FILE"
T=$S/save.tree; rm -rf "$T"; mkdir -p "$T/scratch/p17"
python3 "$S/runs/copy.py" "$S" "$T/scratch/p17"
rm -rf "$T/scratch/p17/p15x" "$T/scratch/p17/save.tree"
if grep -rlE --exclude=save.sh --exclude=copy.py '(sk-ant-|ghp_|github_pat_|BEGIN [A-Z ]*PRIVATE KEY)' "$T" ; then echo "looks like a secret: not saved"; exit 1; fi
git --work-tree="$T" add -A -f scratch; tree=$(git write-tree)
p=$(git rev-parse -q --verify origin/claude/p17-scratch || git rev-parse origin/main)
c=$(git commit-tree "$tree" -p "$p" -m "Port #17's scratch: run arguments, accounts, what is left

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RAN5eo6uRf2uHgmdezUQLw")
git push -q origin "$c:refs/heads/claude/p17-scratch" && git fetch -q origin claude/p17-scratch:refs/remotes/origin/claude/p17-scratch; du -sh "$T" | cut -f1
