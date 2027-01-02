#!/usr/bin/env bash
# refresh.sh <units folder> ...: takes a handed-over unit's folder anew from Port #28's scratch, with paths and session put right
S=/tmp/claude-0/s/176718746820/scratchpad; cd /home/user/civicsmith-next; git fetch -q origin claude/p28-scratch
for u in "$@"; do T=$(mktemp -d $S/ref.XXXX); git archive origin/claude/p28-scratch scratch/p28/units/$u | tar x -C $T; mkdir -p $S/p19/$u; cp -r $T/scratch/p28/units/$u/. $S/p19/$u/; rm -rf $T
grep -rlE '018307954140|session_018BhcefVcYFUjQ9xvsXBX7A' $S/p19/$u | xargs -r sed -i "s#/tmp/claude-0/s/018307954140/scratchpad#$S#g; s#session_018BhcefVcYFUjQ9xvsXBX7A#session_018BhcefXe5k1coniM7KJVsq#g"; done
