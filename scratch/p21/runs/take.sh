#!/usr/bin/env bash
# take.sh <old commit>: brings in what changed on claude/p20-scratch since that commit, with this session's paths; prints the new commit
S=/tmp/claude-0/s/053059964164/scratchpad; cd /home/user/civicsmith-next
git fetch -q origin claude/p20-scratch:refs/remotes/origin/claude/p20-scratch
git diff --name-only --diff-filter=AM $1 origin/claude/p20-scratch -- scratch/p20 | while read -r f; do
 case $f in */runs/later.md|*/runs/save.sh|*/runs/saveloop.sh|*/runs/seen.txt|*/runs/start.py) echo "SKIPPED $f"; continue;; esac
 case $f in scratch/p20/units/*) t=$S/p19/${f#scratch/p20/units/};; *) t=$S/p18/${f#scratch/p20/};; esac
 mkdir -p "$(dirname "$t")"; git show origin/claude/p20-scratch:"$f" | sed 's#/tmp/claude-0/s/095118760139/scratchpad#'$S'#g; s#session_01RAN5emhh9YZu8pKScEPNya#session_01RAN5ejo7mHJp7qf4ztwgAs#g' > "$t"; echo "$t"|sed "s#$S/##"
done; git rev-parse --short origin/claude/p20-scratch
