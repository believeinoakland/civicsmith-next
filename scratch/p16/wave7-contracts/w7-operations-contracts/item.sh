#!/bin/bash
# items without the pass-on lists
S=/tmp/claude-0/s/952222146101/scratchpad/wave7-contracts/w7-operations-contracts
$S/c.sh item "$@" | python3 -c "
import re,sys
t=sys.stdin.read()
t=re.sub(r'export (type )?\{[^}]*\} from[^\n]*\n','',t)
t=re.split(r'\n---- what they refer to',t)
print(re.sub(r'\n{3,}','\n\n',t[0]))"
