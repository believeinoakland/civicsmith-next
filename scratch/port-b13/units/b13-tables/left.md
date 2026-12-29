# Unit 3 (item 1221), stopped at the token limit, 29 December 2026
Branch claude/sm-b13-tables, pushed. NOTHING HAS BEEN TESTED. `tsc -b` in packages/substrate/datasets names one thing alone: `standsOn` of substrate/obligations, missing. app/plane, people, analysis and edge/words were not type-checked. No blind reader has seen the contract or the code.

## Waits for
`standsOn(obligations, ctx, { obligation, days: {earliest, latest}, occurrence: Occurrence | null }) -> { on: Id[] }`, coming on claude/sm-b13-condition. Merge that, then see that:
- of an event outside the condition (occurrence null) `on` has the amounts that put it outside. My code expects that (src/occurrence-acts.ts, `lies`), and the signature I asked for didn't say so. Tell its writer, or those numbers rest on too little.
- `on` may name a calculation (CALC). `restSeen` (src/stated.ts) asks the record, which holds no calculation, so a table with a state by measured evidence is seen by NOBODY, its maker included, and composeOccurrences then answers `occurrences_unread` after three tries. It needs a slot that says whether a call sees a calculation, filled in app/plane after startAnalysis. Analysis' src/stated.ts has the same `restSeen`, for calculations over such a table.
- an id of a norm is asked of the record (`state.sees`), unproved.

## Done (code, unproved)
contract applied and bound; people `localitiesFor`; handles in state.ts and app/plane; step 4 of data_table (`frozen`); acts-table.ts, class-of.ts (class and relationship), uses.ts, occurrence-acts.ts, frozen-stands.ts; ops, model use.

## What I changed in the contract on paper, and why
1. What was asked for is part of a table's key (class table by its stand-in). Else two duties whose acts read alike are one table, and `frozen`, `actsOfTable` and `frozenStands` answer for whichever was frozen first.
2. A class table declared in a project alone gives a class only to a table frozen in that same project (`class_project`). Else its cells, heading and key would show outside the project. Tradeoff: the member freezes there.
3. A frozen table always rests on its class table's documents, and on a crosswalk's, though no class was found: `Table.frozen` tells its key.
4. An act counted beside the rows rests on its event, kind and day, and an undated use on one of its powers. An office asked for has to be one the reader sees (`isReadSeen`).
5. `ClassRefused` tells why as `field`, five new codes of RefusedPart: class_frozen, class_project, class_column, class_names, class_people. A "no" to ofPeople over a person is refused, not taken as yes.
6. Several localities that held that day are all told, joined: a town, a postal code and a neighborhood are facts of one kind, so "doesn't agree" can't be told from "both". Tradeoff: groups by locality are finer than by town.
7. `unlinked` leaves out an act that was only done to the office. "Linked to a power the member saw" is asked of that office's powers.
Entries read: ka8qc0, af60xm, gswtca, g8fs3a, 2pb6vf, 4x1he7; 1109, 1114, 1180, 1185, 1207 ask nothing more of it. Two contract places still to check against the code: `TableUnknown` (names each of 1-4?) and FrozenOf's `unlinked`.

## Left
- edge/words (codes, five class_*, CellWhy, columns, covered, reason_said, decision_said, not_looked_for), read.ts, unmet-types.ts
- test/workers/support.ts: officeActs, entities, organisations, people to startDatasets (office-acts has to be started there, with work, readAs); new arguments `powers`, `classBy` for freezeUses in sets, resting and fence cases, analysis resting.cases.ts, slice/question-reading strength.cases.ts:509
- the 14 cases of unit-3.md, none written. First: 8 to 11 (sight, kept, expunged, the wait)
- datasets CLAUDE.md (new files, sight, `places`, `frozen`), comments "frozen table of uses" in the other files, like-cases-units-3-4.md with 1-7 above, the owed page, pr.md, ids.txt
- the composition root's standsOutside needs no more than it has: cells rest on documents, events, norms and obligations, never on a line's or a fact's id (unproved)
- notices as in unit-3.md: n33c4cax9 closed in part only; nr12shgm7 and nwz9d3t5s after their cases
- pnpm check datasets, people, edge/words, app/plane; canon package-keys --check --since origin/main; canon merged --dry-run

## For the reader of sight (first commit of its own, and class-of.ts)
officeSaid in acts-table.ts (own before reported; two that differ rest on both); coveredBy in uses.ts (any one power in force); the retry in composeOccurrences; a table seen by everybody where a value rests on testimony alone (`#hold` drops it, as before).
