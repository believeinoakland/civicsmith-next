while pgrep -f run-br-14b-slices.mjs >/dev/null; do sleep 5; done
tail -1 /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-14b/runs/progress.txt | grep -q ended || { echo "SLICES FAILED"; tail -5 /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-14b/runs/progress.txt; exit 1; }
node /tmp/claude-0/s/176718746820/scratchpad/p18/runs/run-br-14b-run.mjs > /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-14b/runs/runner3.txt 2>&1; tail -25 /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-14b/runs/progress.txt
