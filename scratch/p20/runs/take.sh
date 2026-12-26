#!/usr/bin/env bash
# take.sh <old commit>: brings in what changed on claude/p19-scratch since that commit, with this session's paths; prints the new commit
S=/tmp/claude-0/s/095118760139/scratchpad; cd /home/user/civicsmith-next
git fetch -q origin claude/p19-scratch:refs/remotes/origin/claude/p19-scratch
git diff --name-only --diff-filter=AM $1 origin/claude/p19-scratch -- scratch/p19 | while read -r f; do
 case $f in */runs/later.md|*/runs/save.sh|*/runs/saveloop.sh|*/runs/seen.txt|*/runs/start.py) echo "SKIPPED $f"; continue;; esac
 case $f in scratch/p19/units/*) t=$S/p19/${f#scratch/p19/units/};; *) t=$S/p18/${f#scratch/p19/};; esac
 mkdir -p "$(dirname "$t")"; git show origin/claude/p19-scratch:"$f" | sed 's#/tmp/claude-0/s/622983753133/scratchpad#'$S'#g; s#session_01RAN5emo7ZpmN9Vde1ZVC14#session_01RAN5emhh9YZu8pKScEPNya#g' > "$t"; echo "$t"|sed "s#$S/##"
done; git rev-parse --short origin/claude/p19-scratch
