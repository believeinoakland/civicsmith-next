#!/usr/bin/env bash
# canon.sh <args>: the canon command of the worktree you stand in, one at a time over the whole machine (two at once overload its database)
exec 9>/tmp/canon-b30.lock; flock 9
NODE_NO_WARNINGS=1 node "$(git rev-parse --show-toplevel)/tools/canon/cli/canon.mjs" "$@" 9>&-
