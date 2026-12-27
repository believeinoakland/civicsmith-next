# `kernel/record`, `kernel/store`, `kernel/ops`, `kernel/provenance`, `found/signatures`: blind verification

Judged: commits `da4ba19` and `4ccaf1f`, against the canon entries cited, the contracts, the task's rows and the four standards. The packages' own tests were not run. "Probe" is a new case run in workerd from outside the repository.

No defect was found: no path was found by which an expunging passes a hold, a projector reads a place it was not opened on, or a reader's "undetermined" is read as holding the passage.

## Gaps

**V1. A signed-in fetch a run made tells every caller that a run directed it, though the act is withheld.** gap. `packages/kernel/provenance/src/chain.ts:333`, `src/direction.ts:46`; `contract.ts:150-153`.
- In a scheduler's call, a signed-in fetch is now admitted for a run alone. So a receipt with `by: scheduler`, `signedInAs` set and `directedBy: standing_intent` can only be a run's. It is also untrue: nothing under standing intent ever signs in.
- Evidence: `test/workers/fetches.cases.ts:334-338` asserts exactly that answer, with no act reader registered. Found by reading; no probe was needed.
- Breaks: `UnderStandingIntent` ("the caller may not see which, nor of what kind"); 5cnh6y (a hidden project's run attribution is withheld); 129dhy, which the answer contradicts. Either withhold what gives it away, or have the contract say what a signed-in receipt tells and give the withheld form words that are true of it.

**V2. `tombstonesFor` misses an expunging whose key was given as a bigint when asked with the same number, and the reverse.** gap. `packages/kernel/store/src/expunge.ts:204-220`.
- `expunge` matches a value as SQLite does, so `9n` and `9` remove the same row. The tombstone is found only by the JavaScript type first used.
- Probe: an INTEGER key column holding 9. Expunged by `9n`: found by `9n`, not by `9`. Expunged by `9`: found by `9`, not by `9n`. The answer is an empty page, not a refusal.
- `test/workers/expunge.cases.ts:289-294` asserts the miss as intended ("found by the same values"), but the contract does not say it.
- Breaks: `tombstonesFor`'s promise ("give every such column the same value", "formed as `expunge` takes one"); d5kpaf (a gap with no tombstone is a violation, so a tombstone not found reads as one). The record's own keys are text, so it is not affected. Compare whole numbers by value, or state the limit in the contract.

**V3. Any `ok: false` answer with a lower-case code is read as "outside the document".** gap. `packages/kernel/record/src/held.ts:152-159`.
- Probe: a passage reader answering `{ ok: false, code: "content_unread" }` gives `holds: false`, with those bounds passed on. `{ ok: false, code: "extent_outside" }` with no field, value or figure does too. `{ within: "undetermined", level: "moon", why: "because" }` is passed on as a level and a reason.
- A reader that failed to read is thus "not held", the reading `PassageReader` forbids. The type stops it at compile time only; the function exists to judge answers at run time.
- Breaks: `PassageReader` ("An answer of no such shape is read as undetermined"; undetermined "is never read as outside"); g89895 (one fixed shape); 5fyehr (with the figure). Accept only `ExtentBounds`' own codes, levels and reasons, and `extent_outside` only with its field, value and figure.
- Tests: `test/workers/held.cases.ts:600-608` tries `{ ok: false }` alone, never a foreign code.

**V4. What keeps a projected version from the wrong reader is untested.** gap. `packages/kernel/record/test/workers/projector.cases.ts:173-240`.
- `VersionView.restrictedTo` is asserted only as `null`. No case reads a restricted bundle's version, before or after its release or deletion, though a consumer has nothing else to withhold it by. Dropping the restriction from `projectedVersion` would pass every test.
- Also never asserted on `VersionView`: `project` (no version is read from a project's place), `capture`, `at`, `body`, `id`, `type`, and a mechanical `writer`.
- Probe: the restriction is right today, on a live restricted bundle and on the same one deleted.
- Breaks: jppjc8, which `projectedVersion` cites; `VersionView`'s "whole restriction".

## Standards

**V5. Provenance's `CLAUDE.md` still states the old rule.** standard. `packages/kernel/provenance/CLAUDE.md:21`.
- It says of a fetch: "one signed in, or directed by no act, is the calling member's own". The contract and code now also take a signed-in fetch a run made, recorded in the scheduler's call. The same line was edited in this change, for `captureUnstated`.
- Breaks: rgtx4a (every change leaves the package conformant); the package's own contract (`ObservationMalformed`, `Fetch`).

## Checked, nothing found
- Holds: `askHold`, `expunge` and `expungeHistory`. The confidential ground is refused unless the answer is a plain `false`; the answer is spent with the act, is asked again if anything was written, and must be over the bundle the rows belong to.
- `tombstonesFor`: text keys holding quotes, backslashes, control characters, U+2028 and emoji; `null`, fractional and very large numbers (probe); another project's and another package's.
- `focusOf`, `purgedBundle`, `Change.writer` and `Change.version`; `openToTeam` is gone from the code and the contracts.
- `kernel/ops`: every path that refuses copies the detail field by field.
- `checkTimestampImprint`: it reads the token's own imprint alone, and answers a code for bad input.
- Workers safety: no new state between requests, no unawaited promise, no clock or randomness taken from outside.
- No old id, TODO or foreign SQL in what was added.
