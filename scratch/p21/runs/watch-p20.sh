#!/usr/bin/env bash
# watch-p20.sh <main commit> <lines of Port #20's list>: ends when the docket's family or claude/bn-2 has merged, or the list has moved, and prints what is new; start it again with what it prints last
cd /home/user/civicsmith-next || exit 1; f=scratch/p20/runs/todo-p20.md; m=$1; n=$2
while :; do
 git fetch -q origin main claude/p20-scratch:refs/remotes/origin/claude/p20-scratch 2>/dev/null
 x=$(git rev-parse origin/main); y=$(git show origin/claude/p20-scratch:$f | wc -l)
 if git log --first-parent --format=%s "$m..$x" | grep -qE 'claude/(w10-docket-family|bn-2)' || [ "$y" -gt "$n" ]; then
  git log --first-parent --format='MERGED %h %s' "$m..$x" | cut -c1-140
  git show origin/claude/p20-scratch:$f | tail -n +$((n+1)) | cut -c1-700
  echo "NEXT: watch-p20.sh $x $y"; exit 0
 fi
 sleep 240
done
