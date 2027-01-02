#!/usr/bin/env bash
# open32.sh <folder in p19> <branch> [<number>]: opens the branch's pull request from <folder>/landing.md (first line "# title"); with a number, brings that one's text up to date
f=/tmp/claude-0/s/003111130468/scratchpad/p19/$1/landing.md; r=repos/believeinoakland/civicsmith-next/pulls
t=$(sed -n '1s/^# *//p' "$f"); b=$(sed 1d "$f")
grep -q claude.ai/code/session_ <<<"$b" || b="$b"$'\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_018BhcecL7iAcuTd7mCjezAG'
if [ -n "${3:-}" ]; then gh api -X PATCH $r/$3 -f title="$t" -f body="$b" --jq .number; else gh api $r -f head="$2" -f base=main -f title="$t" -f body="$b" --jq .number; fi
