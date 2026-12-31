#!/usr/bin/env bash
# Whether this session's account and environment can take on Civicsmith development: bash docs/harvest/setup/check.sh
# It changes nothing outside this checkout's own node_modules, and prints no secret. Each line says OK, MISSING or
# LATER (wanted, and not needed to begin), with the letter of its fix in README.md beside this file.
set -uo pipefail
cd "$(dirname "$0")/../../.." || exit 2
missing=0
say() { printf '%-8s %s  %s\n' "$1" "$2" "$3"; [ "$1" = MISSING ] && missing=$((missing + 1)); return 0; }
code() { curl -s -o /dev/null -m 20 -w '%{http_code}' "$@" 2>/dev/null; }
R=believeinoakland/civicsmith-next

# A. GitHub
[ "$(gh api "repos/$R" --jq .permissions.push 2>/dev/null)" = true ] \
  && say OK A "GitHub answers, and this account may push to $R" \
  || say MISSING A "GitHub doesn't answer for $R, or this account may not push there"
git push --dry-run -q origin "HEAD:refs/heads/claude/setup-check-dry-run" >/dev/null 2>&1 \
  && say OK A "git reaches the repository to push (tried dry: nothing was sent)" \
  || say MISSING A "git can't push to the repository (tried dry)"
git ls-remote -q https://github.com/neobobkrause/civicsmith-copy HEAD >/dev/null 2>&1 \
  && say OK A "the old repository, neobobkrause/civicsmith-copy, can be read" \
  || say MISSING A "the old repository, neobobkrause/civicsmith-copy, can't be read"

# B. The environment's variables
is() { [ "${!1:-}" = "$2" ] && say OK B "$1 is $2" || say MISSING B "$1 should be $2"; }
is CANON_URL https://civicsmith-canon.believeinoakland.workers.dev
is CANON_TOKEN proxy
is NODE_USE_ENV_PROXY 1
[ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ] && say OK B "CLOUDFLARE_ACCOUNT_ID is set" || say MISSING B "CLOUDFLARE_ACCOUNT_ID isn't set"
[ -n "${CIVICSMITH_ADMIN_TOKEN:-}" ] && say OK B "CIVICSMITH_ADMIN_TOKEN is set (whether it still holds isn't tried)" \
  || say LATER B "CIVICSMITH_ADMIN_TOKEN isn't set: needed only to change the repository's settings"

# C. The canon. Tried with the values it should have, so that a missing variable doesn't hide a missing secret.
[ -d tools/canon/node_modules ] || (cd tools/canon && npm ci --silent >/dev/null 2>&1)
answer=$(CANON_URL=https://civicsmith-canon.believeinoakland.workers.dev CANON_TOKEN=proxy NODE_USE_ENV_PROXY=1 NODE_NO_WARNINGS=1 \
  node tools/canon/cli/canon.mjs ls 2>&1)
case $answer in
  *"Foundation"*) say OK C "the canon answers, signed in" ;;
  *"not signed in"*) say MISSING C "the canon is reached, but its session token is missing or wrong (a network secret)" ;;
  *) say MISSING C "the canon isn't reached: $(tail -1 <<<"$answer" | cut -c1-120)" ;;
esac

# D. Cloudflare: the canon's Worker, and the record of tests that have passed
if [ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ]; then
  cf() { code -H 'Authorization: Bearer proxy' "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/$1"; }
  b=$(cf r2/buckets/civicsmith-build-cache)
  [ "$b" = 200 ] && say OK D "the record of passed tests (R2) is reached" \
    || say MISSING D "the record of passed tests (R2) isn't reached (answer $b): every test would run again here"
  w=$(cf workers/scripts/civicsmith-canon/settings)
  [ "$w" = 200 ] && say OK D "the canon's Worker can be managed" \
    || say LATER D "the canon's Worker can't be managed (answer $w): needed only to redeploy it"
else say MISSING D "Cloudflare can't be tried before CLOUDFLARE_ACCOUNT_ID is set (B)"; fi

# E. The network: package registries, and a few of the hosts in allowed-hosts.txt (the session compares the whole list)
[ "$(code https://registry.npmjs.org/)" = 200 ] && say OK E "packages can be fetched" || say MISSING E "registry.npmjs.org isn't reached"
for h in www.oaklandca.gov developers.cloudflare.com leginfo.legislature.ca.gov; do
  [ "$(code "https://$h/")" != 000 ] && say OK E "$h is allowed" || say LATER E "$h isn't allowed: wanted by workers who read there"
done
[ "$(code https://www.fec.gov/)" != 000 ] && say OK E "www.fec.gov is allowed" || say LATER E "www.fec.gov isn't allowed: wanted for the federal bulk files"

# F. What the setup script writes
want='const s=JSON.parse(require("fs").readFileSync(process.env.HOME+"/.claude/settings.json","utf8"));'
node -e "$want process.exit(s.idleCompaction===false && s.env?.CLAUDE_AUTOCOMPACT_PCT_OVERRIDE==='97' && s.env?.CLAUDE_CODE_AUTO_COMPACT_WINDOW==='1000000'?0:1)" 2>/dev/null \
  && say OK F "compaction: idle off, at 97% of 1M tokens" || say MISSING F "compaction isn't set as it should be"
node -e "$want process.exit((s.autoMode?.environment??[]).length>1 && (s.permissions?.allow??[]).some((a)=>a.includes('canon.mjs'))?0:1)" 2>/dev/null \
  && say OK F "auto mode knows the team's repositories and services" || say MISSING F "auto mode isn't told of the team's repositories and services"
grep -q "Bob's saved rules" "$HOME/.claude/CLAUDE.md" 2>/dev/null \
  && say OK F "Bob's saved rules are loaded" || say LATER F "Bob's saved rules aren't in the setup script: they may be in this account's memory instead (the session looks)"

# G. The machine
v=$(node -p 'const [a,b]=process.versions.node.split(".").map(Number); a>22||(a===22&&b>=18)' 2>/dev/null)
[ "$v" = true ] && say OK G "Node $(node -v)" || say MISSING G "Node 22.18 or later is needed; here is $(node -v 2>/dev/null)"
for t in pnpm gh python3 git; do command -v $t >/dev/null && say OK G "$t is there" || say MISSING G "$t isn't there"; done
node -e "require('playwright').chromium.launch().then((b)=>b.close()).then(()=>process.exit(0),()=>process.exit(1))" >/dev/null 2>&1 \
  && say OK G "the browser starts" || say LATER G "the browser doesn't start: needed for screens and walks"
say OK G "$(nproc) processors, $(awk '/MemTotal/{print int($2/1048576+0.5)}' /proc/meminfo) GB (the runs are reckoned by 4 and 16)"

echo
[ $missing = 0 ] && echo "READY: nothing is missing here. README.md, \"What the script can't see\", is still to be looked at." || echo "NOT READY: $missing missing. README.md has the fix by letter."
exit $((missing > 0))
