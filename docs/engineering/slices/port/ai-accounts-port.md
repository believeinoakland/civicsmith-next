# `slice/ai-accounts`: the port

22 December 2026, branch `claude/s-ai-accounts`. Every item of the contract is bound. The package type-checks, its tests pass, and Biome is clean. `CLAUDE.md` maps the code. No real gateway, provider, tester or list service was reached: those are fakes in the tests, since `fleet/agent`, `fleet/ai-tester` and `dist/ai-list` fill them.

## Tests
The old modules hold 241 tests in 31 files. I triaged them by title and read none in full, so the split below is by behavior and not a count.
- **Kept, by behavior:** the order of owners with each absent; a use switched off never moved past; keep-away before any account, and unreadable meaning refused; a locked check; a limit's own account, use, member, day and month; a day at the zone's edge; a cost nobody stated never zero; estimates from five of the latest twenty; one ask a day, silence meaning no; notices before first use; a secret in no table.
- **Dropped:** refusal numbers, served sentences, op field tables, migrations of old tables, the four old account shapes, sealing (`kernel/credentials`' own), efforts by model, "exclusive" limits, keep-away by kind of use.
- **Now in the suite: 111.** 100 in workerd over the real store, ops, authority, credentials, instance and scheduler: `connecting` 18, `choosing` 23, `limits` 14, `catalog` 8, `calls` 13, `owners` 8, `waiting` 9, `own-ai` 7. 11 in Node: the list's reader 8, what is declared 3. Every refusal code the contract declares is met by a case. `not_a_session` is not: ops refuses every other class first.

## Contract changes
No other package's contract or code uses this one today.

| Item | Change | Reason | Tell |
|---|---|---|---|
| `AiAccountsStart` | gains `projects` (authority's `ProjectReader`) and `custody` (`CustodyReader`) | `ownersAi.decide`, whom exploring is put before, "one of the paying account's owners must have been told", and "whose project was purged" need an owner's members in calls that are no member's. Both readers exist | the composition root |
| `AI_ACCOUNTS_READINGS` | added | three tables travel to administrators, and `slice/export` needs a reading of each | the composition root |
| `AccountsForWork.choose` (promise) | the member's place is judged before a project's keep-away | the other order would tell someone who cannot see a project that it exists (`m8v6tg`) | `slice/assistant` |
| `AccountsForWork` (promise) | in the assistant's class, takes the context an op's handler was given | the team's zone is an op, and an unjudged context's gate may refuse it. Reading UTC instead would move every limit's day unseen, so it throws | `slice/assistant` |
| `LimitStanding.unstated` (promise) | also for a limit in tokens | a provider that states no tokens would leave such a limit never binding | screens |
| `MoneyNotMeasurable` (promise) | an account's limits in money are in one currency | `Room` holds one sum | screens |

## Notices taken
`ndsxf7e33` (`c93069`, material limited to named projects): no change needed. The reader already answers which projects keep away; whoever holds such a document judges by them (`kernel/authority`, intake). Its citation titles are current.

## Decisions, with tradeoffs
1. **A hold lasts 30 minutes.** *Cost:* a step that dies keeps its room that long; one that runs longer must choose again.
2. **Steps are estimated from holds**, by part, AI and plan, from five of the latest twenty.
3. **An AI's own tests add up by part**: a later test of one part keeps what an earlier one found of the others, while its address, model, adapter and host stand.
4. **A member who left keeps the account, refused**, so on return they connect it again. Its key place is emptied at the next upkeep, within a day, and presents nothing from the moment they left.
5. **A project's purge**: its settings and changes go at once; its accounts at the next upkeep. Calls stay as each member's own use; the holds of its accounts go, so a call reported after that is refused `hold_absent`.
6. **An AI the team takes away and allows again returns to a project's list**, which is read through the team's.
7. **A team's own AI needs a host name**: an address of digits is refused, as is any name kept for private use. The form is judged, not where the name leads; the worker that calls it must judge that.
8. **A recipient no listed or own AI has** is `arguments_malformed`, so nobody records having been told of nobody.
9. **The list is read from its text at each call that needs it.** *Cost:* milliseconds for a long list; I did not measure one.
10. **A term is told 30 days before it takes effect.** An announced end of an AI is told as soon as the list says it.
11. **Limits counted for each member say nothing of work that is no member's** (team runs, exploring). An owner limits those by a limit for everyone.
12. **Counts of the team's own AIs are never sent**; a day is sent again until received, for at most 31 days back.
13. **Another owner's account on a project's list shows no limits**, to the project's owners too.

## What waits on Bob, and where to change it
- **Lending a member's own API account:** `openFor` in `account.ts` and `openAccount` in `acts.ts`.
- **A member going on with their own account when the project's is at its limit:** `along` and `decide` in `choose.ts`; today it refuses.
- **The built-in AI's first limit:** `giveBuiltIn` in `catalog.ts`; today none is set.
- **How a Claude subscription is connected:** `placed` and `finishSignIn` in `connect.ts`; option B is one more `ConnectWay`.

## For others
- **The composition root** gives `projectReader`, `custodyReader`, `joinedReader` and `hiddenReader`; an adapter's `SignIns.renew` is asked by one caller at a time and five minutes early.
- **`KeyPlace`** is an opaque random name, so it fits one gateway with a named key each, as `provider-facts.md` recommends; nothing here assumes a gateway to an account.
- **To prove on a real account:** a token traded and then lost to a stop between the provider's answer and its sealing ends that sign-in; the member signs in again.

## Questions
One, technical; the recommendation is followed.
- `59mdhw`: should a limit counted for each member also hold exploring and the team's own runs, as if they were one member's? *Recommend* no: a limit for everyone says it plainly. The limit's screen should say so.

## Fixes
From the blind verification (`ai-accounts-verify.md`), 22 December 2026. 19 findings: 19 fixed, 0 rejected. Each was checked in the code and the canon first, and each has a test that shows it, but V16, which removes a field.

| Finding | Fix |
|---|---|
| V1 | A call found charged to the gateway's credits by either report stops the account; a later `account` does not undo it. |
| V2 | Only the built-in plan's own account counts as given. One an administrator connected and turned on stands in its place; one removed, or never turned on, does not. |
| V3 | A refused credential marks an account that presents nothing too. |
| V4 | A limit in money is measurable only where every price of the AIs an account serves is in its currency. The owner narrows the AIs to set one. |
| V5 | `payer_not_agreed` names who paid for the act's step before, or the first account where there was none. |
| V6 | A plan that gains a warning is told to the owners of each account that was ever on. `since` is when the first list with that version was taken, kept with the list. |
| V7 | An estimate's tokens come only from steps that stated them whole, and are `null` where none did; `UseTotals` says how many calls stated none. The expected low of 0 in `limits.cases.ts` is now 3000. |
| V8 | `movedFrom.why` is why that account was passed, `down` only where it is down. |
| V9 | Saving a team's own AI again has it offered again; a late report on a model since corrected is not taken. |
| V10 | The upkeep finds a project by every row that names it, and looks once a day while one does. A question of a purged project is deleted, since without its project administrators would be shown it. |
| V11 | The alarm is set when a place is recorded, before a key is put in it, so a refusal and a stop are both covered. |
| V12 | A step held with no limit in money keeps its typical cost as its room. Where nothing tells one, it counts for all that a later limit leaves. |
| V13 | Typical cost falls back to the list's where this copy's own steps stated none. |
| V14 | `finishSignIn` refuses a new account on a plan that ended; connecting an account again goes on. |
| V15 | A step's hold follows what `credential` last gave it, so its trouble is taken of that. |
| V16 | `UseAsked.present` is dropped: work waits by the same codes whether or not the member is there, and the caller knows which it is. |
| V17 | `shareCounts` is declared with its effect outside. |
| V18 | Cases for each part named. `not_a_session` is met by `chooseToTest`, so the line under Tests above no longer holds. |
| V19 | The test now has the plan lapse first. |

**Tradeoffs.** V12: an account with no prices and no typical cost, one of whose calls never states its cost, is at its limit in money until that cost is reported or the period ends; `choose` already holds such work so. V11: each key connected sets one wake ten minutes later that may find nothing to do. V10: `choose` sets the alarm for a step in a project.

### Contract changes
No package's contract or code uses this one yet (`grep` of `packages/*/*/contract.ts`).

| Item | Change | Finding | Tell |
|---|---|---|---|
| `UseTotals` | gains `callsWithoutTokens` | V7 | `fleet/ai-tester` (`TestFound.spent`), screens |
| `Estimate.tokens` | may be `null` | V7 | `slice/assistant`, screens |
| `UseAsked` | loses `present` | V16 | `slice/assistant` |
| `finishSignIn` | may refuse `plan_not_offered` | V14 | screens |
| `startAiAccounts`, `MoneyNotMeasurable`, `setLimits`, `AiAttention`, `saveOwnAi`, `AccountsForWork.trouble`, `ChooseDetail` (words) | say what V2, V4, V12, V6, V9 and V5 now do | those | screens |
