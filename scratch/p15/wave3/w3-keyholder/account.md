# w3-keyholder: account

Committed as 072eb26f on claude/w3-keyholder (worktree /home/user/w3-keyholder). Not pushed, no pull request opened.

NOT READY TO MERGE AS IT STANDS: `ci` will fail on the type-check of `slice/ai-accounts`. The stand-in `fakeKeyholder` in its tests (packages/slice/ai-accounts/test/workers/routes.ts) lacks the two new methods. My task forbids changing a package it doesn't name, so I left it. The mend is two lines, in /tmp/claude-0/s/818204523521/scratchpad/wave3/w3-keyholder/ai-accounts-stand-in.patch (`git apply --check` passes; it was not applied or type-checked). It has to be in the same pull request. If it goes in, take the `Keyholder` line out of "Must act" and the point under "Owed by others" in docs/engineering/slices/port/owed/w3-keyholder.md, else the merge raises a notice that is already met.

## Done
- src/own-ai.ts, new: `tellOwnAi` makes a custom provider (POST, `enable: true`, scheme and host with port), and on 409 finds it by exact slug and compares address and `enable`. `forgetOwnAi` finds by exact slug and deletes by id. Never a PATCH.
- src/cloudflare.ts, new: the requests, paged lists and deletions that src/key-store.ts had, now shared; the caller says what a status means. key-store.ts behaves as before.
- Client, wire names (`tell-gateway`, `forget-at-gateway`), main-program.ts, CLAUDE.md (rules, key list with x25wvn).
- contract.ts is the paper, each item bound; the paper is removed.
- edge/words: `GatewayChanged`, `GatewayCode`, `GatewayNotGranted`, `OwnAiNameMalformed` listed as met by nobody (between programs) in test/unmet-types.ts. No words added.
- fleet/agent and fleet/ai-tester: read at every cited place; no comment had become untrue, so neither is changed.
- Cloudflare's pages were read again on 25 December 2026: custom providers, authentication, and the API's create, list and delete.

## Checked
- `pnpm check packages/fleet/keyholder packages/edge/words`: keyholder 109 tests pass, words 40 pass; the command as a whole FAILED, on the type-check above, with 7 tasks not reached.
- Type-checked apart and clean: edge/words, fleet/agent, fleet/ai-tester, slice/web-search, dist/ai-scorer, dist/bundler, app/plane. Biome is clean on both changed packages.
- Six new cases in test/workers/own-ai.cases.ts, one for each promise, and two lines in client.test.ts.

## Contract changes against main (by `canon merged --dry-run`)
- `Keyholder`: two methods. Users: fleet/agent, fleet/ai-tester, slice/web-search (nothing to do), slice/ai-accounts (the stand-in).
- `KeyDoor` (fleet/agent) and `WorkerConfiguration` (no user): comments alone.
- Against the paper, one change: "with neither [keyStore nor keyStoreToken] ... all else works" now also says that the gateway is told of no AI, since `tellGateway` then answers `store-not-installed`.

## Notices: all still open, to be closed with the pull request's number
- Met by this change: n98h2nca2, nzwaqfq47 (fleet/keyholder).
- Ask nothing of the code: n88fpz7rj, njc92xw4h (fleet/agent), nrqxn8dxj (fleet/ai-tester).
- `canon notices --below fleet/keyholder,edge/words` lists 69 open ones, nearly all because edge/words rests on every package. None but those five is this unit's.

## Technical decisions
- 403 is taken for the permission not granted; any other 4xx but 408 and 429 is `gateway-refused`. Cloudflare doesn't state the status. Both rules are in `codeOf`. Tradeoff: an ended credential that is answered 403 is told as not granted.
- The address found is compared whole, not by origin as the contracts' page says: a path added there would send calls elsewhere, and the contract calls a changed address `gateway-changed`. A closing slash is no change. Tradeoff: if Cloudflare rewrote addresses in another way, a repeated ask would say `gateway-changed`.
- "Not found" to a deletion can mean gone or no access, so it is looked at again; still there is `gateway-unavailable`. Tradeoff: one request more, in that case alone.
- A name said to be taken that the list doesn't show, or an entry whose address or `enable` is missing, is `gateway-unavailable`, to be asked again.
- The provider's display name is the slug, since Cloudflare states no rule on display names. Tradeoff: in the dashboard an administrator knows the AI by the address beside it.
- The making is asked first and once, waited for 30 seconds at most, so a later request never makes anything; that keeps the five minutes.

## Not tried
Nothing was tried with a real key or account. What the contracts' page lists as not known stays so; the pages read again don't answer it.

## Questions for Bob
None.
