# No position, id or count tells of a hidden row; a norm dated by an event put off: report

22 December 2026, branch `claude/s-sub-leaks`. Code changed in `substrate/norms`, `money`, `obligations`, `organisations`, `ties` and `time`. `entities` and `contracts` changed in doc comments only. No new dependency.

## 1. Row numbers and counters (`m3nb22`, `8vc2p7`, `dcw5xt`)
Seen to fail by test on the code before the fix, with two exceptions. `overdueRaised` now answers an outcome, so its new test can't run there; an existing test asserted that leak ("read past"). The one test of time's ids and placements stopped at its first assertion, the attestation's.

| where | what told | now |
|---|---|---|
| money `detectorResults` | position was the row number | the result's own key, a digest of what it says |
| obligations `overdueNoticed`, `transitionsOf` | position was the write order | what the last change says of itself: obligation, occurrence, state, and the instant it was derived as of |
| organisations `tieMatches` | position was the row number | the match's own key |
| organisations `TieNoticed.denominator` | counted a project's money facts the member may not see | counted at the read, as the caller sees them |
| organisations `CheckNoticed.counted` | counted people by posts the reader may not see | counts the people the reader may see so counted |
| time `overdueRaised` | position was the row number, moved past hidden rows | an id drawn at random; what is left out moves nothing |
| time attestation, relation and recurrence ids; ties connection ids | `att-7`, `rel-7`, `rec-7`, `tie-7` | opaque (`ATT`, `EVR`, `RCR`, `CNX`); the earlier forms still read, since each is looked up as text |
| time placement in the walk | `pl-7`, a row number | named by the item, entity, progression and stage |
| time `instancesFor` | listed an instance in which only hidden items are placed | left out |

A position naming a row the caller may not see is refused as one never made. Read and found sound: `analysis`, `contracts`, `entities`, `judgments`, `law`, `norms`, `policies`, `standards`, `traverse`.

**Not fixed, for the coordinator:**
- `kernel/provenance` `receiptsAt` and `awaitingDetermination`: both take a caller's context and answer the row number as `next` (`src/receipts.ts`). `kernel/record`'s `hidePosition` is a pattern to follow.
- `time` `placeInStage` refuses `stage_full` where a hidden item holds the stage. It tells that one exists; the other choice is two items in a one-item stage.
- Feeds that take no caller and apply no sight answer row numbers: `ties` `derivationsMade`, `entities` `resolutionsChangedAfter`, `kernel/provenance` `undeterminedRaised`, `kernel/record` `cascadesSetOff` (refused to a narrower sight), `slice/looks` `answeredAfter`, `slice/network` `openingsAfter` (public), and in contracts only, `slice/content`, `inquiry` and `operations`. Sound while no reader passes a position on.

## 2. Notice `n50npqtb2` (`0sqc31`)
Norms reads an event's day in one place, `NormsState.whenOf`, which answers none while the event is put off. The in-force read, a relation's effective date, an override's end, an adoption's start and the search all go through it, and the answer is undetermined (`eventUndated`, `date_undetermined`). An event put off is also refused as an adopting act. The three tests fail on the old code. The notice can be closed.

**Same reading in other packages.** Changed at the landing: `judgments/src/standing.ts` (a treatment's start, a stay's end) and `organisations/src/validity.ts` (a post's bounds, and the order an interest check reads from events). Not changed: `money/src/checks.ts` and `handle.ts`, `analysis/src/sets.ts`, `obligations/src/powers.ts` and `occurrences.ts` (`factDate`, a match's event). In those a day is shown or sorted by, and what to show in its place is each package's to say.

## 3. Ids still counted
*Rule:* an id must be opaque where any caller may be refused the thing it names. Where only parts of it are withheld, the counter tells nothing.

| id | hidden from anyone? | decision |
|---|---|---|
| `ENT`, `REL` | no; only a relation's citation is withheld | stays counted |
| `CTR` | no; only what a hidden passage states. The id is never offered | stays counted |
| `MSR` | no; `7gkfw3`: a record of the team. Focus and hidden facts are withheld | stays counted |
| `THEME` | no; only memberships in hidden documents | stays counted |
| `CHK` | no | stays counted, as its contract said |
| `GUD` | yes, from the assistant's class | needs an opaque id; `slice/guides`, not changed here |

*Tradeoff:* a counted id is short and readable, but if one of these kinds is ever limited to a project, its id must change first. Each contract but `slice/guides`' now says why its kind is counted. For `GUD`, the contract accepts today that the assistant may gather that other guides exist; `dcw5xt` allows no such exception.

## Contract changes
No package's code uses any of these.
- **time `OverduePosition`, `overdueRaised`:** text, not a number; answers an outcome, refusing `position_malformed`, since a purge or a lost sight leaves a position naming nothing.
- **obligations `OverduePosition`:** text, not a number.
- **Doc comments only:** money `SetUnknown` ("or may not see it" removed, as no set is hidden) and `detectorResults`; obligations `transitionsOf`; organisations `TieNoticed`, `CheckNoticed`, `tieMatches`; norms `InForceReason`, `AdoptionHeld`, `AdoptingActRefused`; the id kinds of part 3.

**Migrations,** each tested against the earlier shape: `time` `overdue_raised` step 3 adds the id and the governing attestation, both filled by the scan's next run. `organisations` `tie_noticed` step 2 drops the held denominator; `check_count` step 2 is remade by person, so counts read `null` until the next pass, within the hour.

## Decisions (technical)
1. **A result's own content or key as its position, where it has one.** *For:* no table changes. *Tradeoff:* a result no longer raised can't be gone on from; the reader starts again.
2. **A random id for what the scan raised.** Its content would let a caller test a guess at a day only a hidden document states. *Tradeoff:* one more column, and rows raised before have no id until the scan's next run, due at once, gives them one (V9).
3. **`overdueRaised` accepts a position whose item no longer stands,** while its event is seen and the attestation that gave its day is, so a meeting put off doesn't send the reader back to the start.
4. **Denominators are counted at each read.** *Tradeoff:* a page reads each person counted by its checks, or each money fact of its projects.

## Tests
None ported from the old code. Added 12: norms 3, money 1, organisations 3, ties 1, time 4. Extended: two in obligations, one in time. Changed because the contract changed: `time/scan` ("read past" is now "nothing says that it was passed over"), `time/proposals` (`EVR-`). Fixtures: `norms`, `money` and `organisations` support files.
Results: norms 180, money 125, obligations 115, organisations 118, ties 99, time 182, all passing; the dependents of time, ties and organisations type-check (65 of 65). In the first run, with load at 20 on four cores, money's node-bound case hit the platform's storage timeout. It passed alone in 19 s. New ids add writes to that fixture, so it now yields every 20 awards, not every 100; money then passed whole.

## Questions (technical)
1. **`0sqc31`: a norm dated by an event that was *canceled*** still reads that day. The entry speaks of minutes owed, not of norms. Recommended: read it as no date, one word in `NormsState.whenOf`. Not done, since the notice covers only events put off.
2. **`8vc2p7`: obligations `arisingIn` answers `partial: true`** where an obligation the caller may not see arises in a matter, which tells that one exists. Without it, `slice/action` could take a matter as all met. Recommended: let only the system's own sight ask whether all are met. Not changed.

## Fixes
From the blind check (`sub-leaks-verify.md`). Eleven findings: eleven fixed, none rejected. The tests for V1 to V5 and V9 fail on the code before these fixes; those for V6 to V8 pass on it, as the check expected.

- **V1, fixed:** the position now ends in `as_of`, the table's own key, so it names one row.
- **V2, fixed:** a position is accepted where the item stands as the call sees it, or where the call may see its event and the attestation that gave the day it was counted from, now held with the row (`governing`). An item since corrected, canceled or put off still reads on.
- **V3, fixed:** the position is compared as the pair it names, in storage, as the rows are ordered.
- **V4, fixed:** an adoption by an event is read through `whenOf` too. From its stated start it is undetermined while that event has no date; before that day nothing changes.
- **V5, fixed:** a withdrawn tie's matches are left out at once, and a position naming one is refused, as after the next pass.
- **V6, fixed:** tests added: `tie-7` is read, paged from and withdrawn; `rel-7` and `rec-7` are read and withdrawn.
- **V7, fixed:** test added: an override that ends at a meeting put off.
- **V8, fixed:** test added: 650 rows, those shown lying on each side of a batch's edge and past a whole hidden batch, read 1, 2, 3 and 10 at a time.
- **V9, fixed:** the migration draws nothing. The scan gives the ids through the store's ledger, and is due at once while any row has none. Until then those rows are not answered, so none is skipped.
- **V10, fixed:** the three citations sit above their tests. The package's earlier cases of the same are left as they were.
- **V11, fixed:** the five comments are wrapped, and the others this branch had left long.

**Contract changes,** doc comments only, no type changed: norms `binds` and `AdoptionHeld` (V4; read by `standards` and `obligations`), time `overdueRaised` (V2), organisations `tieMatches` (V5), and the wrapping of V11.

**Tradeoffs:** in V2, a reader who saw an item only through a second attestation of the same day starts again if that day is later corrected. In V4, a caller who may see the adopting event but not its date is answered undetermined, as an adoption they recorded would be refused.

**Tests:** the changed packages' tests were run once and passed, but for one obligations case (1,000 events held in one object), which hit the platform's storage timeout with load near 30 on four cores. Its fixture now yields every 20 events, as money's does; that file then passed alone with load at 22, and nothing else was rerun.

## Landing
Main merged in with no conflict; no package was changed by both sides. The whole tree type-checks (86 of 86).

**Changed here:** `judgments` and `organisations` read an event put off as stating no day (`0sqc31`, notices `n15ahxjhc` and `n2eb9m914`). One test added to each. Contract changes are doc comments only: judgments `TreatmentRead`, organisations `Line`. Only the three case files that cover the change were run: judgments `standing` (14), organisations `lines` (14) and `checks` (9), all passing. The interest check's reading of an event put off has no test of its own. The new tests were not run on the code before the change.

**Left listed, since each changes another package's contract or tables:** `kernel/provenance` `receiptsAt` and `awaitingDetermination` (a key held in a new table, and positions its tests pin); the opaque `GUD` id in `slice/guides`; the feeds of part 1; the readings of part 2 not changed; both questions.

No question here is only Bob's, so there is no `FOR-BOB-sub-leaks.md`.

## Decisions, as text for a harvest map §6 item

> **What tells of a hidden row, and events put off** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/below/sub-leaks-port.md`). (a) *A position in a list a caller reads is what the row says of itself or its own key, never its number* (`m3nb22`, `8vc2p7`). *Tradeoff:* where a result is no longer raised, the reader starts again. (b) *What the overdue scan raised is named by an id drawn at random,* since one made from its content would let a caller test a guess at a hidden day. *Tradeoff:* one more column, and rows raised before get an id at the scan's next run. (c) *An id is opaque where any caller may be refused the thing it names; where only parts of it are withheld, it stays counted* (`dcw5xt`). Attestations, relations, recurrences and connections became opaque, and their earlier ids still read; `ENT`, `REL`, `CTR`, `MSR`, `THEME` and `CHK` stay counted. *Tradeoff:* if one of those is ever limited to a project, its id must change first. (d) *A count of what was compared is made at each read, as the caller sees it.* *Tradeoff:* each page reads more. (e) *An event put off states no day for a norm, an adoption, a court's treatment, a stay's end or a post's bounds* (`0sqc31`): the answer is undetermined until its new day is held. *Tradeoff:* an adoption with a stated start is undetermined too, from that start, while its vote is put off.
