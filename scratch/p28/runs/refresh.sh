#!/usr/bin/env bash
# refresh.sh <units folder> ...: takes a handed-over unit's folder anew from Port #27's scratch, with paths and session put right
S=/tmp/claude-0/s/018307954140/scratchpad; cd /home/user/civicsmith-next; git fetch -q origin claude/p27-scratch
for u in "$@"; do T=$(mktemp -d $S/ref.XXXX); git archive origin/claude/p27-scratch scratch/p27/units/$u | tar x -C $T; mkdir -p $S/p19/$u; cp -r $T/scratch/p27/units/$u/. $S/p19/$u/; rm -rf $T
grep -rlE '495645916203|session_018Bhced4gYCXcEAFj7r1ePD' $S/p19/$u | xargs -r sed -i "s#/tmp/claude-0/s/495645916203/scratchpad#$S#g; s#session_018Bhced4gYCXcEAFj7r1ePD#session_018BhcefVcYFUjQ9xvsXBX7A#g"; done
