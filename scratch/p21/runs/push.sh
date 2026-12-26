#!/usr/bin/env bash
# push.sh: pushes every running branch's commits that GitHub lacks, but none with an open pull request (auto-merge would land them unread)
cd /home/user/civicsmith-next; open=$(gh api 'repos/believeinoakland/civicsmith-next/pulls?state=open&per_page=100' --jq '.[].head.ref') || exit 1
git worktree list --porcelain | sed -n 's#^branch refs/heads/##p' | grep -E '^claude/(w[0-9]|six|ct|qk|ph|lo|sm)' | grep -vxE 'claude/(w9-registers-family|w10-docket-family|bn-2|st-2|dt-1|w12-projects|w13-case-checks|w14-action-keeping)' | while read -r b; do
  grep -qxF "$b" <<<"$open" && { echo "open PR: $b"; continue; }
  l=$(git rev-parse "$b"); r=$(git ls-remote origin "refs/heads/$b" | cut -f1); [ "$l" = "$r" ] && continue
  git merge-base --is-ancestor "$l" origin/main 2>/dev/null && continue
  git push -q origin "$b:$b" 2>/dev/null && echo "pushed $b" || echo "NOT pushed $b"
done
