#!/usr/bin/env bash
# saves the scratch every 20 minutes; what it says stands in save.log
D=/tmp/claude-0/s/053059964164/scratchpad/p18/runs
while :; do sleep 1200; bash $D/push.sh >> $D/save.log 2>&1; echo "$(date -u +%FT%H:%M) $(bash $D/save.sh 2>&1 | tail -1)" >> $D/save.log; done
