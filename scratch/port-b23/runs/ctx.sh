#!/usr/bin/env bash
# ctx.sh: this session's context and that of every worker, in thousands; tells of compaction
cd /home/user/civicsmith-next && node tools/checks/src/compacted.ts 2>/dev/null
