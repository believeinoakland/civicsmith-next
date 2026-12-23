# Verifying what rests on a document in the substrate, and a source's later row

A blind check of the change on `claude/s-resting-readers2` against the canon, the contracts of the packages changed and the four standards groups. The packages' own tests were not run; a probe is a case of the checker's, run once in workerd over the packages' `test/workers/support.ts` and kept out of the repository.

Severities: `defect`, behavior that breaks a contract promise or a canon entry; `gap`, something unsafe, unsaid or untested; `standard`, a departure from the coding, commenting or test standards.

## V1 (defect)

**Where:** `packages/substrate/time/src/import.ts:136-148 (standsFor), 168-170`

Once a member resolves one voter's participant to somebody the same row also lists, every later reading of the unchanged row writes one voter's vote onto the other's participant and back, for ever. `standsFor` takes the latest participant of the stated entity, which is the member's corrected one and not the row's own statement of that entity. Each import adds rows, sets off cascades and flags findings though the source changed nothing, and leaves a wrong vote standing.

**Evidence:** Probe: row [sam aye, kim no]; a member corrects sam's participant to kim. Importing the same row three times answers `corrected: [event]` each time, a new participant id each time, and leaves kim 'no' twice: the 'aye' the first voter cast is lost.

**Breaks:** importSourceRows' contract ('whom a member resolved the participant to stays'; only a row that 'now states another vote' corrects); time/CLAUDE.md ('which a row that says as before never undoes'); 3xddsj (idempotent); cfje48; vydbpq

## V2 (defect)

**Where:** `packages/substrate/time/src/import.ts:136-141, 168-183`

A row that once listed somebody twice with two votes, and is later put right to one, leaves that person standing twice with the same vote. `standsFor` looks at one participant alone (the latest), corrects it to the vote the other already holds, and does not see the other; the check for one already present is reached only where `standsFor` finds none.

**Evidence:** Probe: [sam aye, sam no], then [sam aye]: two standing participants, both sam 'aye', and a cascade; the same after another import. Nothing later repairs it, so the vote counts twice. The builder's test stops at the row that lists him twice.

**Breaks:** importSourceRows' contract (a participant corrected takes the place of the one before); cfje48; 4q45t8

## V3 (defect)

**Where:** `packages/substrate/organisations/src/line-acts.ts:154-156, 192-202`

A line that a member withdrew is written again, standing and machine-written, the next time the source's row is handed on, though the row says nothing new. Only a line not withdrawn is looked for, and a member's withdrawal is not told from a source's correction. The selection was so before this change; the change rewrote this very function to follow later rows, and takes care in substrate/time never to undo a member's act, but not here. The report's own decision 6 says that a member withdraws a seat struck from the list.

**Evidence:** Probe: importSourceLines writes LIN-a; ann withdraws it ('She never sat.'); the identical row answers `written: LIN-b`, which stands.

**Breaks:** importSourceLines' contract as it now reads does not say it; vf1wqe (the machine proposes, a member determines); the task: a correction never undoes a member's own act

## V4 (defect)

**Where:** `packages/substrate/analysis/src/resting.ts:86-90, 204-205; packages/substrate/analysis/contract.ts:1864-1887`

A table whose column resolves through a captured crosswalk rests on that crosswalk's table, which is another record from another document. Limiting the crosswalk's document is answered as resting nothing: the crosswalk goes, and the open table goes on naming it by its key, with its roster and money rows resolved through what nobody outside can read. The contract's list of what is not told, CLAUDE.md and the report's table are silent on it.

**Evidence:** Probe: a crosswalk table from document W, and a table from document T whose payee column has `resolves: { crosswalk: <W's table> }`. `analysesResting` for W answers []. `resolves` is kept in `data_table.columns`, which `declaration()` never reads.

**Breaks:** 72kdx3 (limited afterward only as long as nothing outside rests on it); RestingReader's promise in kernel/record; ygwm1a

## V5 (gap)

**Where:** `packages/substrate/organisations/src/line-acts.ts:141-162`

Two rows of one system and key in one call are each taken, and the second corrects the first as though the source had said something later. Every reading that repeats them corrects the line twice again. substrate/time refuses such a list, and says of a person listed twice that the row does not tell which is the later.

**Evidence:** Probe: two rows of key k2, one with no end and one ending 2024-01-01, answer `written` then `corrected`; the same call again answers `corrected` twice, with two more lines and two more cascades.

**Breaks:** importSourceLines' contract ('one that now states another ...' is a later row); 3xddsj; compare importSourceRows, import.ts (duplicate keys are arguments_malformed)

## V6 (gap)

**Where:** `packages/substrate/organisations/src/line-acts.ts:115-127; packages/slice/following/src/handing.ts:241-277`

`isAsHeld` compares the validity with its zone, and following fills that zone from the team's current view, not from the source. A team that states another zone has every seat's line 'corrected' at the next reading, with its citers flagged that the source said something new, though the source's row is unchanged.

**Evidence:** Read, not run: `canonicalJson(valid.held)` includes `zone`; `handSeats` takes `zone` from `state.given.view().time_zone`.

**Breaks:** importSourceLines' contract (corrected where the row now states another end, role, capacity or period); tnxf4b

## V7 (standard)

**Where:** `packages/substrate/organisations/src/lines.ts:423-430`

An English sentence is written by the package as the reason of a withdrawal, and `Line.withdrawn.reason` hands it to whoever reads the line, beside reasons that members wrote. `replacedBy` already says it as data, but is left out for a caller who may not see the new line, to whom the English sentence alone then speaks. substrate/time writes the same words as `replaced_reason` (import.ts:166), which no read answers.

**Evidence:** Probe: linesOf answers `withdrawn: { by: 'scheduler', reason: "the source's row states otherwise", replacedBy: ... }`.

**Breaks:** 19f91f (packages return codes; words are bound only at the edge); group emxdxn

## V8 (gap)

**Where:** `packages/substrate/obligations/src/transitions.ts:76-84, 124-130; packages/substrate/obligations/src/occurrences.ts:297-325`

The consumer's new way with an event it can't read is untested: that `refused` is kept over a later part's `truncated`, survives the end of the pass, and is cleared by the next pass that reads all. The merging is written in SQL with two CASEs and a conditional delete, and no case reaches it. The report says so of a stale day.

**Evidence:** No case under obligations/test asserts `{ source: 'transitions', why: 'refused' }`; events.cases.ts asserts `truncated` alone.

**Breaks:** startObligations' and SourceUnread's contract ('`refused` where one could not be read'); 8ghvb1; group sb2bzx

## V9 (gap)

**Where:** `packages/substrate/obligations/test/workers/resting.cases.ts:180-195; packages/substrate/organisations/test/workers/resting.cases.ts:154-188`

Promises of the new readers with no test: `dutiesOutside` answers `null` where it turns on a money fact whose table names no document, and judges a withdrawn obligation as a standing one; `linesOutside` answers `apart` for a member's declared tie and judges a withdrawn line as a standing one. A `null` read as `apart` would limit a document in silence.

**Evidence:** The cases assert only goes, hidden and apart, over standing records.

**Breaks:** The doc comments of dutiesOutside (obligations/contract.ts) and linesOutside (organisations/contract.ts); 72kdx3; 8ghvb1
