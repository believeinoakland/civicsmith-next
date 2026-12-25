# Port report: `substrate/ties` (level 1)

Mode RESHAPE from the old `bio-plane/src/connections` (the old `connection-grammar` went to `kernel/dimension`). Branch `claude/sub-l1-ties`.

## What was done

- `src/tables.ts`: nine tables in the meaning scope: `connection` (every held kind, withdrawals beside), `choice`, `rule` (append-only versions), `shared`, `file_judgment`, `theme` (append-only), `placement` (bundle column `document`), `derivation`, `feed`.
- `src/connections.ts`, `asserting.ts`: the `Connection` view (a member's standing mention choice answers on its end), members' assertions at D, withdrawal, `connectionsOf`, `asserted`; source links read from the record's `links_to` edges, never stored. `src/derive.ts`: `deriveThrough`, the consumer `connection-derive` over entities' feed (100 entities a firing), re-derivation, `chooseMention`. `src/rules.ts`: the three rules as data. `src/evidenced.ts`: shared identifiers (`judgePair`), step sources, file memberships. `src/themes.ts`: themes, placements, proposals and acceptance. `src/neighbours.ts`: the dimension read and re-derivation. `src/overlaps.ts`: overlaps through `walk`. `src/start.ts`: registrations (nine kinds, `links_to`, `THEME` as a row kind, the `theme_leg` check, the consumer) and the 21 ops.
- Not brought: portion grades and axes (Q5 of the notes), mention listings and occurrences, derivation providers and listeners, the `refs` projection, backlinks and dangling (now `kernel/record`'s), pending memberships keyed by address (the reading slice resolves addresses), old words and op tables.

## Tests

Old tests shown passing on the old code: all of `test/m/connections`, 155 of 155 (`node --import ./test/platform-sqlite.mjs --test`); every kept test is among them.

- **Kept (43 of 155), folded into the cases:** asserted R31/R53/R54, R49/R55-57, R54 bound; derive R1 x4 (pairs, no entity, strongest per document, in place), R2 (k=33), R34/R38, R18 sweep; converts-derivation R17/R18 part 1, R2 cut told on read; edges R24, R32; owner R62, R63 x3, R64, R65 x2; read R4 x2, R9, R14, R16, R33; stepsources R68 x3, R69 x3; themes R39-R48 (10).
- **Assertions changed on purpose (not weakened):** a hunch is ungraded, not C (`zkyqpz`, item 195); the hub bound is 1,000 relationships of a kind, not 32 documents (l01 A9); any member withdraws a step source (no code names the attacher); codes replace reasons.
- **Dropped (112):** portion grades and positions (converts-position, converts-reads, read R7-R13, R52), mentions R70, the provider R5/R51, listeners R3, the dirty set R17, row cap R2, purge R36, `weakerGrade` R50 (dimension's), edges R19-R23/R25-R29 (record's), op tables and wiring (declared-ops, converts-links, factory), figures, read contracts, fixtures, words (dec149, r73, R37).
- **Added: 42 cases in workerd** through `tools/workers-test` over a real store, ops, record, scheduler, work, entities and traverse: every op and handle item and every refusal code in the contract, the consumer's idempotent firing, a checker's re-derivation, sight on every read and act, the theme-leg refusal, slots closing, start refusals, a hub of 1,001. Six mutations of the code each fail a test. `tools/workers-test` not extended.

## Contract changes (users: none; no package's contract or code imports ties)

1. `TiesStart.origin: OriginReader` (new type). `judgeSharedIdentifier` must read each end's system (item 275); no dependency gives it. The composition root builds it from `kernel/provenance`'s receipts, a member's declaration and `systemOf`.
2. `attachStepSource` takes `entity`, one of the relation's ends: `substrate/entities` offers no read of a relation by id, only `relationsOf(entity)`. Better fix: entities adds `relationOf(entities, ctx, id)` (a notice for entities); then `entity` is dropped.
3. `ProposalUnknown` added to `acceptThemeProposal`: an acceptance naming a request with no held proposal had no code.
4. `THEME_PLACEMENT_WORK` and `ThemeAsk` exported; `startTies`' doc no longer says it registers a work kind: only the composition root binds a work hold, and it needs the kind to do so.
5. `startTies`' refusal detail `code` renamed `kernelCode`: a detail key `code` overwrites the refusal's own code. The same defect is in the start items of `analysis`, `contracts`, `money`, `norms`, `obligations`, `organisations` and `time`, to fix at their ports.
6. Docs: `linksTo` states the limit below; `attachStepSource` says a second attach answers the source held.

## Notices

`n1ygwtvjq` (`found/id-spaces.PairJudgment`, doc only): taken; `SharedJudged.judgment` carries the judgment as `judgePair` gives it (`src/evidenced.ts`). To close with `notices-done` on the pull request.

## Decisions (technical)

- **Grades.** A step source is C (a member's reading of a captured passage: not D, which lacks a document, `rqwfmm`; not A/B, no identifier). File membership C, `inferred`. Shared identifier B. Source link A. Placement D on its placer's word; hunch ungraded. *Tradeoff:* C for step sources may undersell a passage that states the relation verbatim.
- **Ids.** Held connections `tie-<n>`; derived ones `derivedRelationshipId` with method `pair/v<version> through <entity>` and as-of the UTC day, so a firing the same day rewrites the same ids; links `links_to:<from>><to>`; placements `<theme>:<target digest>`. `theme_leg` refuses every unsevered edge to a theme or a placement id, whatever its kind (the leg edge kinds are not registered yet).
- **Sight.** Every end and every cited document must be seen (`heldAndVisible` or an entity; never a theme, see Fixes V2). A derivation by a member never removes a pair it cannot see.
- **Idempotence.** The same member's same assertion, the same step source, the same shared pair and a re-recorded membership answer what is held. A per-document purge leaves connection rows, which no read answers once the document is gone.
- **Ops.** Member acts admit interface and operator and refuse the operator `not_a_member`; texts: names 200, prose 4,000 (the old basis bound); reads at most 2,000 (themes, `asserted`), 5,000 (`connectionsOf`).
- **Overlaps.** One-hop walks from each person; `setSize` is the others holding that kind to the node, or a hub's measured size less the two people's hops (Fixes V6).

## Questions (none for Bob)

1. Technical, `xaka4d`/`bkqshe`: `kernel/record`'s `readBundle`/`dependentsOf` reach only the hold's scope, so links on documents held in the corpus scope are not read (tests keep documents in the meaning scope). Recommend those reads look in team-wide scopes as `heldAndVisible` does (a kernel notice); meanwhile the limit is stated on `linksTo`.
2. Technical, `3xddsj`: entities holds no scheduler hold, so nothing arms ties' consumer after a resolve; it runs at the next firing, start or watchdog. Recommend the composition root arm it after entities' writes, or entities gain an arming seam.
3. Technical, `tehk02`: the grade of an attached step source (C above); recommend C.

## Fixes

From the blind verification (`ties-verify.md`). 10 fixed, 3 rejected as code fixes (V8 and V13 partly, each with a canon question; V10 in part).

- **V1 fixed.** `judgeSharedIdentifier` refuses `value_not_captured` (new code) unless the inline text of each end's live version holds the value as written (4c74gj, dsw1m7); the B connection cites each end's whole document (9rb81p). Case: values absent from the captures, and an entity as an end.
- **V2 fixed.** `sees` never answers true for a theme id, so no member's connection, read or derivation takes a theme as an end (qqtdmh, 2swc10). Case: a document-to-theme assertion is `end_unknown` both ways, and nothing is walked.
- **V3 fixed.** Whether connections through an entity are cut is judged at the read under the reader's own sight against the last derivation's bound, and an unpaired kept pair counts as cut (3hshqg, 2t9rhc, ckmj2n). Case: Ann and Bo derive in turn at two bounds, each reading the flag.
- **V4 fixed.** `withdrawConnection` and `withdrawStepSource` refuse `not_the_author` (new code) unless the caller asserted or attached it, or administers, as `withdrawFromTheme` does (w669qr, xx89t3). Canon question qnjmv1bd7 confirms the rule. Cases: Bo refused on Ann's connection and source; Ada withdraws.
- **V5 fixed.** A hub's `setSize` is the hub kind's set (the largest, when several are over the bound), not the sum. Case: a node over the bound for one kind, asked with two.
- **V6 fixed.** An overlap's `setSize` at a hub leaves out the two people's own hops. Case: overlaps at a 1,001-holder hub answer 999.
- **V7 fixed.** `Connection.judgment` (new field) carries the latest member's judgment of an inferred membership, read on every answer; a re-recorded membership keeps it. Case: confirmed then rejected by another member, read back each time.
- **V8 rejected as a code fix.** C is kept: a member's reading that a captured passage states a relation is correspondence under 4c74gj. The contract now states C. Canon question qjsrjtye1 asks whether it should be judged per source.
- **V9 fixed.** Notice n1ygwtvjq taken: `PairJudgment`'s shape is unchanged; `judgeSharedIdentifier`'s doc now says that in the fund space the caller's reading is used only where the fund's names differ.
- **V10 fixed in part.** New cases: the overlaps hub branch and a walk's refusal carried as its own code (`kind_unregistered`); the consumer's batch of 100 entities a firing; `registration_refused` from the record's check (`check_taken`) and from the scheduler; kept connections keep their rule version (`shared_identifier`, `file_member`); non-author withdrawal; the latest judgment; the cut flag under two sights; B from absent values; the case title at `asserting.cases.ts` corrected. Rejected: `acceptThemeProposal`'s `ForeignCode` (`THEME_PLACEMENT_WORK` vouches for nothing, so `judgeUptake` never refuses) and `end_not_in_space` from `judgePair` (ties passes `recognize`'s answer in the space asked, so that refusal cannot arise). Both are unreachable.
- **V11 fixed.** The comments on `THEME_ID`, `ASSERTED_MAX` and `PROSE_MAX` give a technical reason, not history (253mer).
- **V12 fixed.** v82hmg is no longer cited; the member-editable rules cite w669qr.
- **V13 rejected as a code fix.** No dependency's contract gives a member id or a cover for a handle, so `declarer` stays the handle for administrators. Canon question q9kt36h07 asks which package supplies them.

Contract changes (no other package's contract uses `substrate/ties`): `Connection.judgment` added (V7); `ValueNotCaptured` added to `judgeSharedIdentifier` (V1); `NotTheAuthor` added to `withdrawConnection` and `withdrawStepSource` (V4); doc changes on `SharedEnd`, `judgeSharedIdentifier`, `attachStepSource`, `Derived`, `connectionsOf` and `THEME_ID`; v82hmg citations removed. Final: 54 cases pass.
