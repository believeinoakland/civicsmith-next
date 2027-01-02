#!/usr/bin/env bash
# take22.sh <path under scratch/p22> ...: brings each file or folder anew from claude/p22-scratch, with this session's paths
S=/tmp/claude-0/s/176718746820/scratchpad; cd /home/user/civicsmith-next
for p in "$@"; do git ls-tree -r --name-only origin/claude/p22-scratch "scratch/p22/$p" | while read -r f; do
 case $f in scratch/p22/units/*) t=$S/p19/units/${f#scratch/p22/units/};; *) t=$S/p18/${f#scratch/p22/};; esac
 mkdir -p "$(dirname "$t")"; git show "origin/claude/p22-scratch:$f" | sed "s#/tmp/claude-0/s/742684486284/scratchpad#$S#g; s#session_018Bhceer4LJ92To82zpmQx6#session_018BhcefXe5k1coniM7KJVsq#g" > "$t"; echo "${t#$S/}"; done; done
