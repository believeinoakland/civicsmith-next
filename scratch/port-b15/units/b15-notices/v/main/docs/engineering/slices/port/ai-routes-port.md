# `slice/ai-accounts`: how accounts connect, and whose pays

22 December 2026, branch `claude/s-ai-routes`, for harvest map §6 items 332 to 335, and 344 through this package's open notices. The package type-checks, its tests pass and Biome is clean. **No provider, gateway, keyholder or program host was reached:** all are stand-ins (`test/workers/routes.ts`).

## Done
- **No key or provider's token comes here.** A key goes by a form from the browser to the gateway's store. A subscription is signed in to in its provider's program, else with the keyholder, and the list's format refuses a plan with both. An organization's account connects by federated credentials, with nothing entered.
- **The first call says how the account is used** (`openingStatement`: one member's or a group's, no name). `credential` answers it until a call is reported to have carried it; then it is kept with any reply. An objection is told to the owners and use goes on. Connecting again says it anew.
- **An account its provider no longer honors is invalid** until connected again. An empty credit waits for its owner, not for an hour.
- **The keyholder's two limits must be told first** (`limits_not_told`), for a provider's program and a pasted key too.
- **OpenAI** is proved end to end in `openai.cases.ts`: by key, by federated account, and by ChatGPT sign-in, which connects nobody without a registration. `i-openai.md`'s points 1 to 7, 9 and 11 are in; 8 and 10 ask nothing of this package.
- **Item 344:** a member ranks the accounts available to them, sees their own budget and what is left, and their work goes on past a limit. Owners see each member's use, and are alerted for each.

## Tests: 158
109 kept as they were or with a changed setup or value; 15 rewritten; 7 dropped, whose behavior is gone (4 on trading a token, 2 on a sign-in giving a key, 1 on opening a reference); 34 new. The `connected` change of an account by key is now followed by `key_entered`, so one expected count went from 4 to 5. The migration is tested from the tables' earlier shape.

## Contract changes
On `origin/main` one package uses this contract: `dist/ai-list`. Only its test fixtures (`test/workers/support.ts`) should stop compiling; I did not build it here.

| Item | Change | Tell |
|---|---|---|
| `ListedPlan` | `signIn` in place of `signInEnds`; `ConnectWay` has eight ways | `dist/ai-list` |
| `ListedAi` | `checks` moves into each of `plans`; new `moves`: whether the provider says the name changes version | `dist/ai-list` |
| `PriceLine` (words) | A long price covers the whole request | `dist/ai-list` |
| `AiAccountsReach`, `KeyStore`, `AI_PROGRAM_SIGN_IN_PURPOSE` | `programs`, `keyholder`, `federated`, `ReferenceCheck`; `KeyStore.form` for `put`; one purpose for two. `SignIns` and all with it go | composition root |
| `connectAccount`, `reconnectAccount`, `beginSignIn`, `finishSignIn`, `removeAccount` | No secret in; a form out; what the person must still end at the provider | screens |
| `AiTester.start`, `startTest` | `withKey`, and a form for the key, in place of the key | `fleet/ai-tester` |
| `CallCredential`, `CallAllowed`, `CallMade`, `ProviderTrouble`, `Chosen.endUser` | Six ways to present; `opening`; `cut_short`; `no_credit`; an opaque name for each member | `slice/assistant`, `fleet/agent` |
| `AccountOrder`, `orderAccounts` | `carriesOn` goes | screens |
| `rankAccounts`, `MyBudget`, `LimitStanding.byMember`, `wayLimits`, `openingStatement` | New | screens |
| `KeyRefused`, `KeyMalformed` | Go | screens |

**`kernel/credentials`:** nothing uses `replaceSecret` now. I left it. Its comments cite `1yvbjm` by its old title and speak of a provider's token.

## Notices taken (not closed in the canon)
`n0k44ssyx`, `nbedh0387`, `nmj541ejt`, `nygtj3kae`, `n2a83j2jy`, `n8ynw1962`, `nn3fr6734`, `nwf03wy3d`, `nx90hz970`. With nothing to change here: `ncca6x82n`, `nkzbjv2dn`, `ntmd9dscp`, `nttcg182y`.

## Decisions, with tradeoffs
1. **What opens a sign-in in a program is sealed by `kernel/credentials`** (`keepSecret`, `openSecret`), though the brief had them go: `fleet/provider-programs` asks its caller for exactly that, and no provider knows it. *Cost:* losing the seal key means signing in again.
2. **A reference is never opened here:** it is checked, and handed on to the store that adds the secret. *Cost:* a store that can't add one to a call can't be used.
3. **A federated account is named by the deployment, for the team or one project,** and serves one account. *Cost:* connecting starts with a deployment; no member connects one as their own.
4. **An account keeps its keyholder connection when it signs in again,** as only the keyholder knows whether the old token can be withdrawn beside the new.
5. **Calls that go out together may each carry the statement,** against one going out without it.
6. **An organization with terms of its own is a plan of its own in the list,** chosen as it connects. *Cost:* more plans to keep.
7. **Past the first, an account that is off, stopped or not connected is passed.** One that is down ends the search, so the member is asked (`236385`). The first still refuses if it is off.
8. **A ranking orders a member's own accounts one by one, and others' only by owner,** whose order holds.
9. **The list's format stays `/1`,** since none was ever published.

## What others must change
- **`fleet/keyholder`: a route that takes a pasted key from the browser into Cloudflare's store,** answering `KeyStore.form`; and the same for a test's key. **Until then nobody can connect by pasting a key:** `key_store_unavailable`. Entering it in Cloudflare's dashboard works.
- **`fleet/ai-tester`:** `start` takes `withKey` and answers a form.
- **`fleet/provider-programs`:** a way to end a sign-in whose `holder` is gone. When a member is deactivated it is destroyed, so their sign-in stays there, sealed and closed to all.
- **`fleet/agent`:** sends the statement first and reports it; calls straight to the provider for a federated account; reports `signed-out`, and the keyholder's ended connections, as `credential_refused`.
- **Composition root:** the page at `RETURN_TO` calls `finishSignIn` with the connection and receipt, in the member's session.

## Questions
1. `avjdqm` (technical): a use switched off "is refused on that account". Does the work then go on with the next account? *Recommend* yes, asked first where the payer changes; the old words "never moves on" are gone. Built so. **Superseded by harvest map §6 item 349 (p):** no. The use is refused, says whose setting stopped it, and never moves on, asked or not. The code is still to change (`integration-ai-routes.md`, "Left for other packages").
2. `avjdqm` (technical; settled as recommended, item 349 (q)): is the team's account available past a project's limit without the team opening it? *Recommend* yes: `mpg6yx` counts it among a member's accounts. Built so.
3. `b0zwn2` (technical; folded with item 349): it has a reference "read at each call", and a key "passed" by the application. *Recommend* it say who reads and who passes, after `mwzw51`.
4. `pc2n6f` (to tell Bob, not to ask): the statement's words are in `src/openings.ts`; he may change them.

## Fixes
After the verify report (`ai-routes-verify.md`): 17 findings, 17 fixed, none rejected; V9's stated evidence was partly wrong. Where this section differs from the text above, this section holds.

| Finding | Outcome | Why |
|---|---|---|
| V1 | Fixed | The form's lapse is kept with its place. A place given up is emptied at once, and again ten minutes after its form lapsed, and only then forgotten. A key a person enters late in the gateway's own dashboard has no lapse to go by, so it is not covered. |
| V2 | Fixed | `credential` answers `connecting`, which connecting it presents, and `count` and `trouble` take it back. A step no longer keeps one. |
| V3 | Fixed | The statement is recorded for the connecting its call presented, so the new one's AI is still told. |
| V4 | Fixed | Each call that carried the statement keeps its own reply. The one that objected is shown, with its own words. |
| V5 | Fixed | Every objection of an owner's accounts is told until seen, of an account connected again or removed too. |
| V6 | Fixed | The statement and its reply are recorded before the account's removal is looked at. |
| V7 | Fixed in words | The contract says that a deactivated member's sign-in stays in the program, closed to everyone, and the test shows it. The mend is `fleet/provider-programs`', as listed above. |
| V8 | Fixed | A project's account left out of a ranking stands right after the last of that project's ranked, or first of all. One existing expected order changed with it: `A2 H1 A1 H2` is now `A2 H1 H2 A1`, since the usual order has H2 before A1. |
| V9 | Fixed | A run is given nothing for the step of a member it does not act for, by whichever route. The assistant's context names only its credential, so the member is asked of `kernel/credentials` (`runOf`). |
| V10 | Fixed | The upkeep asks the keyholder once a day how its connections stand, and one that ended is `refused`. `AiAccount.endsAt` says when an entered token ends, and the account is `refused` from then. A program's `standing` does not say that a sign-in ended, so there a failed call still tells it. |
| V11 | Fixed | Connecting again clears `tested`, and a call on an earlier connecting changes neither `tested` nor the account's health. |
| V12 | Fixed | The store is asked whether a key was entered before its place is emptied: `may_stay` if so, or if it cannot say. |
| V13 | Fixed | What the deployment names changes only with a start, so the start that finds an account named no more keeps the instant, and forgets it if it is named again. |
| V14 | Fixed | The statement now also says suggestions and exploring. The words are still Bob's to change (question 4). |
| V15 | Fixed | (a) to (f) each have a test; all the code was right. |
| V16 | Fixed | Both tests are named for what they show. |
| V17 | Fixed | Both comments are true now. A session that ended meanwhile no longer destroys what opens a sign-in: the upkeep ends it, and a test shows it. |

**Contract changes.** No other package's `contract.ts` uses this package, and only `slice/assistant` and `fleet/agent`, not yet built on it, will meet the first two.

| Item | Change | Reason |
|---|---|---|
| `CallAllowed`, `CallMade` | `connecting: number` | V2, V3, V11: a hold may outlast one connecting, so only the call can say which it presented |
| `AccountsForWork.trouble` | Takes `connecting` second | V2 |
| `AiAccount` | `endsAt: Instant \| null` | V10 |
| `rankAccounts`, `startAiAccounts`, `aiAttention`, `OpeningGiven`, `credential`, `AccountsForWork` | Words | V4 to V9, V13 |

**Tables.** `key_place` gains `lapses_ms`, `account` gains `ends_at` and `unnamed_at`, `use_hold` loses `generation`, and `opening` has a row for each call.

**For others.** `slice/assistant` and `fleet/agent` hand `connecting` back with each call's count and trouble.
