# `slice/ai-accounts`: blind verification

22 December 2026, commit `2595daa` on `claude/s-ai-accounts`. Judged against the canon, the contracts and the standards. The package's tests were not run; each probe was new. Paths are from the repository's root.

**Not wholly blind:** the builder's report was opened by mistake, after the code and tests had been read. No finding rests on it.

8 defects, 10 gaps, 1 on the standards. V1 to V4 matter most.

Found sound: three steps at once for the last call of a limit give it to one; a use switched off is not moved past, by a list or by a pick; a member's own account serves nobody else; a hidden project is not told to administrators in what waits, the team's page or its changes; no key or token is in this package's tables; a member's sealed sign-in opens for their standing question; no state is kept between requests and the clock and randomness are passed in; citation titles are current; no old ids, open-work marks or foreign SQL.

Two notices of `kernel/ops.CallContext` and `kernel/credentials.SignInPaused` (`nvt5kh59t`, `nwjn2n42c`) are open for this package. Both add to the providers' items and need no change here.

## V1 (defect) `packages/slice/ai-accounts/src/calls.ts:290`

A call first reported as charged to the account, and later found charged to the gateway's credits, does not stop the account. `charged` takes the later report only where the first said `not_said`, so a correction is dropped and the account goes on spending the team's credits.

*Evidence.* Probe: `count` with `charged: "account"`, then the same call with `"gateway_credits"`: both answer `stopped: false`, and the next `choose` is given the account.

*Breaks.* `21djkr`; contract `AccountsForWork.count` ("One found charged to the gateway's credits, by whichever report, stops the account").

## V2 (defect) `packages/slice/ai-accounts/src/connect.ts:159`

Connecting the team's own AI that asks for no key uses up the team's built-in AI account. The mark `built_in_given` is set for any team account connected in the way `built_in`, and a team's own AI has that way too. A founder who then chooses `team` is given no built-in account, ever. The same line also withholds it where an administrator connected the real built-in AI by hand and removed it before the choice, which the contract does not say either.

*Evidence.* Probe: `saveOwnAi`, connect it for the team by `built_in`, `chooseAssistant({ reach: "team" })`: `ownersAi` holds only the own AI's account, which is off. By hand and removed first: no account at all.

*Breaks.* `6j100t`, `er5np5`; contract `startAiAccounts` (the team is given an account on the built-in plan; only one removed that it was given is not made again).

## V3 (defect) `packages/slice/ai-accounts/src/calls.ts:331`

A refused credential is not marked on an account that presents nothing. `refusedBy` returns unless the connection is `held`, so for a team's own AI connected as needing no key, whose address now asks for one, `trouble` answers `true` and records nothing. The account stays `not_needed`, serves every next step, and its owner is told nothing.

*Evidence.* Probe: own AI connected by `built_in`, `trouble({ what: "credential_refused" })`: accepted; the connection is still `not_needed` and `aiAttention` is empty.

*Breaks.* Contract `AccountsForWork.trouble` ("A refused credential is told to the owners, and serves nothing until connected again").

## V4 (defect) `packages/slice/ai-accounts/src/choose.ts:145`

Euros are held and shown as dollars. `isMeasurable` passes a limit in dollars when any AI of the account is priced in dollars; `roomFor` then takes the bound of the AI chosen, whatever its currency, and labels it with the limit's. The step's room is a wrong sum, and its calls, costed in euros, never count as known against the limit.

*Evidence.* Probe: two AIs on one plan, one priced in EUR and preferred, a limit of 5 USD. The room answered is `0.01 USD`, which is the EUR bound; after the call `used` is `0 USD` with one call unstated at `0.01 USD`.

*Breaks.* Contract `Money` ("Amounts of two currencies are never added") and `MoneyNotMeasurable` (prices in another currency); `59mdhw`.

## V5 (defect) `packages/slice/ai-accounts/src/choose.ts:280`

`payer_not_agreed` names the wrong payer once the act's payer has moved. It always answers the first account of the list as `account` and `payer`, not who paid for the act's step before, which is what the member must compare. When work goes back to the first, `payer` and `next` are the same owner and account, so the member is asked to agree to a change that the answer does not show.

*Evidence.* Probe: a step on the project's account; it goes down; the member picks their own, agreed; a minute later the next step refuses with `payer` = the project and `next.payer` = the project, the same account in both.

*Breaks.* `vm0wjs`; contract `ChooseDetail` and `PayerNotAgreed` ("than who paid for the act so far").

## V6 (defect) `packages/slice/ai-accounts/src/attention.ts:59`

An account stops serving and nobody is told, where a listed plan that had no warning gains one. `warning_changed` is given only where an earlier warning was accepted. The account, connected and on, refuses all work with `warning_unaccepted`. Related: `since` is the instant the list held was taken, so it moves with each later list though the warning did not change.

*Evidence.* Probe: an account on, then a list whose plan has `trainsOnContent`: `choose` refuses `warning_unaccepted`, and its owner's `aiAttention` is `[]`.

*Breaks.* `jvp2r2`; contract `AiAttention` ("a warning that changed" waits for the caller) and `acceptWarning` ("A changed warning asks again").

## V7 (defect) `packages/slice/ai-accounts/src/estimates.ts:22`

An estimate says 0 tokens where nobody stated any. Five steps whose calls stated no tokens give an estimate that is `known` with tokens 0 to 0; one silent step in twenty puts the low end at 0. `limits.cases.ts:386` fixes this as expected. `UseTotals.tokens` has the same fault in `totals.ts:23`, where the contract gives no field to say it, so that half needs a contract item.

*Evidence.* Probe: five calls with every metered value `null`: `{ known: true, from: "own_acts", tokens: { low: 0, high: 0 } }`.

*Breaks.* `qg3bg3` ("no estimate yet" until measured); the package's own rule in `CLAUDE.md` (a token count nobody stated is never taken as zero).

## V8 (defect) `packages/slice/ai-accounts/src/choose.ts:304`

The reason a step moved is said to be `down` whenever the member picked, though the account it moved from was not down. With the first account at its limit and the second down, a pick of the third is shown as moved from the first because it was down.

*Evidence.* Probe: list A (at its limit), B (down), C; `instead: C` answers `movedFrom: { account: A, why: "down" }`. `passed` holds `limit` for A and is not read.

*Breaks.* `vm0wjs` (a move is shown); contract `Chosen.movedFrom` (which one it moved from and why).

## V9 (gap) `packages/slice/ai-accounts/src/own-ai.ts:85`

A team's own AI reported `model_gone` cannot be mended. Saving it with a corrected model or address leaves its row in `gone_model`, which only a newer signed list clears. In a copy that fetches no list it is refused for good, unless saved as a new AI with new accounts. The contract's words ("until a newer list is taken") are kept, but they rest on the list, which says nothing of a team's own AI; the contract needs the exception.

*Evidence.* Probe: `trouble({ what: "model_gone" })`, then `saveOwnAi` with another model: `chooseToTest` still refuses, `model_gone`.

*Breaks.* `jg6v82`; contract `saveOwnAi` (what a result rested on having changed, it is judged anew) against `AccountsForWork.trouble`.

## V10 (gap) `packages/slice/ai-accounts/src/upkeep.ts:189`

A purged project's id stays in `use_hold` and `explore_ask` where it had no account or list of its own. `purged` finds projects only from those two tables, so work done in a project and paid by a member's own or the team's account is never found. The code says that what names the project goes, and the package's test of it covers only a project with an account.

*Evidence.* Probe: a call in a project paid by a member's account, and a question of the project put to the team's; purge; upkeep three times: both tables still hold the project's id.

*Breaks.* `0c6kn6`, `a19qth` (a purge clears the rows of the bundle); the comment at `upkeep.ts:180`; test `waiting.cases.ts`, "a project purged has its accounts and key places go".

## V11 (gap) `packages/slice/ai-accounts/src/connect.ts:122`

A connecting that fails after its key was handed over does not set the alarm. `placed` records a place and `key_refused` or `key_store_unavailable` returns before `wake`. A store that took the key and then did not answer keeps it until something else sets the alarm. `finishSignIn` returns early in the same way. The test of a connecting cut short fires the alarm by hand, so it does not show this.

*Evidence.* Probe, with no list to fetch: `connectAccount` refuses `key_refused`; the alarm is `null` and one place is recorded.

*Breaks.* `p5p0rd`, `t6kyg6`; contract `startAiAccounts` (the upkeep empties the places of a connecting cut short).

## V12 (gap) `packages/slice/ai-accounts/src/limits.ts:46`

A step under way before a limit in money was set, on a plan with no prices, counts for nothing against it. Its hold has no money, so `roomIn` answers zero, both as room held and as the room of calls that stated no cost. `limit.unstated` then reads `calls: 1, counted: 0`, and the next step is given the whole limit.

*Evidence.* Probe: a step on a plan that reports costs and has no prices; `setLimits` 1 USD; the step's call states no cost; the next step's room is 1 USD.

*Breaks.* Contract `setLimits` ("What was used already counts") and `LimitStanding.unstated`; `59mdhw`.

## V13 (gap) `packages/slice/ai-accounts/src/choose.ts:163`

Where this copy's own steps stated no money, the list's typical cost is not used, though the list has one. `typicalCost` rests on `estimateFor`, which prefers five own steps even when they say nothing of money, so every step then holds all that is left and work goes one at a time.

*Evidence.* Probe: typical cost at most 0.02 USD and a limit of 1 USD: the room is 0.02 at first, and 0.90, all that is left, after five steps whose cost was not stated.

*Breaks.* Contract `AccountsForWork.choose` (by what such work has typically cost; only with neither is all that is left held).

## V14 (gap) `packages/slice/ai-accounts/src/connect.ts:341`

A sign-in begun before its plan lapsed or was retired still makes a new account on it. `finishSignIn` reads the plan again and does not judge its standing; its codes in the contract lack `plan_not_offered` as well.

*Evidence.* Probe: `beginSignIn`, a list that retires the plan, `finishSignIn`: accepted.

*Breaks.* `8m2wfk`; contract `PlanNotOffered` ("no new account is made on it").

## V15 (gap) `packages/slice/ai-accounts/src/calls.ts:235`

The step that traded a token for a key can no longer report trouble with that key. `keyInstead` raises the account's generation and the hold keeps the old one, so a refusal, a limit or a fall reported under it is accepted and dropped until another step meets it.

*Evidence.* Probe: the token is traded for a key by `credential`; `trouble({ what: "credential_refused" })` under the same hold answers `true`, and the next `choose` is given the account.

*Breaks.* Contract `AccountsForWork.trouble` ("marks the account, so the next choice goes by it").

## V16 (gap) `packages/slice/ai-accounts/src/choose.ts:316`

`UseAsked.present` is read nowhere, so whether the member is there changes nothing. Either it decides something here, or the contract should drop it or say that it does not.

*Evidence.* No file under `src/` reads `present`.

*Breaks.* Contract `UseAsked` (`present` says whether the member is there to answer).

## V17 (gap) `packages/slice/ai-accounts/src/declare.ts:258`

Sharing counts is declared with no effect outside. Once switched on, counts leave the team daily and cannot be taken back, yet the act will not open the dialog that states it. `sendTestResults`, which sends to the same service, is declared so.

*Evidence.* `shareCounts` takes the default weight, `effectOutside: false`; `sendTestResults` takes `SENT_OUTSIDE`.

*Breaks.* `1952m5` (a step toward something leaving the team).

## V18 (gap) `packages/slice/ai-accounts/test/workers/connecting.cases.ts:212`

Parts of the contract no case shows: a sign-in that ends in a code typed at the provider or in a return (`code_shown`, `returned`), so the `null` code is never accepted in a test; a standing question on a member's sealed sign-in in the scheduler's class; `choose` in an assistant's call; `not_a_session`, which `chooseToTest` can answer to the scheduler; `finishSignIn` refused `key_refused`, `key_store_unavailable` or `seal_key_missing`; and `credential` refused `seal_key_missing`. The first three worked when probed.

*Evidence.* Search of `test/`: `code_shown` and `not_a_session` appear nowhere; `returned` only in a malformed list; the scheduler never opens a credential.

*Breaks.* `2nzkzj` (a test proves each promise of the contract); `723ygz`, `jhjpfs`.

## V19 (standard) `packages/slice/ai-accounts/test/workers/connecting.cases.ts:197`

A test's name says more than it shows. "Connecting again by a key replaces it, whatever the account's plan has come to" never changes the plan, so the exception for a lapsed plan (`planFor`, `isNew`) is untested. The behaviour itself is right.

*Evidence.* Probe: with the plan lapsed, `reconnectAccount` is accepted.

*Breaks.* `c5whws` (a test's name says what it shows).
