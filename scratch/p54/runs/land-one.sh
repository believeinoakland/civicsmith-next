#!/usr/bin/env bash
# land-one.sh: waits for the one landing's list; if it ended whole, opens the pull request and merges it by merge26.sh
R=/tmp/claude-0/s/176718746820/scratchpad/p18/runs; U=/tmp/claude-0/s/176718746820/scratchpad/p19/units/br-provision-out
bash $R/watch.sh br-provision-out > $U/watch.txt
tail -1 $U/runs/progress.txt | grep -q ' ended$' || { echo "LIST DIDN'T END WHOLE"; tail -4 $U/runs/progress.txt; exit 1; }
cd /home/user/br-provision-out; [ -z "$(git status --porcelain)" ] || { echo "not clean"; exit 1; }; git push -q origin claude/br-provision-out
tail -n +3 $U/body.md > $U/pr-body.md
n=$(gh api repos/believeinoakland/civicsmith-next/pulls -f title="Withdrawn provisions, what only a hidden paper tells of a law, letters and counsel packets, and the first run's flaws" -f head=claude/br-provision-out -f base=main -F body=@$U/pr-body.md --jq .number) || exit 1
echo "PR $n"; bash $R/merge26.sh $n "$(cat $U/ids-final.txt)" 2>&1 | tail -5
