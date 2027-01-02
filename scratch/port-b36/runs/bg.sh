#!/usr/bin/env bash
# bg.sh <pr> <ids>: land6.sh in the background, log in land-<pr>.log
D=/tmp/claude-0/s/003111130468/scratchpad/p18/runs; exec bash $D/land6.sh "$1" "$2" > $D/land-$1.log 2>&1
