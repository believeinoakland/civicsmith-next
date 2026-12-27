#!/usr/bin/env bash
# refresh.sh <units folder> ...: takes a handed-over unit's folder anew from Port #26's scratch, with paths and session put right
S=/tmp/claude-0/s/495645916203/scratchpad; cd /home/user/civicsmith-next; git fetch -q origin claude/p26-scratch
for u in "$@"; do T=$(mktemp -d $S/ref.XXXX); git archive origin/claude/p26-scratch scratch/p26/units/$u | tar x -C $T; mkdir -p $S/p19/$u; cp -r $T/scratch/p26/units/$u/. $S/p19/$u/; rm -rf $T
grep -rlE '075018601538|session_018BhcegpRA9n3KSAxbGLuaL' $S/p19/$u | xargs -r sed -i "s#/tmp/claude-0/s/075018601538/scratchpad#$S#g; s#session_018BhcegpRA9n3KSAxbGLuaL#session_018Bhced4gYCXcEAFj7r1ePD#g"; done
