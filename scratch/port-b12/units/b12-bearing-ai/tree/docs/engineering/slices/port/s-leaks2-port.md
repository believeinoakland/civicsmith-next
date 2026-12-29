# The second round against leaks, the answers of item 360, and three smaller things

Branch `claude/s-leaks2`, 22 December 2026, with `main` at pull request 241 merged in. No behavior came from the old code, which had none of these rules.

## 1. The two rows of the handoff
| Row | Was on main? | Now |
|---|---|---|
| `kernel/provenance` `receiptsAt`, `awaitingDetermination` answer no row number | no | a position is the receipt's number passed through a key only the record holds, and stands still while only what the caller may not see is added |
| Feeds that take no caller answer no row number | `slice/looks` did | provenance's `undeterminedRaised` and the record's `cascadesSetOff`: opaque, the same way. `substrate/ties` `derivationsMade` and `entities` `resolutionsChangedAfter`: the clock's, as looks does it. `slice/network` `openingsAfter`: left, since all it counts is public |
| `GUD` ids opaque | no | done; earlier ids still read |
| `money`, `analysis`, `obligations` and an event put off | yes, but for one place | an occurrence's trigger still showed the old day: it now shows none, and stands among those `undated` |
| `na71jfhft`, `nk226thwf` | yes | closed before |
| A canceled event dates nothing | no | one rule, `substrate/time`'s new `dateGiven`, asked by norms, judgments, organisations, money, obligations and analysis |
| Only the system asks whether all duties are met | no | `arisingIn` answers the duties alone; `everyDutyMet` is refused to any sight but every project |
| `placeInStage` and an item the caller can't see | no | both stand; whoever sees both reads `StageReading.over` |
| Older AI results join only where the version says so | the scorer refused every older one | `found/ai-gate` says which in `SETS_SCORED` (its own alone now); the scorer reads it |
| Half a surrogate pair in an annotation or its answer | no | refused as `annotation_empty`, `response_missing` |
| An interest check cut at 500 facts | no | `checkResults` answers `cut`: of whom, and only to who may see that there are more |
| `na8ews6dy`, an edition deleted for cause | the store: yes | the record's `expungeHistory` admits the same two grounds in the published scope |

## 2. Item 360's answers
- **On main already.** Capture's, the restriction afterward, the store's and the checker's were looked at in the code; the rest is taken from the units' reports, not read again: (1) (a) to (c), and the store's half of (d); (2), all; (3), all; (4) (a), (b), (d), (e), and (c) but for `GUD`; (5), all; (6), all. (6) (d)'s rule on the timestamp stands in `slice/case-document` (`hour.ts`); that it covers every case the checker reports was not compared.
- **Built here:** the rest of (1) (d), (4) (c) for `GUD`, and (7) (a) to (d).

## 3. What `slice/projects` needs first
- `kernel/authority`: `stakeReader` (the stake and since when, with no caller) and `registerStakeWatcher`, told after each change commits. A telling that fails is not repeated, so the watcher also compares `since`.
- `kernel/instance`: `teamDefaultBar`, `setTeamDefaultBar` (an administrator's, with a reason), `teamDefaultBarReader`. Applied to nothing by itself.

## 4. A team's name on its test (`npzxaq`)
`dist/ai-list` publishes a result at once, without the name. `checkName`, Bob's credential alone, records that the name was checked with that team, by whom and when. It is for that name on that result: another name waits for its own check. `claimedNames` lists those waiting. The list says `nameUnchecked`, which a copy needs to word it. Names recorded before are unshown until checked. `dist/ai-scorer` needed no change for it: it hands the name to the list and shows none.

## Contract changes, with their users
| Item | Change | Users |
|---|---|---|
| record `positionShown`, `positionRead`; time `dateGiven`; obligations `everyDutyMet`; organisations `CheckCut`; authority and instance items of 3; ai-gate `SETS_SCORED`, `redrawSet`; ai-list `claimedNames`, `checkName` | new | as in 1 to 4 |
| record `CascadePosition`, `EditionsStand`, `AnnotationEmpty`, `ResponseMissing`; provenance's three reads; entities' and ties' positions | meaning | contracts of `slice/projects` and `content` name the cascades; no code reads one |
| ties `derivationsMade` | positions no longer begin again after a purge | none |
| obligations `arisingIn` | `allMet`, `partial` gone | `slice/plans`, not written |
| obligations `OccurrenceTrigger.when`, `Match`, `Occurrences`; norms, judgments, organisations and money comments | canceled as put off | analysis, export |
| contracts `DebtService.undated` | why gains `event_canceled` | money |
| time `StageReading.over` | new field | money reads `placed` alone |
| organisations `checkResults` | gains `cut` | none |
| ai-accounts `SharedResult.tests` | `nameUnchecked`; an older list reads as `false` | ai-list |
| instance `startInstance` | takes the clock, so that a bar is dated | test supports of money and ai-accounts; the root |
| guides `GUIDE_ID` | opaque | none |

## Decisions, with their tradeoffs
1. **One key for a package's lists, the record's,** and no table of keys in each. *Tradeoff:* the record has two more items.
2. **A copy put back answers those lists empty until its scope records something,** as the record's own feed does. *Tradeoff:* a gap until then. *Since `s-restore-owners`, the key travels in an export,* so this holds only of a copy made from one without it.
3. **Feeds with no caller take the clock's position in entities and ties.** *Tradeoff:* it tells about when, to a package alone.
4. **A cut is shown by asking the read again in the reader's own sight.** *Tradeoff:* a hidden cut is not told to who can't see it.
5. **A result on an older set is not held to its stated figures,** since they were another scoring's. *Tradeoff:* one check fewer for those.
6. **The first check of a name stands,** and a name is taken off by `withdrawName`.

## Notices taken, to close with this pull request
`n2wdcwj2v`, `njgkt3rf3` (ai-list); `n5m9bqgnj` (ai-scorer); `nb9adptht` (ai-gate); `n4yymygkp`, `n6e3vspzf` (ai-accounts); `nzps1jn5c` (ai-tester, nothing to change); `nj3hpq6yr` (analysis); `nsya5hbps` (judgments); `nrdkdtmh5` (money); `n2n82qw4k` (norms); `n4v3qj30g`, `nxvx02j70` (obligations); `nve5tn7sr` (organisations); `n1rp51tvx`, `nctc6rjwx` (time); `na8ews6dy`, `n7vt2q3q1` (record); `np6z47z2n` (authority); `ndvnnsrgb`, `nwnde5vh8` (instance).
**Left open:** `nfq5styyf`, telling Bob of marks inside Civicsmith: its means is still to be designed. The others on these packages ask for none of this.

## Tests
Kept: every case; dropped: none; ported: none. Added 9: record, provenance, authority, time, organisations, ai-gate and ai-list 1 each, instance 2. Some 25 cases were extended; one in ties, one in obligations and two in provenance were changed because the contract did. The scorer's reading of an older set, and the gate's, are tested with stand-ins, since no version names an older one. Run once when finished, the 18 packages with changed code, all passing; the whole tree type-checks (91 of 91). `substrate/contracts` changed in a type alone, so its tests were not run.

## Owed elsewhere
- `slice/content`, `inquiry`, `operations`, in their code: feeds with no caller answer no row number (`positionShown`, or the clock's).
- The composition root: `startInstance`'s clock; `teamDefaultBarReader`, `stakeReader`, `registerStakeWatcher` for `slice/projects`.
- Copies put back: the record's keys (decision 2).
- `slice/export`: a canceled event still gives its day as the date of an exported event, beside its status. The rule speaks of what an event dates, not of the event.

## Questions
Technical, on `vh3ss6`: two items can stand in a stage that holds one, and no act takes an item out, so whoever sees both can't settle it. *Recommended:* an act that removes a placement, with a reason, kept. Not built, since no entry asks for it.

## Fixes
Of the blind verifier's nine findings (`s-leaks2-verify.md`), nine are fixed and none rejected. Run once when finished: the tests of time, obligations, organisations, ties, entities and ai-scorer, all passing. The other packages changed in comments alone, so they were type-checked, with the whole tree, and not tested.
- **V1, fixed.** Real: the undated read asked only for events that hold no when. Time's `{ undated: true }` now answers every event that gives no date, and obligations reads those apart, whatever window is asked. That alone would have made one meeting canceled years ago keep `everyDutyMet` from ever saying yes, so an event canceled, for which nothing is owed, is no longer counted there; one put off still is.
- **V2, fixed.** Real. A cut is now kept with the person whose unit of the pass made it, and is told only where that unit, walked again in the reader's own sight, makes the read and finds it cut. A sector read from a document the reader may not see leads nowhere either.
- **V3, fixed.** Real, in both places. Lateness and stage order go by `dateGiven`. A meeting put off is also no longer left out of the cases for the old day it holds: it is a case that can't be told.
- **V4, fixed.** Real, in ties and entities. Each keeps the last position given in a row that no purge clears.
- **V5, fixed in the contract.** `receiptsAt`, `awaitingDetermination` and `undeterminedRaised` say what they answer in a copy put back, and that a reader begins again from the start. The key is not made at the read, since a read writes nothing. No test was added: what is stated is what the code did, read there and not run over a restored copy.
- **V6, fixed.** Real. What a pass finds is held apart until it ends, as the counts are.
- **V7, fixed.** `scored` takes a stand-in for the gate's word on older sets, and a case proves that such a result is scored anew, and is refused where its stated version or its set is not the one it names.
- **V8, fixed.** Seven readers, and the comma.
- **V9, fixed.** The word, and every comment line of this branch over 120 characters; the citations' titles stay whole.

| Contract item changed by the fixes | Change | Contracts that use it |
|---|---|---|
| time `EventWindow` (`undated`), so `eventsConcerning` | those put off or canceled too | obligations, the only code that asks it; no contract names it |
| obligations `everyDutyMet` | an event canceled is not counted | none (`slice/plans` is not written) |
| organisations `CheckCut` | told only where the reader sees what led there | none |
| provenance's three reads | states a copy put back | none changed in type |

Tradeoffs:
- A cut the reader sees is confirmed by walking the check for each person who led to it until one does, so a page of results costs more where many people lead to one entity by ways the reader can't see.
- A run reads the first 500 facts alone, so facts a reader can't see can still keep a check from reaching someone; the reader is then told of neither a result nor a cut.
- An obligation on an event now also shows, in `undated`, the events of its kind canceled long before it was adopted; past 500 the read says it was cut, and `everyDutyMet` is then not said.

## Landing
22 December 2026. `main` merged in, at pull request 251. The one conflict was the comment of obligations' `arisingIn`: the duties are answered alone, as here, and its reader is `slice/plans`, as `main` says; `everyDutyMet` is now said to be read by it too. The whole tree type-checks (97 of 97). Only the tests of `slice/ai-accounts` were run, whose code both sides had changed: all pass. In obligations `main` had changed comments alone.
- **Nothing under "Owed elsewhere" was made here.** `slice/content`, `inquiry` and `operations` hold contracts and no code yet, and so does the composition root's part for `slice/projects`. The key of a copy put back belongs to the unit that puts copies back. The day an exported canceled event shows is not settled by any entry.
- **For Bob:** nothing, so there is no `FOR-BOB` file. The question on `vh3ss6` is technical.

## Technical decisions, for harvest map §6

Recorded as item 385, with (b) and (d) corrected.

> **The second round against leaks, and a team's name on its test** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/s-leaks2-port.md`, which holds the contract changes). They build items 360, 367 (f) and 368. (a) *A list's position is its number passed through a key only the record holds,* so that no gap tells of a hidden row; one key serves every package's lists. *Tradeoff:* the record has two more items. (b) *A copy put back from an export that lacks that key answers those lists empty until their scope records something, and a reader begins again from the start.* Exports carry the key now (item 386 (a)). *Tradeoff:* a gap until then, for older exports alone. (c) *Feeds that ask for no caller take the clock's position in entities and ties.* *Tradeoff:* it tells about when something was made, to a package alone. (d) *By one rule in `substrate/time` that every package asks, a canceled event dates nothing, and what one put off dates is undetermined until its new day is held* (items 360 (4) (e) and (7) (a), `0sqc31`). *Tradeoff:* what a canceled event dated reads as undated until a member says otherwise. (e) *Whether every duty is met counts no canceled event, and still counts one put off.* *Tradeoff:* a duty on a meeting put off keeps the answer from being yes until its new day is held. (f) *An interest check cut at 500 facts says so, and only to whoever can see what led there.* *Tradeoff:* others are not told that a check they can't see in full was cut. (g) *A result made on an older set of test items is scored again without being held to its stated figures.* *Tradeoff:* one check fewer for those. (h) *A team's name is checked for that name on that result, and the first check stands;* names recorded before are not shown until checked. *Tradeoff:* a team that tests often is checked each time. (i) *Whoever keeps a watch on a team's stake also compares since when it stood,* since a telling that fails is not repeated. *Tradeoff:* one more comparison for each reader.
