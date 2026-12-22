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
| obligations `arisingIn` | `allMet`, `partial` gone | `slice/action`, not written |
| obligations `OccurrenceTrigger.when`, `Match`, `Occurrences`; norms, judgments, organisations and money comments | canceled as put off | analysis, export |
| contracts `DebtService.undated` | why gains `event_canceled` | money |
| time `StageReading.over` | new field | money reads `placed` alone |
| organisations `checkResults` | gains `cut` | none |
| ai-accounts `SharedResult.tests` | `nameUnchecked`; an older list reads as `false` | ai-list |
| instance `startInstance` | takes the clock, so that a bar is dated | test supports of money and ai-accounts; the root |
| guides `GUIDE_ID` | opaque | none |

## Decisions, with their tradeoffs
1. **One key for a package's lists, the record's,** and no table of keys in each. *Tradeoff:* the record has two more items.
2. **A copy put back answers those lists empty until its scope records something,** as the record's own feed does. *Tradeoff:* a gap until then; the unit that puts copies back can close it by making the key.
3. **Feeds with no caller take the clock's position in entities and ties.** *Tradeoff:* it tells about when, to a package alone.
4. **A cut is shown by asking the read again in the reader's own sight.** *Tradeoff:* a hidden cut is not told to who can't see it.
5. **A result on an older set is not held to its stated figures,** since they were another scoring's. *Tradeoff:* one check fewer for those.
6. **The first check of a name stands,** and a name is taken off by `withdrawName`.

## Notices taken, to close with this pull request
`n2wdcwj2v`, `njgkt3rf3` (ai-list); `n5m9bqgnj` (ai-scorer); `nb9adptht` (ai-gate); `n4yymygkp`, `n6e3vspzf` (ai-accounts); `nzps1jn5c` (ai-tester, nothing to change); `nj3hpq6yr` (analysis); `nsya5hbps` (judgments); `nrdkdtmh5` (money); `n2n82qw4k` (norms); `n4v3qj30g`, `nxvx02j70` (obligations); `nve5tn7sr` (organisations); `n1rp51tvx`, `nctc6rjwx` (time); `na8ews6dy`, `n7vt2q3q1` (record); `np6z47z2n` (authority); `ndvnnsrgb`, `nwnde5vh8` (instance).
**Left open:** `nfq5styyf`, telling Bob of marks inside Civicsmith: its means is still to be designed. The others on these packages ask for none of this.

## Tests
Kept: every case; dropped: none; ported: none. Added 9: record, provenance, authority, time, organisations, ai-gate and ai-list 1 each, instance 2. Some 25 cases were extended; one in ties, one in obligations and two in provenance were changed because the contract did. The scorer's reading of an older set is untested, since no version names one; the gate's half is tested with a stand-in list. Run once when finished, the 18 packages with changed code, all passing; the whole tree type-checks (91 of 91). `substrate/contracts` changed in a type alone, so its tests were not run.

## Owed elsewhere
- `slice/content`, `inquiry`, `operations`, in their code: feeds with no caller answer no row number (`positionShown`, or the clock's).
- The composition root: `startInstance`'s clock; `teamDefaultBarReader`, `stakeReader`, `registerStakeWatcher` for `slice/projects`.
- Copies put back: the record's keys (decision 2).
- `slice/export`: a canceled event still gives its day as the date of an exported event, beside its status. The rule speaks of what an event dates, not of the event.

## Questions
Technical, on `vh3ss6`: two items can stand in a stage that holds one, and no act takes an item out, so whoever sees both can't settle it. *Recommended:* an act that removes a placement, with a reason, kept. Not built, since no entry asks for it.
