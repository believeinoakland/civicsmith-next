#!/usr/bin/env bash
# refresh.sh <units folder> ...: takes a handed-over unit's folder anew from Port #24's scratch, with paths and session put right
S=/tmp/claude-0/s/434858177031/scratchpad; cd /home/user/civicsmith-next; git fetch -q origin claude/p24-scratch
for u in "$@"; do T=$(mktemp -d $S/ref.XXXX); git archive origin/claude/p24-scratch scratch/p24/units/$u | tar x -C $T; mkdir -p $S/p19/$u; cp -r $T/scratch/p24/units/$u/. $S/p19/$u/; rm -rf $T
grep -rlE '536702997812|session_018Bhceeg9HARq83ZfbPA3E9' $S/p19/$u | xargs -r sed -i "s#/tmp/claude-0/s/536702997812/scratchpad#$S#g; s#session_018Bhceeg9HARq83ZfbPA3E9#session_018BhceeJEABVR49faWuQ39m#g"; done
