run(){ cd /home/user/br-goes-out/packages/$1; pnpm -w once test/$2.test.ts > /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-goes-out/runs/$(echo $1|tr / -)-$2.log 2>&1; echo "$1 $2 exit $?" >> /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-goes-out/runs/done2.txt; }
run found/redaction across-cells
run slice/renditions copy-holds
run ui/intake goes-out
run ui/document photo-uncoverable
run ui/case unseen-held
