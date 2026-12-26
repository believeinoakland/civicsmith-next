#!/usr/bin/env bash
# prints a line when main gets a merge, or when Port #20's list gets a new line
cd /home/user/civicsmith-next; f=scratch/p20/runs/todo-p20.md
m=$(git rev-parse origin/main); n=$(git show origin/claude/p20-scratch:$f | wc -l)
while :; do sleep 240
 git fetch -q origin main claude/p20-scratch:refs/remotes/origin/claude/p20-scratch 2>/dev/null || continue
 x=$(git rev-parse origin/main); [ "$x" = "$m" ] || { git log --first-parent --format='MERGED %h %s' $m..$x | cut -c1-140; m=$x; }
 y=$(git show origin/claude/p20-scratch:$f | wc -l); [ "$y" -gt "$n" ] && { git show origin/claude/p20-scratch:$f | tail -n +$((n+1)) | cut -c1-600; n=$y; }
done
