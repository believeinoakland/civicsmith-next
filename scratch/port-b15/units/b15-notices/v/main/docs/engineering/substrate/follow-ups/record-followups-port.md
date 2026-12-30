# `kernel/record`: FOLLOW-UPS.md items 1 to 4 (REDESIGN, a change to the ported package)

Bob's approved plan (harvest map §6 items 272, 276, 278). Branch `claude/kernel-record`, commit `e2eec27` and this report.

## What was done
- **Row kinds (items 1, 3, 4 share one seam).** `registerRowKind(hold, kind, resolver)`: an id kind the package declares to the store, whose facts it holds as rows (an event, a money fact, a calculation), with a `RowResolver` `(id, sight | null) => boolean` that reads the owner's tables through its own handle. Refused `kind_not_declared` or `row_kind_taken` (registered twice, or a bundle type's kind); closes at the first call served. Such an id resolves as an edge's target (so a `Basis.cites` held as an edge resolves, `aj9ta0`, `thagh6`) at the gate, in `judge` and in the audit, under the caller's sight.
- **Item 1, the cascade.** `CascadeEvent.cause` gains `date_moved` and `participant_corrected`. The source may be a row its owner answers held and seen. `cascade` answers `Cascaded { flagged, unreached, projectsRead }`: dependents in another team-wide scope are named as `deleteBundle`'s `unreached` are; `projectsRead` is the hold's project when opened on one, else none.
- **Item 2, passages.** `registerPassageReader(record, reader)`: a slot `slice/content` fills at startup; until filled `readPassage` refuses `passages_unreadable`. `readPassage(hold, ctx, passage, cited)` applies the sight to the document's bundle (where the hold is, then each team-wide scope; restriction included), then asks the reader whether the version cited (or the live one) holds the extent, and, when the live version is later, whether it does (`newer`). Answers `true | false | null` (cannot tell, never read as false); refuses `passage_unknown` for a document not held, not seen, deleted, or a version not of its live line (a kept branch).
- **Item 4.** `heldAndVisible(hold, ctx, id)`: a bundle (type, project) or a row (owner), else `id_unknown`.

## Tests
- Kept from the old code (`bio-plane/test/m/reevaluation/heard.test.mjs`, 11 tests, all 11 pass on the old code: `node --test test/m/reevaluation/heard.test.mjs`): 6 kept as behaviour seen through the contract (a moved event flags direct dependents only; a re-resolved participant is a cause naming the event; a change nothing rests on writes nothing; a recorded re-evaluation closes the flag until the next change; an event the viewer may not see is refused as a target; flagging rewrites nothing). 5 dropped: the telling's instant and an untimed telling (the old listener process), two on calculations' input changes (no such cause in the canon; a calculation's sight is now its owner's resolver), and the listener's registration.
- Added: 10 workerd cases in `test/workers/held.cases.ts` covering every new item and every new refusal code (`kind_not_declared`, `row_kind_taken`, `passage_reader_registered`, `passages_unreadable`, `passage_unknown`, `id_unknown`, `bundle_unknown` from a row source), and registration closing after serving.
- Changed: 2 existing assertions on `cascade`'s answer now compare the whole `Cascaded` (stronger). Record: 112 pass. `pnpm turbo run typecheck test --filter=@civicsmith/kernel-record...` and `--filter=...@civicsmith/kernel-record` (44 tasks) pass; `biome check packages/kernel/record` clean.

## Contract changes (raise to users)
| Item | Change | Users |
|---|---|---|
| `CascadeEvent.cause`, `DateMoved`, `ParticipantCorrected` | added causes | substrate/time |
| `cascade` answer, `Cascaded` | **changed**: was `readonly Id<string>[]`; no code calls it yet | substrate/time (its `CascadeReach` text) |
| `registerRowKind`, `RowResolver`, `RowKindTaken` | added | substrate/time (events), money (facts), analysis (calculations); any owner of a row-held citable fact |
| `Edge` doc, `createRecord` doc | a target may be a row; new registrations listed | kernel/provenance (imports `Edge`, type unchanged), kernel/dimension (`Basis.cites` text) |
| `heldAndVisible`, `HeldBundle`, `HeldRow`, `IdUnknown` | added | substrate/analysis (`freezeSet`) |
| `PassageRef`, `DocumentVersion`, `PassageReader`, `PassageReaderRegistered`, `registerPassageReader`, `PassageRead`, `PassageUnknown`, `PassagesUnreadable`, `readPassage` | added | every substrate contract with `passage_unknown`: analysis, contracts, judgments, money, norms (`PassageStanding.newerCaptureHolds`), obligations, organisations, ties, time; slice/content fills the slot |
No promise weakened. The cascade's old "whether it reaches another scope is not promised" is now stated: not flagged, named.

## Notices taken
- `neggb1tjp` (kernel/ops `CallContext` gains `source`): the record never builds a context (tests admit through `admitCaller`), so no code change; checks pass. Close it with this change's pull request.

## Decisions (technical)
1. One row-kind seam for items 1, 3 and 4, against three readers: one registration per owner; cost, a synchronous resolver call per row edge at each gate run.
2. The resolver takes `Sight | null` (`null` the record's own read, the audit's), so the gate and the audit give one answer (`ta5ckm`).
3. `cascade`'s answer changed in place rather than a second cascade item: no user calls it, and two items would split one act. Not additive; flagged above.
4. A row source the caller may not see, or of no registered kind, refuses `bundle_unknown`, keeping the refusal union; a new code would tell nothing more.
5. `projectsRead` is a list of the projects read, not a boolean: it says which, and is only ever the hold's own.
6. Passage mechanism as recommended: a slot on the record; the reader judges bytes only, the record applies sight and chooses versions; "newer" is the live version when later than the version cited; whether a version holds the extent is answered, not refused, so each caller decides `passage_not_in_text` itself.
7. Stated limit: a document (or `heldAndVisible`'s bundle) in a project scope is reached only through a hold opened on that project.

## Questions (none raised; recommendation followed meanwhile)
1. `aef3q8` (technical): its closed list names four events; `fn7snk` (newer) and `vydbpq` need a moved date and a corrected participant. Recommend folding `aef3q8` to name both; the contract follows `fn7snk`.
2. `0vn2hx`, norms' `PassageStanding.newerCaptureHolds` (technical): `null` means "none newer", but the reader can also answer "cannot tell". Recommend norms tell the two apart (`xcb82e`: undetermined is never false or absent).
3. time's `CascadeReach.unreached.fact: EventId | ParticipantId` (technical): `ParticipantId` is no id kind, so it cannot be a row source. Recommend time cascades a corrected participant with its event's id as source, cause `participant_corrected`, as the old code raised it on the event.
4. Old row targets also included obligations' `occurrence:` keys, which are not id-grammar ids (technical): if a bundle must cite an occurrence, obligations declares an id kind for it and registers it.

## Fixes (from the blind verifier, `record-followups-verify.md`)
- **V1 fixed.** `newer` is now the newest later capture: a live version written by a revision or an accretion that changed the files of the live version before it; a state change, re-evaluation or migration captures nothing (`0vn2hx`). New case: a state change after the cited version answers `newer: null`; a capture followed by a state change answers the capture.
- **V2 fixed.** `DocumentVersion` gains `text(path)` (the version's inline text, read from the record; `null` for a large file, which the reader reads under its content address, or a path not held), and a `PassageReader` may answer by a promise, so `readPassage` is asynchronous. The reader still gets no context: the record applies the sight first, as recommended (decision 6). Tested: the reader is shown the version's text and may answer later.
- **V3 rejected (limit kept), test added.** The record cannot enumerate projects (no list of projects reaches the kernel), and a commit cannot span scopes; FOLLOW-UPS item 1 asks only that the cascade say whether it reaches project dependents, which `projectsRead` does, as `deleteBundle` states the same limit. A project's dependents are reached by cascading through a hold opened on that project (tested). New assertion: a team-wide cascade with a project-scope dependent answers `{ flagged: [], unreached: [], projectsRead: [] }` and flags nothing there. Raised to the coordinator (below).
- **V4 fixed.** `RowResolver` takes `Sight`, never `null`; its doc says the sight is the caller's at the gate, in judging, the cascade and `heldAndVisible`, and the auditor's in the audit, as bundle targets are resolved there; the `ta5ckm` citation that did not hold is removed. New assertion: the resolver is given the scheduler's sight during its audit, a row out of the writer ann's sight included.
- **V5 fixed (doc).** `registerRowKind` no longer claims `Basis.cites` is held as an edge; it says a citation a row-held fact keeps in its owner's tables never reaches the gate and is checked by its owner through `heldAndVisible`.
- **V6 rejected (no change by this package).** The in-place change of `cascade`'s answer is flagged for the coordinator's decision and a notice to `substrate/time`; no code outside `kernel/record` calls `cascade`.
- **V7 fixed.** Cases added for: a restricted dependent in another scope the caller may not see is left out of `unreached`; `readPassage` through a hold opened on a project; `newer` after a state change; the audit's resolver sight; `TypeError` for a non-function row resolver and passage reader.
- **V8 fixed.** `registerPassageReader`'s and `cascade`'s docs no longer name refusal codes.
- **V9 fixed.** The test header names no process document; `createRecord`'s doc and `OwnContext`'s doc rewrapped to 120 columns.

### Contract changes in this pass
| Item | Change | Reason | Users (grep `packages/*/*/contract.ts`) |
|---|---|---|---|
| `RowResolver` | `sight: Sight` (was `Sight \| null`); doc | V4: `null` was never passed | none yet (added in this change) |
| `DocumentVersion` | adds `text(path)` | V2 | none yet |
| `PassageReader` | may return `Promise<boolean \| null>` | V2: large files' bytes sit behind an asynchronous store | none yet |
| `readPassage` | answers a `Promise<Outcome<…>>` | V2 | none yet (substrate contracts name only `passage_unknown`) |
| `PassageRead.newer` | meaning: newest later capture, not the live version | V1 | substrate/norms (`PassageStanding.newerCaptureHolds`, by text) |
| `registerRowKind`, `registerPassageReader`, `cascade`, `createRecord`, `Edge` docs | wording | V5, V8, V9 | — |

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-record...` (10 tasks) and `--filter=...@civicsmith/kernel-record` (44 tasks) pass; record 114 tests pass; `biome check packages/kernel/record` clean. A mutation (state changes counted as captures) fails the new case.

### For the coordinator
1. V6: keep `cascade`'s answer changed in place (`Cascaded`), and raise a notice to `substrate/time` for its `CascadeReach`.
2. V3: project-scope dependents of a team-wide row (time's events) are reached only by cascading through a hold on each project; who drives that per project (time, given the projects by `slice/projects`, or the record given a project lister) is open.
