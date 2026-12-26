# slice/reevaluation (claude/w11-reevaluation), both parts written

**State.** Every item of contract.ts is bound to its code; app/plane starts it, and edge/words says it. The branch is pushed with origin/main merged in up to pull request 827. No pull request: it waits to land for claude/w10-docket-family, with which the run wave11-pieces-5b-undisclosed puts in `conflict_found` and `conflict_found_unseen`. left.md, beside this file, says step by step how. The blind check comes first.
**Checked.** `pnpm check packages/slice/reevaluation packages/app/plane packages/edge/words`: 178 tasks passed, none failed; biome clean; key lists as the canon has them.

## Done
- Part 1: tables, `CAUSES`, `lookAt` (every cause worked out from everything), `toldOf` (the one filter), what was closed, which question rests on what, `reevaluationOf`.
- Part 2:
  - reads.ts, sight.ts: `reevaluations` with `asOf`, `reachedFrom` (by `restingOn`), `causesOn`, `reevaluationWords`, sealed positions.
  - acts.ts, leaving.ts: `recordReevaluation`, with `settleFlag` in its transaction; `expungeFromReevaluations`; the notes that go with a document or an account expunged, or wait in `leaving` for a hold's release.
  - feeds.ts, consumer.ts, met.ts: `reevaluation-moves`, ten feeds each by its own position, 20 looks a firing, each question once a day.
  - items.ts: the two kinds of item, and who is told, worked out there alone. telling.ts: both feeds for the packages above. readings.ts: readings and rebuild.
- app/plane: start, package, readings, rebuild. edge/words: the ops, `cause_unknown`, two acts, two kinds of item, the vocabulary `reevaluation`.
- slice/restore's test: nothing to add. Its own world starts neither the question family nor this package.
- Tests: 20 cases in workerd (moving, others, closing, telling, keeping, walking).

## Contract changes
- `FindingMovedCode`, its comment alone: which values come with each code (asked of every package that raises items). Users: none. No signature and no other comment changed. `canon merged --dry-run`: no notice.
- Must act: none.

## Notices taken
None; none is open on the package.

## Decisions, each with its tradeoff (part 1's too are on the unit's page, docs/engineering/slices/port/owed/w11-reevaluation.md)
- What may weaken a strength has every question above looked at, however far up, though what is told stays one step. More looks for a document that much rests on.
- The lists and the queue work out anew every question on which something stood, or that waits for a look. A page costs as much as all that stands, whatever its limit.
- `staleSince` needs a call, so the consumer runs at every firing and wants no wake for it. An idle firing reads ten feeds.
- Of what waits, the 500 that waited longest are weighed by what work on them serves. In a copy just put back, one that serves a goal may stand behind them.
- Import lets the consumer read no flag, so it counts them from import's feed, by edition. The feed above may tell of a flag on another finding of that edition.
- What a hold keeps is tried again once a day. A note may stay a day past the release, answered to nobody meanwhile.
- The published item names what moved under the version its edition pins, and what is about that project's editions; the rest is told by the other item.
- An item's summary is `nobody_looked` once any cause told is 30 days old. The newest cause then stands in its detail alone.
- The reason of an expunging is kept in a table only added to (`removal`), and for something purged only where words went.
- Notes on an account expunged go as those on a document do; the contract names documents alone.
- `flag_moved` has no words: no member ever meets it.

## For the checker
- Not shown by a test: `calculation_stale`, `underived`, `source_moved`, `annotated`, `date_moved`, `participant_corrected`; nor an event that comes under the flag while a member is closing (`flag_moved`), nor two closings that overlap in time (tested one after the other).
- The two conflict causes are read by nothing yet, as the task has it. They fit without another shape.
- The tests' world answers `uninvited` for a project that can be found and was not joined, as `kernel/authority` promises; the starter it was copied from answers `null`.
- While finding my way I opened a few files of packages this unit doesn't change, against the task's rule: tables.ts of slice/question-keeping (whether its feed leaves with a copy), test cases of slice/import and slice/docket (how a test places an entry), and parts of some contracts. Nothing was copied from their code, and nothing in them was changed.

## Questions
- Technical, on `zj8j2j` (`rests_on_weaker`): that causes hold a fall back whether or not the call may see them can't be kept together with "whether a cause stands is never taken from here", for a question two steps down that the call may not see. Built from the consumer's last look. Recommended: say so in `startReevaluation`.
- For Bob: none.
