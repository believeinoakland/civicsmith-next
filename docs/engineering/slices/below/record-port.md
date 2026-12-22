# `kernel/record`, with `kernel/store`, `kernel/ops`, `kernel/provenance` and `found/signatures`: the rows left

Branch `claude/below4-record`, from `claude/below3`. `looks-expunge.md` and `published-changes.md` were read on `main`, which this branch does not hold yet.

## Rows

**Already met, by `claude/below3`:** the litigation hold on an expunging and its tombstone, and the hold check outside a purge (`askHold`; a caller such as `slice/looks` reads `stands` and passes over what a hold keeps). A token's instant and nonce. `purgedBundle`.

**Made here**
- **`kernel/store`:** `tombstonesFor(store, table, key, after, limit)`. The record's `bundleHistory` uses it, so it no longer reads a scope's every tombstone.
- **`kernel/record`, passages:** the passage reader answers `found/passages`' `ExtentBounds`. `PassageRead` and `NewerDocument` gain `bounds` beside `holds`: what a refused passage is outside, with the figure; or at which level a bound went unchecked, and why.
- **`kernel/record`, projectors:** one for each consumer named. `projectedVersion` reads a bundle as a given version held it, a deleted bundle's too, and says whether that version became live.
- **`kernel/record`, the feed:** `Change.writer`. The comment of `Change.version` says that it is the version the change wrote, or for a change that writes none the one then live.
- **`kernel/record`, focus:** `focus_unregistered` apart from `focus_unknown`. The comment names the seal as the second use.
- **`kernel/record`, purges:** `openToTeam` is gone, with its marks and the reliance on the order tables are cleared in. `purgedBundle` answers true or false.
- **`kernel/ops`:** a refusal carries `heldFor` and `outside` as well as `items`, through a call, a dry run, `needs`, the door and each item of a set act.
- **`kernel/provenance`:** a signed-in fetch directed by a run is receipted in the scheduler's call. A sweep's, a follow's, a request's outside the member's own call, the operator's and another member's stay refused. `captureUnstated` offers `published_capture_stated`'s judgment for `slice/case-preparation` (`publication.md`).
- **`found/signatures`:** `checkTimestampImprint(token, digest)`.

**Not made**
- Removing a published file that nothing names: waits for Bob.
- `kernel/store`'s writer that puts a copy back, and what in an export keeps an id from being issued again: listed with "a new package" in `FOR-BOB-level0-sorted.md`, not in this unit's task. Its contract is not written, and it decides what must travel. **It is still in no unit.**

## Tests
Runner's counts, all passing: record 180, store 156, provenance 95, ops 71, signatures 73 with 3 skipped.
- Old tests: kept 0, dropped 0. The old program had none of these reads. Its tests of tokens, bounds and tombstones were ported earlier.
- Added, 4 cases: store 1, ops 1, record 2. Extended: cases in signatures (`timestamps`, `purity`), provenance (`fetches`, `checks`), store (`expunge`), ops (`dispatch`, `door`) and ten of record's files.
- Changed with the promise: record's `purged` cases, `focus_unregistered`, and `bounds` and `writer` in whole answers. No assertion was weakened. Twelve substrate packages' `test/workers/support.ts` register a passage reader; each now answers bounds. Their tests were not run: `ci` runs them. Every dependent type-checks.

## Contract changes and their users
| Item | Change | Users |
|---|---|---|
| record `PassageReader` | answers `ExtentBounds`, not yes, no or `null` | `slice/content`, when written; the tests of the 12 substrate packages |
| record `PassageRead`, `NewerDocument` | gain `bounds`; `holds` stands | norms, money, ties, time, contracts, organisations, obligations, analysis: no change needed to compile |
| record `openProjector` | takes the consumer's name; `projector_taken` is for that name | composition root; `slice/network`, `slice/find` hold a `Projector` |
| record `projectedVersion`, `VersionView`, `Change.writer` | new | `slice/network` |
| record `focusOf` | may refuse `focus_unregistered` | `slice/network`; the package that keeps holds |
| record `purgedBundle` | true or false; `PurgedBundle` gone | `slice/looks` (notes only) |
| record `VersionUnknown`, `ReasonMissing` | what they say | none |
| store `tombstonesFor` | new | record |
| ops `OffendingItems`, `ItemOutcome`; `RefusedWhy`, `OutsideBound` | more detail, optional | every op's owner: no change needed to compile |
| provenance `ObservationMalformed`, `Fetch`, `SignedInAs*` | the run's fetch | `intake/fetch`, `intake/capture` |
| provenance `captureUnstated` | new | `slice/case-preparation` |
| signatures `checkTimestampImprint` | new | `slice/seal-format`, `slice/network`, `tool/case-checker` |

`kernel/record` now depends on `found/passages`, for a type alone.

## Notices taken, to close with the pull request
- record `ns8smy083`: it found a defect. A reason holding U+2028 or U+2029 passed the check and then threw as the document was written. It is now `reason_missing`. Provenance `nq27mggdx`: nothing to change, it writes no document.
- provenance `n27hdpqzf` (`dn5xhj`): the run's receipt above. ops `nntpqk6s4`: nothing it cites changed.
- store `n0fe3qqwr`, `njt3rhq0a`, `nt3r6qpta`, `n767em0vf`, and signatures `np42evc26`: met on `claude/below3`.

## Decisions (technical), each with its tradeoff
No question is open, for Bob or on the canon.
1. **The passage reader's answer is replaced, not widened.** A bare "cannot tell" would leave a gap no owner could fill. *Cost:* twelve test helpers changed.
2. **An answer of no promised shape is "undetermined, `container_kind`, `not_held`",** so a mark always has its level and reason. A reader that throws still fails the read, as before.
3. **`holds` stays beside `bounds`.** *Cost:* the same fact twice, against changing eight packages now.
4. **Two keys agree where they share a column and differ in none.** So a row's key also finds the expunging that took its whole bundle. *Cost:* one named by another column (a note's bundle, asked by the note's id) isn't found, and the contract says so.
5. **`writer` is kept on the feed's row,** not read from the version, which may be expunged. It is `null` for a flag, which a cascade raises.
6. **`projectedVersion` answers a deleted bundle,** so a late seal still tells of work in its week.
7. **Ops gives a bound's code, field, value and figure, and drops the rest** (a container's kind, a page). *Cost:* those are told by the code alone.
8. **Ops does not judge `heldFor`.** It must only be given of a document the caller may see; the record already ensures this.
9. **Provenance trusts the capturing component** that the run's member directed that login in a live session: it holds no run. `intake/fetch` asks at each fetch (`Mandate.directsLogin`).
10. **`captureUnstated` applies no sight,** and its comment says when it may be asked.

## For others
- **Money, organisations, contracts, norms, ties, time, entities, obligations, analysis:** give `outside: bounds` and `heldFor` in refusals, and the level and reason in marks. The comments that say neither is told (`contracts`, `money`, `norms`, `organisations`) then go. Entities' `PassageJudge` must carry `bounds`; analysis' `reader_cannot_tell` gives way to it.
- **`BELOW.md`:** the rows of `kernel/store` and `kernel/record` under "Left, in no unit yet" are done; it was left unedited, since other units work on it. The dimensions' half of the second row is not.

## Fixes
From the blind verification (`record-verify.md`): 5 fixed, none rejected.

| Finding | Result | Why |
|---|---|---|
| V1 | fixed, by a true form and a stated limit | The withheld form is now `{ directed: "withheld" }`, which claims nothing untrue of a request's or a run's fetch. That a fetch was signed in must be shown (`drdgpk`), so beside the scheduler's class it still tells that a run made it. The contract now says so, and that which run, and so whose project, stays withheld, which is what `5cnh6y` asks. |
| V2 | fixed | A whole number is found whether it is given as a number or a bigint, in the key or in the question. The assertion of the miss is reversed. A number and a text of its digits stay two values, and the contract says so. |
| V3 | fixed | `src/bounds.ts` in the record takes only `ExtentBounds`' own codes, levels and reasons, each with its fields. Anything else is undetermined, and fields of no shape are dropped. Its lists are typed by the grammar's unions, so a new code or level stops the build until it is added. |
| V4 | fixed | Two cases: the whole restriction of live, revised, released and deleted bundles' versions; and a project's, a capture's and a mechanical version read by id, type, project, instant, writer, capture and body. The code was right already. |
| V5 | fixed | The line in provenance's `CLAUDE.md` takes in the run's signed-in fetch. |

**Contract changes.**
- provenance: `UnderStandingIntent` (`"standing_intent"`) is now `ActWithheld` (`"withheld"`), in `FetchSeen` and in the exported receipt's row. No other package's contract, code or tests name it. `BELOW.md` and older reports still say "under standing intent".
- store: `tombstonesFor`'s comment says what counts as the same value. Used by `kernel/record`, whose keys are text.

**Limit left.** A key column's text and number (`"9"` and `9`) can remove the same row and are not found by each other. The contract states it.

**Tests.** The three packages' tests passed once after the change; provenance's dependents type-check.
