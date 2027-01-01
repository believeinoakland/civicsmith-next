#!/usr/bin/env bash
# room.sh: ends once the load is under 8 and 6 GB are free, twice in a row
n=0; while [ $n -lt 2 ]; do sleep 40; read -r l _ < /proc/loadavg; m=$(awk '/MemAvailable/{print int($2/1048576)}' /proc/meminfo); [ "${l%.*}" -lt 8 ] && [ "$m" -ge 6 ] && n=$((n+1)) || n=0; done; echo "ROOM: load $l, $m GB"
