# claude/w14-litigation-holds: after writer 1 of 2 (part 1, holds, whole)

Branch: from origin/claude/w14-action-keeping (255a7e1c5), with origin/main (848) and origin/claude/w10-docket-family (212c6f365, finished, for `pressureOf`) merged in. In that merge: one line each in slice/reevaluation, project-stances, determinations (`deletedBy` is gone from `EditionStanding`), and tools/world-stances starts the docket as it is now. NOT mended, since their own landers will: the test worlds of slice/reevaluation and slice/project-stances still call `startDocket` with its old start.

## Built (packages/slice/litigation-holds)
Read CLAUDE.md "How it is built" first: which place answers each fact. src/: tables (storage for ALL parts), states (`THREAT` table and `threatAfter`, `Did`), state (act rows by `deed()`, positions), held (rows read: holds, pressure), reach (the one judge), sight (who sees, `pressureFor`, `Eyes`, `holdShown`), threats (`threatReads(state, ctx, id)`), texts, acts, clearing, reads, held-asked, consumer (`WORKS`: a list of pieces of work; add yours), awaited (stand-ins), start, declare.
Bound: PACKAGE, PRESSURE_ID, HOLD_ID, startLitigationHolds, placeHold, beforeReleasing, releaseLitigationHold, sayNoHoldNeeded, litigationHolds, recordHoldNotice, litigationHoldOf, holdsOver, holdCheck, registerBundleAction, publicationHeld, publishingHeld.
Tests, all passing: test/reach (3 cases), test/holds (5), test/shapes. Run one: `node --test test/reach.test.ts` in the package (some 30 s). The package was never run whole by `pnpm check`: yours to do.

## Left for part 2
- Declared still: LITIGATION_HOLDS_READINGS, litigationHoldsRebuild, recordPressure, markRecordedPressure, askFromPressure, pressures, pressureSeen, registerRemovedUnderHold, expungeFromHolds, holdsExpungedUnderHold, LITIGATION_HOLDS_ITEMS.
- start.ts: provide your ops; register the producer of items (none is registered yet; the world gives `own.items([])`, `custody` and `activeMember` by a stand-in of nobody: give the real ones).
- Tables ready: `pressure` (thing = PRSR id), `deed` with did `recorded`/`marked` (kind), `asked` (question), slots `note` and `account` in `wrote`/`words`; `under_hold` (act, thing); `filing_marked` (from the docket's feed); `removed` and `reached` (placers; name reaches by `reaching(state, at)(over)`, `over` null for the whole store); `kept` for positions. Nothing is merged, so change them freely, step 1.
- Recording pressure writes one deed `recorded` with kind and slot `note`, and `account` where no document holds it: `Eyes.heldAs(act, document)` and `recordedBy` count on that.
- An expunging: askHold over the `thing`; a hold's words are those of all its deeds (placed, released, notices' accounts). `beforeReleasing`, `holdShown` read `null` words already.
- The rebuild: `filing_marked` from the docket's feed start, feeds' positions at their ends; and fill `clearing` for released holds on a project or case (a release cut off at the copy is lost otherwise; `clear` is harmless twice).
- `registerBundleAction` refuses `source_taken` once anything was read (`State.hasBegun`); do the same for `registerRemovedUnderHold`.
- Walk every transition of `THREAT` in one test through `pressureSeen` (test/holds shows the refusals only); a hold prompted by pressure recorded here (reach of PRSR ids, project and whole team, its document) has no case yet, nor has reach at a past instant.
- Then the joins: app/plane, edge/words (tasks b and c), `pnpm check` of the three. `ACT` names: place_hold, before_releasing, release_litigation_hold, say_no_hold_needed, litigation_holds, record_hold_notice. Facts told: field (why, account, on), size, bound.
- Bring in the now of origin/claude/w14-action-keeping, w14-action, w13-case-preparation; then empty src/awaited.ts and take PreparingStandIn out of test/workers/world.ts.
- New dependencies: intake/capture, kernel/work, slice/publication (id kinds, draft mark).

## Contract changes
- comment of `registerBundleAction` alone: names slice/counsel-packets' `actionOfPacket` (owed by six pages). No user has to act.

## Notices
- Met by part 1, to be closed at the landing: nzpr2d8jd, ndrs78cyg, nmqkbtvdv, nneeqyyyj. Part 2: nrc1mh7ag, n0kawkytq, the share of n90awym4h (tables say their class already).
- Raised: nqry8tjqm (intake/capture), nh3fz228s (slice/register-list), nmk948zbq (substrate/contracts): no focus reader, so `focusOf` can't tell and every hold covers each. That of capture weighs most: until it is mended no document can be purged or expunged as confidential while any hold stands. It should be mended before this lands; the test world stands in for the reader, and then drops that.

## Decided: docs/engineering/slices/port/owed/w14-litigation-holds.md, "Decided", with tradeoffs.
## Questions for Bob: none.
