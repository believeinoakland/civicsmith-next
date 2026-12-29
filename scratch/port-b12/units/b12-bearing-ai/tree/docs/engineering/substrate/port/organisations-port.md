# Port report: `substrate/organisations` (level 3)

Mode RESHAPE from the old `bio-plane/src/lines` and `src/people`. Branch `claude/sub-l3-organisations`. `roster-reader` is not ported here: harvest map §4 (row `roster-reader`) places it in `found/readers-civic`; rosters reach this package only through `registerRosterSource`.

## What was done

- `declare.ts`, `tables.ts` (18 tables, meaning scope), `state.ts`, `start.ts`, `handle.ts`: the four id kinds, the closed lists, 38 ops, `ORGANISATIONS_WORK_KINDS`, the five slots (closed at the first call served); `startOrganisations` registers `LIN`, `IDC` and `PFA` as row kinds (a resolver given the call's context; a declared tie resolves to no one), 39 relationship kinds and their read with `kernel/dimension`, and the consumers `interest-checks` and `tie-matches`.
- `lines.ts`, `line-acts.ts`, `validity.ts`, `structure.ts`, `offices.ts`: one judge and one write site for lines (member, source row, accepted proposal), validity in the common form with appointment/departure bounds read afresh, every structure read, sectors, seeded offices.
- `ties.ts`, `identity.ts`, `people.ts`, `expunge.ts`, `checks.ts`, `proposals.ts`, `neighbours.ts`: the rest of the contract. Money's `MoneyFact.period.period` may be `null`: such a fact is placed at no moment, so a check's order never reads one (`checks.ts`, `factsAt`).
- Not brought: current-through statements, the bound cache, reason sentences, ops maps and declared-op tables, the directory, `recordedBy`, `statementsOf`, listeners, the shipped check, organisations as identity-claim ends.

## Tests

All 126 old tests (`test/m/lines` 38, `test/m/people` 88) pass on the old code (`node --import ./test/platform-sqlite.mjs --test test/m/lines/*.test.mjs test/m/people/*.test.mjs`, 126/126); every kept test is among them.

- **Kept, behaviour re-expressed (40):** lines 18 (R1 x4, R2, R3, R4, R8-R15, R18, R19); people 22 (identity R1, R2, R4, R5, R26, R28; candidates R7; facts R9, R11, R12; checks R22-R25; sight R20, R21, R31; reads R14, R15, R18, R19; orgclaims R1 kinds).
- **Assertions changed on purpose:** codes replace reasons; an identity claim joins two persons only (`claim_ends_refused`, the contract); a tie's kinds are line kinds; an open-ended line never covers a later date (`n8z056`, no current-through); a check with no switch is on.
- **Dropped (86):** basis rows C-33.40 (3), the bound cache (3), current-through (3, l23a D14), declared ops and ops maps (11), fixtures (5), invariants and module order (6), reasons and words (8), directory and kinds (11), `recordedBy` (6), `statementsOf` and person-read bounds, timing, claims and withdrawn facts on `personAt` (9), the cluster cache (1), the same-name fixture (1), contacts' machine refusal, table classes and inquiry questions (6), listeners and marks (4), `sourceLinkSight` and the door stamp (2), organisations' claims and facts (5), the line's recorded label (1), register load (1).
- **Added:** 47 workerd cases (`test/workers/*.cases.ts`, seven files) over a real store, record, ops, registry, scheduler, work, entities, traverse, time and money: every contract item, every refusal code the code reaches, the tie fence on every read, sight on documents and events, the slots with fakes of their exact types. `tools/workers-test` not extended.

## Contract changes (users from `grep` of `packages/*/*/contract.ts` and `src`)

1. `startOrganisations`' detail `code` renamed `kernelCode` (item 292). Users: none.
2. `LINE_ID` is opaque: a sequential counter tells how many declared ties were minted between two lines a caller sees (`ttfbje`, as money's V1). `LineId` unchanged. Users: none.
3. `ORGANISATIONS_WORK_KINDS` added: the `WorkHold` comes bound, so the composition root binds the kinds (as money's). Users: none.
4. `SourceRowRefusal` gains `hypotheses_unreadable`: until the test is filled a row cannot be checked. Users: none.
5. `partyReader`: true for a standing "contracts with" line, else the refusal `signatories_unread`, never false; time offers no synchronous read of a contract's signing events. Users: `substrate/contracts` (`PartyReader`, type unchanged; it answers parties "unread").

## Notices taken

On `4c80v3`, with `--take`: `n6pajcyw6` (`prmc39`: organisations are institution, body, movement; `setSector` refuses other kinds), `nem8317yc`, `ng9mygcex`, `nz33p0px6`, `n55bqgffj`, `n5d8kd1af` (fetching rules; cited nowhere here, nothing to change). To close with `notices-done` on the pull request.

## Decisions (technical)

1. **Grades:** a passage or a profile's rule asserts at connection C, a source system's row at B, testimony at D; an end is its strongest resolution in the passage's document, else the recorder's word; a row's end holding the identifier is A, the other A where it holds one in the space, else C. *Tradeoff:* letters without reading provenance, against an unearned A.
2. **Sight:** a line follows its passage's document and every bounding event; one resting on an unseen event is withheld whole (as norms). Only appointments and departures bound a line (`az72de`).
3. **Titles** on `holds` and `related_to` (the relationship as written); elsewhere `vocabulary_unknown`. **Amounts:** a key `amount`, `currency`, `total` or `sum` anywhere is `amount_refused`.
4. **Ties:** kinds are a person's family, `acts_for` and `holds`; validity not stated; the cover is kept as shown at disclosure; attestations answer any caller but the assistant.
5. **Runs:** both consumers run when an act here marks them due, else hourly while anything they read is held, since projects, events and money change elsewhere unannounced. *Tradeoff:* matches up to an hour late.
6. **Checks:** none shipped; `join: null` means the same counterparty; `after: false` takes no `withinDays`; the people evaluated are those a line, fact or claim names; a result shows once any gate is recorded; an event's counterparty is the event.
7. **Identity:** identifiers earn A only when both records hold the value, else D; a document's date is its dated fact, by kind (issued, published, signed, ...); candidates come by alias and identifier through entities' ops.
8. **Seeding:** one office per counterparty, keyed by the first giving profile and `counterparties/<role>/<body>`, labeled "role, body".

## Questions (none raised; recommendation followed meanwhile)

1. Technical, `p0bxjx`: time offers no synchronous read of the events concerning an entity, so `partyReader` cannot read signatories. Recommend time add one (`eventsConcerning(time, ctx, entity, kinds)`); `partyReader` then answers false where neither is held.
2. Technical, `v36r0q`/`3xddsj`: `interest-checks` evaluates every check over every person in one run, with no budget cut or cursor. Recommend a resumable cursor once measured on real data.
3. Technical, `ff5qgg`: a corroborated basis names its fact as text, which organisations cannot check; the old code named the two lines. Recommend `ClaimBasis.corroborated` name lines, checked valid at both documents' dates.
4. For Bob, `7a88x9`: "the machine's interest checks run by default", yet none can be shown before a gate (`1y88pg`), and the old revolving-door check carried a threshold no entry states. Recommend shipping none until an administrator measures one on a known set.

## Fixes (from the blind verification, `organisations-verify.md`)

- **V1 fixed.** `DisclosedTie.tie` is the tie's id only at the attribution "name", else `null`: the id is the same in every project and would join disclosures across them (`g8h2z0`).
- **V2 fixed.** `linesOf`'s position is the last line's opaque id, checked as a line at the entity the call sees; no counter crosses the page.
- **V3 fixed.** A result records the documents its sector reads rest on; `checkResults` shows it only to a caller who sees them. `setSector` now marks the checks due.
- **V4 rejected.** `7a88x9` says the checks "run by default in every project", switched per project (`tzr9r5`); the people they read are the team-wide registry (`3yeakw`), not a project's subjects. Sight is held per input (V3), so no result reaches a caller who may not see what it rests on.
- **V5 fixed.** The letter asked is kept and refused `grade_above_basis` when above what the basis earns; a member's word earns D.
- **V6 fixed.** Both runs are resumable passes (`src/passes.ts`): one unit per transaction, stop when `BUDGET_MS` is spent (at least one unit per firing), cursor kept in `run`, results stamped with the pass and stale ones removed only when it ends; counts kept as the pass ends.
- **V7 fixed.** `staffingAt` counts every line read, parts and posts, against one fan-out bound and sets `truncated` where it stops.
- **V8 fixed.** `declareTie` checks for a hypothesis like every line write; its type gains both codes.
- **V9 fixed.** `IDC` and `PFA` are opaque; their tables order by `seq`.
- **V10 fixed.** `PersonAt` carries `truncated`.
- **V11 fixed in part.** The page position is the last line's id, sorted by (start, id), so a line recorded between pages moves no other. The whole read is kept: one indexed read of one person's lines, which any order by validity needs.
- **V12 fixed.** `staffingAt` takes institution, body or movement alone.
- **V13 fixed.** `HolderAt` gains `line_undetermined`: a line may cover the date but its validity neither includes nor excludes it (`8ghvb1`).
- **V14 rejected (question raised to the coordinator).** `etn4a5` names "the same authority as release and redaction"; redaction is "a member's act" (`jxjkb9`) and the canon names no narrower authority for team-wide rows, which organisations could read. The member-in-session check is what the canon defines today.
- **V15 fixed.** A held source row whose line the call may not see is answered `refused: event_unknown`, never named.
- **V16 fixed.** `ClaimBasis.corroborated.fact` names two lines, one from each record, `holds` or `credentialed_by`, to the same entity, each holding at its own document's date; else the basis earns C (`ff5qgg`, `dsw1m7`). This answers the port's question 3.
- **V17 fixed.** `sectorsOf` reads an organisation's sector acts as the call sees them, latest first.
- **V18 fixed.** Each entry is claimed in `seeded_office` before its entity is created (a stale claim is taken over after a minute); a failed creation removes the claim. A test of two seedings at once fails on the former order.
- **V19 fixed.** `createEntity`'s codes pass through unchanged; a code the fixed arguments cannot draw is a defect, not a relabeled refusal.
- **V20 fixed.** The id kinds' and closed lists' comments give their technical reasons.
- **V21 fixed.** `CheckNoticed.denominator` is the check's own words and `counted` the number (`null` before a pass has counted); the package composes no words.
- **V22 fixed.** The slot doc comments name no codes.
- **V23 fixed.** Inputs carry their owner, recorded at evaluation; time's roles and money's kinds are `Record<Role | MoneyKind, true>`, so a value added there fails to compile here.
- **V24 fixed.** Tests for `read_truncated`, every `truncated`, a member's word above D, and a roster refusal beside held lines. `nothing_to_expunge` and `own_words_required` cannot arise (the item is read in the same synchronous call; no organisations work kind vouches), so both are removed from their items' types and would be defects.
- **V25 fixed.** `sight.cases.ts`: a hidden-document line in every structure read, the dimension read, candidates and the cluster; a line withheld for an unseen bounding event; V2, V3, V15.
- **V26 fixed.** The record's resolvers for `LIN`, `IDC` and `PFA` are tested within and outside sight, and a declared tie resolving for no one.
- **V27 fixed.** `bounds.cases.ts`: first and last day, an adjacent handover, a same-day overlap, and instants either side of midnight in the town's zone.
- **V28 fixed.** CLAUDE.md names `partiesFor` and `sectorsOf`.

Contract changes in this round (users found by `grep` of `packages/*/*/contract.ts`: only `Organisations`, `RosterSource`, `ProceedingParties` and `BindingReader` are used elsewhere, none changed): `DisclosedTie.tie` nullable; `IDENTITY_CLAIM_ID`, `PERSON_FACT_ID` opaque; `sectorsOf` added; `HolderAt` gains `line_undetermined`; `declareTie` gains `HypothesisCited | HypothesesUnreadable`; `PersonAt` gains `Truncated`; `ClaimBasis.corroborated.fact` is two `LineId`s; `CheckNoticed` gains `counted`; `expunge` loses `NothingToExpunge`, `acceptOrganisationsProposal` loses `OwnWordsRequired`; doc comments only on `startOrganisations`, `seedOffices`, `linesOf`, `careerOf`, `staffingAt`, `checkResults` and the three slots. Users: none.
