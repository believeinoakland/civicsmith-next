#!/usr/bin/env bash
# list-1390.sh <n> <packages...>: one part of the list of suites, each once; its log is list-<n>.log
S=/tmp/claude-0/s/003111130468/scratchpad; n=$1; shift; cd /home/user/sm-b24-joint || exit 1
pnpm check "$@" > $S/list-$n.log 2>&1; echo "exit $?"; grep -E '✖|ran, |had passed|failed:|not ok' $S/list-$n.log | head -40
