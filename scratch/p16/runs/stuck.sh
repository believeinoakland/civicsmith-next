#!/usr/bin/env bash
# test files that have run over 5 minutes, with the processor time that they and their children used in 5 seconds
t(){ local s=0 p; for p in $(pstree -p "$1" 2>/dev/null | grep -oE '\([0-9]+\)' | tr -d '()' | sort -u); do s=$((s + $(awk '{print $14+$15}' /proc/$p/stat 2>/dev/null || echo 0))); done; echo $s; }
mapfile -t L < <(ps -eo pid=,etimes=,args= | awk '$2>300 && /node .*test\/[^ ]*\.test\.ts/ && !/--test / && !/suite\.ts/ {print $1" "$2}')
declare -A A; for l in "${L[@]}"; do set -- $l; A[$1]=$(t $1); done; sleep 5
for l in "${L[@]}"; do set -- $l; [ -d /proc/$1 ] && echo "$1 $(($2/60))min $(( $(t $1) - ${A[$1]} )) ticks $(readlink /proc/$1/cwd | sed 's#/home/user/##') $(tr '\0' ' ' </proc/$1/cmdline | grep -oE 'test/[^ ]*')"; done
