( cd /home/user/br-cover/packages/found/redaction; for t in may-stand text office; do pnpm -w once test/$t.test.ts > /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-cover/runs/r3-$t.txt 2>&1; done ) &
( cd /home/user/br-cover/packages/ui/document; pnpm -w once test/stays.test.ts > /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-cover/runs/r3-stays.txt 2>&1; cd ../../intake/withholding; pnpm -w once test/withholding.test.ts > /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-cover/runs/r3-withholding.txt 2>&1 ) &
wait
