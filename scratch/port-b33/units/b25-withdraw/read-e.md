# Reader E, new eyes on the joined withdrawal (1 January 2027). Branch claude/sm-b26-withdraw-late, from f5c2ac976, head e63d3b2a59
**Two ways by which a hidden paper could still be told of were found in reading 039fc5f83, and are mended. One rare way stands (below). The other four commits are sound.**

## 039fc5f83, who may learn of what
| | Found, by reading | Outcome |
|---|---|---|
| 1 | The feed of relations. Ann withdraws X, which took back vote Z by a link that everybody sees. Cy, who reads X by a hidden paper, joins it to another event, or withdraws the link: each link of X is told anew, and `eventRelationChangesSeen` said "seen" to Ann, since she could see X once. Her determination by Z's rule, looked at since, was marked once more though nothing had happened that she could know of | Mended: of an end of which the call sees only what was withdrawn, nothing done after that is told; brought back, it is |
| 2 | Joined the other way round (X kept, a hidden event joined into it): `eventPutRight.withdrawn.was.aliases` named the hidden event, or an old act's number given since; and joined away, X lost the other ids it had | Mended: `thenOf` gives ids and acts as they were at the withdrawal |
| 3 | Both events withdrawn by Ann, then joined by Cy: `eventWithdrawn`, `was` and `joined` (with Cy's name and reason) told of the joining; and a determination of the one was listed by the other | Mended: each is told by its own attestations alone; determinations' list goes by `eventTold` |
| 4 | **Stands.** `was.within` may change if Cy, after the withdrawal, records or withdraws a `within` link from X by their own word, which everybody sees: `largerSeen` reads links as they stand now. No case, not run | Not mended: it asks for links as of the withdrawal (`r.made_at`, `r.withdrawn_at` against `thenOf`'s `at`), some 5 lines in `largerSeen`, and every pass on time's code made anew. Best taken with the builder's ids-seen |
| 5 | Ann brings X back and it goes by another's id: she can tell that it was joined meanwhile. And bringing back one of two that were joined since brings back both | Can't be closed; said in pr.md, ruling 21 |
| 6 | A comparison with a determination of the other act (`sameAct` in comparisons.ts) is accepted once two withdrawn acts are joined, where it was refused before | Left, by reading alone: it takes an act to try it, on two withdrawn acts. Port's package |

Refusals and orders: `withdrawEvent`, `bringEventBack`, `mergeEvents`, `partEvents`, `aliasAct`: nothing else found.

## The others
- 4ecb24708: sound. The key holds the answers and the turns of every norm whose overrides are asked by the day.
- 94126607e: sound. A law whose event was withdrawn is never `isAlone`, since its answer isn't "in force".
- 42bd85d1b: sound; the case says what it tests.
- 10f3b1339: sound, the same rule as `factDate` of obligations. Both call an amount undated also where the withdrawn event had no day itself: cautious, never late.
- Findings 2 and 3 of reader D: no case added. Each needs a law overridden by one whose own override begins mid-stretch, or a target's mark by several readers: neither is small.

## Old cases
Searched in the named packages, and by name in all others, for: `eventPutRight` and `EventWithdrawal` made up; causes listed; `TeamTime` and time handles made up; rows of time written by SQL; words tested ("an event", "could not be read"); reasons of duties and stages; the acts that a page offers. **None made untrue, none changed.** The one that was (ui/subjects event-twice, two fields of `eventPutRight`) its writer had mended. team.cases writes old tables by hand: right, since `withdrawn_at` is then null. What could not be reached by search: that a suite passes, which only its run tells.

## Tests, by `pnpm once`, each alone, once, on e63d3b2a59: 12 files, 12 passed
substrate/time withdrawn, withdrawn-around, withdrawn-joined (one case more: two withdrawn and then joined, and a link); ui/subjects event-withdrawn, matched-to; reevaluation event-hidden; event-withdrawn of determinations, success-records, reevaluation, project-journal, case-checks; determinations event-withdrawn-joined (again, since my mend changed it). **Needless runs: none.** These passes fall once the builder's changes in time and ui/subjects are joined.
Types of time, determinations and what they rest on: pass. Packages above these two: not run; no exported type changed. biome ci, package-keys: pass. time's contract unchanged, 99,982 bytes.
My relation-feed change has its case in withdrawn-joined; the old relation-feed.test.ts was read against it, not run.

## Lines in Port's packages
slice/determinations src/listing.ts, `isAsked`: one line, `eventNow(state, …)` became `eventTold(eyes, …)`, twice. success-records, case-checks: none.
