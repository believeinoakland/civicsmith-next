# The substrate: the rows left before the slices

Branch `claude/below4-substrate`, one commit an item. It replaces the report of the wave before, whose content is in git and in `integration-below3.md`.

## Done, by row of `BELOW.md`
- **Search.** One judge, pure, in `found/query` (`Holding`, `searchPage`, `searchCount`); `kernel/dimension` gives it the asking (`searchOver`, `recordedWithin`). Seven copies and norms' own are gone. The packages' own search cases pass unchanged.
- **Why a citation is refused.** Every dimension that cites passes on `outside` (the figure) and `heldFor`, and marks an unchecked passage with its level and why (`UncheckedBound`). Analysis' `reader_cannot_tell` is gone.
- **Setting a proposal aside.** An op in each of the seven packages, in work's shape. Who, when and why are kept; the proposal leaves the open read and is not taken up.
- **Obligations.** Past 500 events, by time's window; undated events are read apart and stated. A focus asks `positionReader`.
- **Ties.** A document released again reaches the pairs left out for it within the hour.
- **Time.** The larger event follows the attestation stating it. Nothing is overdue for a meeting put off. A dated fact keeps all it was drawn for, a row included (a member's request to interpret a part), and is told only to who sees some of it.
- **Stale marks.** `markReferencesStale`, `markDatedFactsStale`, `markFileMembershipsStale`: what a new reading no longer gives still resolves, shows when it was marked, and is unmarked when given again.
- **Contracts.** A subcontract's join is as one not made to a call that may not see the document stating it, in the walk, the counts and the two acts.
- **Analysis.** `patternResults`' position is a result's own key. `calculationForCase` gives a case each input's rows or figure as computed over, the threshold among them, the settings, and a workbook's bindings and latest recompute. A join through an identifier space now runs; no recognizer was given to the evaluator, so it was always undetermined.
- **Already met.** The weaker party letter of each input is `gradeFactsOf`'s `parties`. Ties' feed of derivations is `derivationsMade`.

## Tests
Runner's counts, at the end, all passing: `found/query` 28, `kernel/dimension` 60, analysis 107, contracts 77, entities 66, judgments 56, law 54, money 124, norms 171, obligations 101, organisations 115, policies 57, standards 42, ties 90, time 154. Every dependent type-checks; Biome is clean. With four packages at once, a policies case that writes thousands of rows ran past workerd's storage limit; one package at a time, it passes. One old assertion of analysis failed in that run, since a refusal now also says why the document is held; it was made to expect that, and its file run again alone.
- **Old tests.** Kept 1, reshaped: `calculations` R9 (each input's bytes are held so a case names them). Dropped: none for these rows. The old program had no set-aside, stale mark or postponed meeting to test. `case-checker` R20's tests are `slice/case-checker`'s to triage.
- **Added, 29 named cases,** the search home's 11 among them; bounds, refusals and setting aside are also asserted in cases that stood. Three cases were renamed because what they proved changed: the cut at 500 events, the canceled meeting, the join with no citation.

## Contract changes and their users
| Item | Change | Users outside the package |
|---|---|---|
| `found/query`, `kernel/dimension` search items | new | eight substrate packages |
| entities `PassageJudge`, `DocumentUse`, `Unchecked` | bounds, `heldFor`, level and why | the packages that cite |
| obligations, norms, contracts, analysis: the held marks | the same shape, with level and why | none in a slice yet |
| time `EventWindow` | gains `{ undated: true }` | obligations |
| time `StageUndetermined` | gains `anchor_postponed` | whoever words the codes |
| obligations `ObligationsStart.position`, `FocusRefused` | new; a hidden project was `arguments_malformed` | the composition root |
| time `recordDatedFacts.requestedBy` | also takes a row the record holds | intake |
| entities `Stale`, the three marking ops, the seven set-aside ops | new | intake; the assistant's screens |
| contracts `joinSubcontract` | a join the caller may not see is not `subcontract_held` | none |
| analysis `calculationForCase`, `EvaluationSettings` | new | `slice/case-preparation` (no code yet) |

## Notices taken
None was open on these packages.

## Decisions (technical), each with its tradeoff
1. **A full page's position is the last record looked at,** in the source's own order. *Cost:* none seen; the records answered are the same.
2. **Marking stale withdraws nothing and lowers no grade,** and what is not held is passed over. *Cost:* a tie derived from a stale name still stands; it shows the mark on the name, not on the tie.
3. **A document no longer in use may still have its content marked stale:** marking cites nothing new.
4. **A subcontract may be joined twice,** by members who each see only their own document. One who sees both walks one hop, and withdrawing takes both.
5. **A pattern result's position is refused once a run replaces that result.** *Cost:* a reader begins again.
6. **An evaluation's settings are kept with the calculation as it is made,** since profiles change. *Cost:* a column. Days off are given for whole years, from the first date in the inputs to the last; a year the profiles do not settle is named.
7. **An identifier space's version is the digest of what the active profiles say of it,** since a profile has no version. *Cost:* a change of label changes it too.
8. **Two identifiers are one in a join where form, kind of enactment and normal form agree.** A bare number never meets a named kind. *Cost:* fewer rows met, never a wrong one between kinds that are named.
9. **A calculation whose input changed is refused to a case** (`calculation_stale`): its rows could not give its results.
10. **That a request row is of the document is the caller's word:** the record can say only that a row is held and seen.
11. **Lateness counts only dates drawn for something open to the team.** *Cost:* a publication date drawn only for a member's part request is not counted.
12. **A placement set aside is refused if proposed again,** as a rejected one is.

## Questions
Technical, each followed as recommended:
- `0sqc31` names only a canceled meeting. Recommend it say that what is timed from a postponed one is undetermined.
- `jh23xx` (carried over): recommend it say that a meeting with no minutes held is undetermined.
- `kernel/work` says that what is proposed again is a new proposal; ties refuses a placement set aside (decision 12). Recommend the entry name the exception, else a machine asks the same of a member daily.
- `ygwm1a`: recommend it say that two enactment numbers meet only where the kind named is the same (decision 8).

None for Bob.

## For others
- The composition root gives obligations `position`, and binds the new ops' words.
- `slice/case-preparation` writes the canonical bytes of an input and the result key over them (sorted page, items 2 and 3); analysis gives the data, never those bytes.

## Fixes

Of the blind verifier's eleven findings (`substrate-verify.md`), ten fixed and one (V9) fixed in three packages of four and rejected in the fourth.

- **V1, fixed.** Time answers an event whose start is open or unknown before the dated ones, so a cut never lies between it and the later windows; the consumer reaches it.
- **V2, fixed.** Under a bound that cuts, a derivation lets go only the waiting documents it considered; where nothing was cut it lets go of any no longer resolving.
- **V3, fixed.** `dueDate` goes by the event's status as the call sees it: nothing is owed for one canceled, and one put off is undetermined (`anchor_postponed`). Obligations judges the trigger's status on every basis: canceled reads `discharged` (`tkkqcg`'s list is closed, and it is the state in which nothing is owed), put off reads undetermined (`trigger_postponed`) unless the date is stated by itself. A recorded change also rests on the attestation stating the status, so a cancellation only a hidden document states is not told.
- **V4, fixed.** A revision is judged as over an obligation with no focus where one is withheld, then the withheld one is kept.
- **V5, fixed.** Each `Arising` states what was unread, and `allMet` is not said where an occurrence may be left out. Evidence unread leaves none out, so it is stated and changes nothing else.
- **V6, fixed.** An event kept that lies in no larger one takes the absorbed one's, with its attestation, unless it would lie within itself. One held within a larger event keeps its own.
- **V7, fixed.** An index on the attestations' dated fact.
- **V8, fixed.** The contract states the limit, and a case shows it: a position is a join's own id, as `m3nb22` wants, so a walk begins again once that join is withdrawn.
- **V9, fixed in ties, time and analysis; rejected in entities.** A case in each names two documents and is told neither's reason. Every op of entities cites one document alone (`resolve` and `testify` take only passages of the document named), so no call there can name two, and a case would prove the package's inside, not its contract (`2nzkzj`).
- **V10, fixed.** The list is back.
- **V11, fixed.** Obligations, analysis and norms use `recordedWithin`. The first two keep their look's bound, on records gone through, and say so.

Contract changes and the packages whose contracts use the changed item:

| Item | Change and reason | Users |
|---|---|---|
| civil-time `ReasonCode` | gains `anchor_postponed` (V3) | time and obligations, through `DueAnswer` |
| time `dueDate`, `proposeDeadline` | answer `DueDate`: `DueAnswer`, or `NothingOwed` for an event canceled (V3) | obligations |
| time `Event.statusBy` | the attestation the status is read from, so a state derived from it follows its sight (V3) | none names it; obligations reads it |
| time `eventsConcerning`, `mergeEvents`; contracts `PositionMalformed` | the promise only (V1, V6, V8) | none changes |
| obligations `DueRead`, `UndeterminedReason` | nothing owed; `trigger_postponed` (V3) | none |
| obligations `Arising.unread` | what could not be read (V5) | none yet; `slice/action` will |

Tests: 11 cases added and three widened; time, obligations, ties, contracts, norms and civil-time passed whole. In analysis one new case first named an act that stops at the first document; it now freezes a set, and its file passed run again alone. Every dependent of time and civil-time type-checks.

A change to `overdue` recorded before a meeting was canceled stays in the feed of "Noticed", as one recorded before a duty was met does: what was recorded is never rewritten (`ar2gpe`), and the next change follows it.
