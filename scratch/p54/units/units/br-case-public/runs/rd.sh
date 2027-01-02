B=/home/user/br-case-public/packages/slice; R=/tmp/claude-0/s/176718746820/scratchpad/p19/units/br-case-public/runs
go(){ cd $B/$1 && pnpm -w once test/$2.test.ts > $R/rd-$1-$2.txt 2>&1; echo "$1 $2 exit $?" >> $R/rd-done.txt; }
(go case-judging count-unfound; go docket-signing covered; go success-records rules-moved; go success-records words-gone) &
(go docket-signing acceptance-ended; go docket-signing docket-says; go case-checks way-by-act; go case-checks rules-moved) &
wait; echo ALL >> $R/rd-done.txt
