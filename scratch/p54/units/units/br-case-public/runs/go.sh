cd /home/user/br-case-public/packages
one() { (cd $1 && pnpm -w once test/$2.test.ts > /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-case-public/runs/$(echo $1 | tr / _)-$2.txt 2>&1; echo "$1 $2 $?" >> /tmp/claude-0/s/176718746820/scratchpad/p19/units/br-case-public/runs/done.txt); }
one slice/case-judging count-unfound
one slice/case-document side-wordless
one ui/case void-of-rule
one slice/case-checks rules-moved
one slice/case-checks side-wordless
one slice/success-records rules-moved
######################################
