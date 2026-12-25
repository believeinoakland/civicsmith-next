#!/bin/bash
# item.sh <package> <item>...: canon item without the long lists of re-exports
cd /home/user/w4-capture; NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs item "$@" 2>/dev/null | awk '/^export type \{$/{s=1} !s{print} /^\} from /{s=0}' | cat -s
