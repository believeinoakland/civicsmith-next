#!/usr/bin/env bash
# after joint 39's merge: raises anew what was joined to three closed notices
export NODE_NO_WARNINGS=1 NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy; U=/tmp/claude-0/s/176718746820/scratchpad/p19/units; cd /home/user/civicsmith-next
c="node tools/canon/cli/canon.mjs notice"
$c slice/case-evidence reachOf $U/br-hidden-duty/notice-other-reasons.md --kind flaw
$c found/redaction RedactDetail $U/br-low-flaws/notice-type1.md --kind flaw
$c ui/subjects standard $U/br-joint-39/notice-standard.md --kind flaw
