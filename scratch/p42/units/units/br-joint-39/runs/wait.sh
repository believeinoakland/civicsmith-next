#!/bin/bash
# waits until fewer than N of my lanes run, or 9.5 minutes
n=${1:-1}; for i in $(seq 114); do [ $(pgrep -fc "runs/go.sh") -lt $n ] && break; sleep 5; done
pgrep -fa "runs/go.sh" | cut -c1-200; tail -25 $(dirname $0)/runs.log
