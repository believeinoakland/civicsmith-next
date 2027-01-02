run(){ cd /home/user/br-signed/packages/$1; pnpm -w once test/$2.test.ts > /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-signed/runs/$(basename $1)-$2.txt 2>&1; echo "$2 exit $?" >> /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-signed/runs/done.txt; }
run slice/case-judging undone-day
run slice/public-docket kind-and-contesting
run slice/case-document figure-entered
run ui/published docket-kind
run slice/docket-documents kind
run slice/public-read saved-as
run slice/docket contest-fits
run slice/docket-signing contesting
run slice/case-checks figure-entered
