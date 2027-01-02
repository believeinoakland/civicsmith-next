#!/usr/bin/env bash
# open.sh <unit> : opens claude/sm-b30-<unit>'s pull request from its pr.md (first line "# title"); with a number as $2, brings that one's text up to date
f=/tmp/claude-0/s/003111130468/scratchpad/p19/b29-shell/pr.md; r=repos/believeinoakland/civicsmith-next/pulls
t=$(sed -n '1s/^# *//p' $f); b=$(sed 1d $f)
grep -q claude.ai/code/session_ <<<"$b" || b="$b"$'\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_018BhcecL7iAcuTd7mCjezAG'
if [ -n "${2:-}" ]; then gh api -X PATCH $r/$2 -f title="$t" -f body="$b" --jq .number; else gh api $r -f head=claude/sm-b29-rest -f base=main -f title="$t" -f body="$b" --jq .number; fi
