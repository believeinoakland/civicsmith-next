cd /home/user/br-case-public/packages
one() { (cd $1 && pnpm -w once test/$2.test.ts > /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-case-public/runs/$(echo $1 | tr / _)-$2.txt 2>&1; echo "$1 $2 $?" >> /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-case-public/runs/done.txt); }
one slice/success-records rules-moved
one slice/case-checks side-wordless
one slice/case-preparation rules-moved
