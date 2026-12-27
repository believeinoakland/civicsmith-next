#!/usr/bin/env bash
# refresh.sh <units folder> ...: takes a handed-over unit's folder anew from Port #25's scratch, with paths and session put right
S=/tmp/claude-0/s/075018601538/scratchpad; cd /home/user/civicsmith-next; git fetch -q origin claude/p25-scratch
for u in "$@"; do T=$(mktemp -d $S/ref.XXXX); git archive origin/claude/p25-scratch scratch/p25/units/$u | tar x -C $T; mkdir -p $S/p19/$u; cp -r $T/scratch/p25/units/$u/. $S/p19/$u/; rm -rf $T
grep -rlE '434858177031|session_018BhceeJEABVR49faWuQ39m' $S/p19/$u | xargs -r sed -i "s#/tmp/claude-0/s/434858177031/scratchpad#$S#g; s#session_018BhceeJEABVR49faWuQ39m#session_018BhcegpRA9n3KSAxbGLuaL#g"; done
