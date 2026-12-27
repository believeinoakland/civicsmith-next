# A pasted key's route, for an account and for a test

22 December 2026, branch `claude/s-pasted-key`, for harvest map §6 items 332, 335, 346 (j) and 347. The packages type-check, their tests pass and Biome is clean. **No provider, gateway or Cloudflare account was reached, and nothing is deployed:** all are stand-ins, written from Cloudflare's pages as read today.

## Done
- **An account's key** (`fleet/keyholder`, `src/key-store.ts`): `beginKey` answers a form; the browser posts the key to the keyholder's `/give-key`; the keyholder stores it with the team's gateway, under the place as its alias, and keeps nothing. `keyHeld` and `dropKey` serve the rest of `KeyStore`. `slice/ai-accounts` has `gatewayKeys(keyholder, named)`, which makes its `KeyStore` of them.
- **A test's key** (`src/test-key.ts`, `src/tester.ts`): `beginTest` binds it to one address; the tester's Worker sends the container's calls through a door of its own. `fleet/ai-tester` takes no key anywhere.
- **Canon:** `6444ny`, `rkzt3a`, and `sppjdb`, which would have contradicted them (`cyzprtz4b`, `fold-347.json`). Item 347 is in §6.

## The credential that writes to Cloudflare's store
A token of the account's own with `Individual AI Gateway Write` for one gateway, and `Secrets Store Write`. The first is new and names one gateway; **the second covers every secret in the account's store, and Cloudflare offers nothing narrower.** It reads no secret, makes no call through the gateway and deploys nothing. *Whoever took it could replace or delete any secret in the store, change or delete that gateway, and read its logs.* So the keyholder alone has it, only a place drawn at random can be named through it, and content must stay out of the gateway's logs. *The other choices:* a key that passes through the main program, or one entered in Cloudflare's dashboard, which stays open to a team that gives no token. No installation needs to give one.

## Tests
Old tests kept: 0 (the old repository never stored a key or tested an AI). `fleet/keyholder`: 18 cases added, 5 extended. `fleet/ai-tester`: 13 added; 1 rewritten into two; 3 dropped, as nothing there holds a key (one it repeats, one too short, one with a line's end), and the first is now the keyholder's. `slice/ai-accounts`: 7 added, 1 rewritten into two. `dist/ai-list`: one fixture. **Not proved:** that the platform refuses a name leading to a private address (`compatibilityFlags` and its own rule); that its container's calls reach the keyholder; what Cloudflare answers a second key under one alias, which is why a place is given one key at a time.

## Contract changes (tell each user)
| Item | Change | Users |
|---|---|---|
| `Keyholder`, `KeyholderVersion`, `SettingName`, `WorkerConfiguration` | New calls and settings; two more Durable Objects and an entrypoint; `compatibilityFlags` | `slice/ai-accounts`; distribution |
| `testCalls`, `KeyReturned` and their types | New | `fleet/ai-tester`; the page at `RETURN_TO` |
| `TestAsked`, `Started`, `aiTester`, `EndedEarly`, `TesterVersion` | `withKey` for `key`; a form in answer; the keyholder as second argument; `key_absent`, `keyholder_unreachable`, `key_route_unavailable`; `keyholder` | none yet; `slice/ai-accounts` in its next unit, `app/plane` |
| `startTest` | `limitsTold`, `limits_not_told` with a key | screens |
| `ListedPlan.freeEachDay`, `AiAccount.free`, `payPastFree`, `free_amount_used` | New | `dist/ai-list`; screens; `slice/assistant` |
| `Chosen.movedFrom.why` | Loses `use_switched_off` | `slice/assistant` |

## Notices taken (not closed in the canon)
- `6444ny`: `n9t8rnkt9`, `ngr6p21vj`. Nothing to change: `n9cyvjjjx`, `nkbs719d1`, `n2qdeer41`, `n4b1jghd1`.
- `rkzt3a`: `nh6c641ea`, `nx141j25n`. Nothing to change: `n1jbbbtxk`, `ng5f9dc2g`.
- `kafe1f`: `n29xy1y1f` and `n8qdavvzt` (the built-in AI's free amount), `ncnep9s0m` (a use switched off moves on nowhere), `na8egkvvn`. Nothing to change: `n4w6hs67d` and `nx6kvxraj`, since a member away has no session and `choose` refuses one.
- **Not taken: `npdgefpzt`** (`qbsdjh`, a member lends an API account to a project). It came while this was being finished, from a ruling not yet on main. It is a feature of its own, for the coordinator to give out.

## Decisions, with tradeoffs
1. **The main program has the keyholder bind the address; the tester's door can't.** *Cost:* `start` asks two programs.
2. **Nothing is kept for an account's form:** its ticket says all. *Cost:* one form can't be called back; `ai-accounts` empties a place again once it lapsed.
3. **A test's key is sealed in the keyholder's storage,** since a test of hours outlives a program in memory. *Cost:* Cloudflare's recovery copies keep it sealed for up to 30 days.
4. **A key has 8 characters at least, for a test too.** *Cost:* a server with a shorter one can't be tested under it.
5. **A redirect is given to the tester as the answer it is.** The tester ends with `model_unknown`, as before.
6. **How an answer is compressed is the platform's,** so that the key can be found in it.
7. **An AI that refuses the connection under a key is counted as perhaps charged,** as the keyholder can't tell. *Cost:* a test stops a little early.
8. **The keyholder's two limits are told before a test's key too** (`wrnn3d`). *Cost:* one more thing to read.
9. **The free amount is data in the list, in money, one for the copy and by the UTC day,** as Cloudflare counts it ($0.011 for each 1,000 of 10,000 units a day). *Cost:* it is worked out from the list's prices.
10. **Only the team's account goes past it,** with a limit in money on all its use. Taking the limit away brings the free amount back.
11. **A use switched off ends the search on any account it is met at,** not only the first (`avjdqm`: "the account that would pay").

## What a member meets that the canon does not state
15 minutes to send a key; a test whose key never comes ends; a member's own built-in account never goes past the free amount.

## For others
- **`app/plane`:** `reach.keys` is `gatewayKeys(keyholder, named)`, `named` giving Cloudflare's name of a plan's provider; `reach.tester` is `aiTester(binding, keyholder)` once `slice/ai-accounts` takes the tester's types. The page at `RETURN_TO` reads `place` or `test`, with `given` or `refused`. `form-action` allows the keyholder.
- **Distribution:** `TEST_KEYS`, `PLACES` (the class `Place`), `KEY_STORE`, `KEY_STORE_TOKEN`, the flag; the tester's `KEYHOLDER`.
- **`dist/ai-scorer`:** posts its own key to the form's address, as a browser would.
- **Whoever writes the list:** the built-in plan states `freeEachDay` with its page.

## Questions
None new. `mwzw51`, open with Bob, bears on a test's key too: the keyholder opens it in memory.

## Fixes
After the blind verification (`pasted-key-verify.md`). 11 findings: 11 fixed, V8 in part, 0 rejected. A line names the test where there is a new one.

| Id | Outcome | Why |
|---|---|---|
| V1 | Fixed | The body is read whole before the key is lent. What is left is the moment between lending and sending: a call that began before the end. Test: a body still coming when the test ends. |
| V2 | Fixed | The reason phrase is cleaned as the headers are. Test: the case in which the AI repeats the key. |
| V3 | Fixed | Keys for one place are given one after another by a Durable Object of the place, `Place`, which stores nothing. Test: three forms at once, two of one ticket. |
| V4 | Fixed, in the tester | The tester alone remembers a test that ended (30 days), so it now says `over` to a start; the client then ends the wait at the keyholder and answers `null`. The keyholder goes on keeping nothing of an ended test, and its contract now says so: a memory there would refuse a start that failed and is tried again, and would have to be kept. Test: started again, with the answer lost too. |
| V5 | Fixed | The tester refuses the same private names as the keyholder, with a key or without. Test: `printer.local` with no key. |
| V6 | Fixed | A key bound to another address, or a name none can be held under, is told as `absent`; a body too long as `too_long`. None is tried again or counted. Test: all three. |
| V7 | Fixed | Both statements now say that the key is destroyed and that an encrypted copy may stay for 30 days. No test: it would check English (`jfr22y`). |
| V8 | Fixed for 530 | 530 is the platform's own and is told as `provider-unavailable`, with a test. A 409 is given on: an AI answers 409 too, and nothing documented tells them apart. The tester treats it as busy and ends as `provider_unreachable`. The contract says so. |
| V9 | Fixed | Tests for each: the two at the tester's door, `answer-unreadable` from `testCalls`, and 1,000 keys. The code was right. |
| V10 | Fixed | The comment, the stand-in and "Not proved" above. The second step stays, for what an act cut short leaves. |
| V11 | Fixed | The date is gone. |

Contract items changed by the fixes. No package's contract but the two themselves uses them; `slice/ai-accounts` uses `AiTester`'s shape by its own types and type-checks.

| Item | Change | Reason |
|---|---|---|
| `WorkerConfiguration`, `SettingName` | `places`, `placeClass`; `PLACES` | V3: only an object of its own can put two requests in turn |
| `Keyholder.endTest`, `TestCalls.end` | Words: what an end closes, and that nothing is remembered | V4 |
| `TestCallCode` `provider-unavailable` | Words: a name that leads nowhere or to a private address; the 409 | V8 |
| `Started`, `EndedEarly` `key_absent` | Words: `null` for a test that ended; a key bound to another address | V4, V6 |

The cost of V3: a third class to install, and forms for one place wait for each other.

## On landing
22 December 2026. `main` had changed none of these packages, so no test was run again here; the whole tree type-checks after the merge. Nothing under "For others" could be made now: `app/plane`, the distribution and `dist/ai-scorer` are not written.

**Left to the next unit of `slice/ai-accounts`,** from rulings newer than this work: `npdgefpzt` (`qbsdjh`, item 355, lending an account to a project), and `n6ecryjas`, `n8qkg3j2w`, `nazajkgt3` and `nc8dm6bbk` (item 357: no privacy check is required until the team chooses it, and a team may write its own). The package still starts with all seven checks required, and its 13 citations of `x28xse` carry the old title, until then. `nxrweev1b` (`j69h1r`) moved an entry to another group and asks nothing.

## Text for harvest map §6

Item 347 records the route of a test's key. This is the rest.

> **A pasted key's route, and the built-in AI's free amount** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/pasted-key-port.md`). It carries out items 332, 335, 346 (j), 347 and 348 (d). (a) *A key pasted for an account goes from the browser to the keyholder, which puts it in Cloudflare's store and keeps nothing.* For that an installation gives the keyholder a token that can write to the store. *Tradeoff:* Cloudflare offers no token narrower than the whole account's store, so whoever took it could replace or delete any secret there, though read none; the other choices are a key that passes through the main program, or one entered in Cloudflare's dashboard, which stays open to a team that gives no token. (b) *The keyholder keeps nothing of a form for an account; its ticket says all.* *Tradeoff:* one form can't be called back. Keys for one place are given one after another, which takes a third class to install. (c) *A test's key is sealed in the keyholder's storage,* since a test of hours outlives a program in memory. *Tradeoff:* Cloudflare's recovery copies keep it, sealed, for up to 30 days, and the screen says so. (d) *The main program has the keyholder bind the test's address, and the tester then asks for its calls.* *Tradeoff:* starting a test asks two programs. (e) *A key has 8 characters at least.* *Tradeoff:* a server with a shorter one can't be tested under it. (f) *An AI that refuses the connection under a key is counted as perhaps charged.* *Tradeoff:* a test stops a little early. (g) *The keyholder's two limits are told before a test's key too* (`wrnn3d`). *Tradeoff:* one more thing to read. (h) *The built-in AI's free amount is data in the list, in money, one for the copy and by the UTC day,* as Cloudflare counts it. *Tradeoff:* it is worked out from the list's prices. (i) *Only the team's own account goes past it, with a limit in money on all its use; taking the limit away brings the free amount back* (`0d89fp`). *Tradeoff:* a member's own built-in account always stops at it. (j) *A use switched off ends the search on whichever account it is met at* (`avjdqm`). *Tradeoff:* work stops though a later account would have served. *Not proved:* no provider, gateway or Cloudflare account was reached.
