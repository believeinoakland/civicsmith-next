# read935b: half B, blind reading (as I go)

## Read: judgments (whole src), money-sums (diff), contracts (diff)
- nothing must here so far.

## analysis (diff read, with proposals.ts, behind.ts, expunged.ts)
M1 MUST (run). packages/substrate/analysis/src/proposals.ts:236-246 `isNamedSeen` (used by src/expunged.ts:120-140 `proposalsUnseen`).
  A member takes up the assistant's recipe with an edit of their own that cites a figure read in the letter (`taken: {uptake:"edited", content: recipe with input {figure, cites}}`,
  allowed: only a *proposed* recipe may name no figure). The passage is removed, the letter's file gives way. The calculation goes; the uptake
  (`held_json`, holder "proposal-… uptake") keeps the figure's value and its place for good, since `isNamedSeen` asks `refSeen`, which for a figure asks only
  the sight of the document (it stays), so nothing is "unseen" and nothing is taken; no mark is left either. For a document expunged whole it goes (same test).
  Promise: analysis `analysisExpunged`/whenExpunged "what was read there goes"; 931 (1); BUILDERS 10. Proof: r935b/t/zz-tmp.cases.ts, "file left [proposal-… uptake]".
  Smallest mend: give `isNamedSeen` the part's instant (`at`, already in `proposalsUnseen`) and judge a figure's ref by `state.reads(ctx, ref.cites, at)` as `refStands` does.

## interest-checks (diff): nothing must.
## organisations (diff, with validity.ts, removed.ts)
M2 (run). packages/substrate/organisations/src/notes.ts:52-60 `gone` and src/validity.ts:104-116.
  A line read in another document that stands (or testimony), bounded by an appointment that only the letter attested: the letter's file gives way,
  the event goes whole, `resolveValidity` answers null, the line is shown to nobody for good, and nothing says so: linesOf `removed: []`,
  holderAt `{holder:null, undetermined:"no_line_covers", lines:[], removed:[]}`, before and after the run. `gone` asks only whether the line's own document stands.
  Promise: tnxf4b; `Removed` ("what the call is told went from it, read in a letter that stays"); 931 (c). Proof: r935b/t/org.
  Main is as silent when the event's document is expunged whole (nedtcxjvg), but there the letter's reader has no such promise.
Reads through every row at each ordinary call (the thing to look for by name):
- notes.ts:52 `gone`: EVERY line with a document at an entity (both ends), and one judgment of standing per document, at each first page of linesOf, careerOf,
  structureAt, proceedingLinks, partiesFor, holderFor (each time), staffingAt (once per unit), linesConcerning (even at limit 1, as interest-checks asks it for each result's entities), partyReader.
  Main stopped at `limit`. A hub (the City itself) has thousands.

## people (diff): nothing must.
- not must, read: identity.ts:248 `statedUnkept`: a claim held before `stated_in` was kept, graded above testimony, whose identifier a member has since withdrawn from one record, is now hidden from everybody (main showed it): only rows older than 6189da107.
- not must, read: notes.ts:69 `linesUnder`: a claim corroborated by a line of the letter that is also bounded by an event another document attests goes without a note (`by.events.length === 0` asked).
## entities (diff): nothing must.
Reads through every row:
- entities/src/removed.ts:75 `documentsRemoved`: every resolution of the entity joined to its reference, and a judgment of standing for EACH document that ever named it, at every first page of `concerns`; :109 `namingRemoved`: every reference that any alias of it matches, the same, at every first page of `documents_naming`.
- entities/src/registry.ts:94 `toldOf` per entity: one read of the notes for each id of entitiesOf (labelsOf up to 500), and `originalsOf` for each document-stated identifier.
- people/src/notes.ts:44 `factsGone`, :124 `claimsGone`: the person's own rows alone (small).
## ties (diff): nothing must.
- ties/src/removed.ts:58 `connectionsRemoved`: every held connection of a node, parsed and judged, once more beside heldWith's own read of the same (first page of connections_of); :107 `membersRemoved`: every placement ever made in a theme.
## money (diff, lean)
Reads through every row (all found by reading):
- money/src/removed.ts `readsWith` (letterFactsRemoved, op money_facts_removed): `sight_document = L OR (sight_table IS NOT NULL AND coalesce(table_document, L) = L)`: a scan of the whole FACT table (every ledger row), with a binding asked for each table, at each call.
- money/src/standing.ts `standingRemoved`, from `factView`, `figures.ts` states and all that lists facts: for EVERY fact shown or counted (a detector's run goes through the whole ledger) it reads again what was said of the fact, its concerns (`factAbout`) and the notes table, though `gone` is empty and no mark is ever kept of a standing. `if (gone.length === 0)` first ends it. Likewise `statesRemoved` (figures.ts) with no `rests`, and `besideRemoved`.
- money/src/reads.ts moneyOf → `factsRemoved(naming)`: every fact that names the entity, whatever the kinds and period asked, its sight judged a second time.
- money/src/expunged.ts `keepTableDocuments`: every table's binding, at each firing in which anything was deleted or gave way (not at an ordinary call).
- not must, read: a fund's type read from the letter stays and is told as before, only its basis goes (`removed`): as main has it for an expunged document; 931 (1) would take it.
M3 (run). packages/substrate/money-sums/src/reading.ts:180 (`get removed`), src/contract-money.ts:162,308, src/checks.ts:259; the same of substrate/contracts' `ContractMoney.removed`, `DebtService.removed`.
  A sum committed or paid under a contract was read in the letter. Its file gives way; the fact is gone; contract_checks and contract_value count without it and answer
  otherwise ("one_or_two_unsaid" → "no_committed_held"; a paid sum simply lower) with `removed: []`, to whoever sees the letter. `Reading.removed` tells only what went of standings and
  of states of the facts that are left. Told elsewhere only: money_of of the contract, money_facts_removed of the letter.
  Promise: 931 (3) and (c), every reader that takes the answer as a premise gets the note; tnxf4b. (The contract text of ContractMoney names standings and states alone, so it is the gap, not the code against it.)
  Proof: r935b/t/sums. Smallest mend: money tells, with `standingFactsOn`/`factsAttributed` (`FactsGiven`), what went of the facts asked for (its `factsRemoved` for the contract and the events does it), and `Reading` adds it; the contract's words say so.
  Flow checks and detectors: flow checks the same; detectors keep results, so none.

## datasets (diff, lean): 
- not must (read; very rare, since it takes a table in a letter that the team sent): datasets.ts:1248 `validOn`: where the edition valid on a day was read in the letter, `table_valid_on` answers an older edition, or "none_settles", without a note; 931 (c) by its letter asks one ("an older day").
- reads through every row: datasets/src/removed.ts:40 `tablesRead` (op tables_removed): every frozen table of uses in the team (`OR document IS NULL`) with its lists and each id's sight, at each call.
## slice/understanding named.ts, slice/case-evidence ready.ts, app/plane (diff): nothing must.

## Sum: must be mended (this half)
M1 analysis, an edited uptake's figure is never removed (run). M2 organisations, a line bounded by an event of the letter vanishes untold (run).
M3 money-sums and contracts, a contract's sums and checks change untold once a money fact went (run). The guard that nothing ever gave way (A3 of half A) serves the reads through every row named above
(organisations `gone`; entities `documentsRemoved`, `namingRemoved`; money `readsWith`, `standingRemoved`, `statesRemoved`; datasets `tablesRead`; ties `connectionsRemoved`, `membersRemoved`): worse than main for every team, so must with A3. Costs read, not timed.

## The five questions, for this half
1. No answer found that moves for a caller by what is hidden from them, and no note wider than arch.md: each `about` of a person, organisation, tie, payment and party is "party". 2. M2, M3, `table_valid_on`.
3. No note kept, sealed or published (analysis's for-case takes both off). No plain digest found left in rows read here; a table's key goes by its stand-in. M1 leaves the content itself.
4. The reads above; and, as the contracts state, a fact of a document expunged whole no longer makes money's `unseen` true. 5. One comparison (`<=` to the last instant, a new row dated just after it) in all eleven packages.

## Not must, one line each
- contracts/src/acts.ts:221: a clause number whose clause went (its version resting on another document too) answers `clause_held` for good, though nobody sees it; main does the same for a hidden clause.
- people `statedUnkept`, `linesUnder`; money's fund type; datasets `table_valid_on`: above.

## Tradeoffs judged (read after the findings)
- h1 (standing's note is the decision's own; a detector says nothing until its next run; the party note is of any line), h2 (sector mended; `ends` until the next pass; calendar as premise), join (1) to (3), b5-join, b5-wh: hold here.
- flb2-q1, on a line's events: covers a line OF the letter whose event is elsewhere. M2 is the other way about, and named nowhere. M1 and M3 are named nowhere either.

## Not read
- substrate/time's q1, q2 and p2 commits (citing, event-acts, event-found, event-reads, import, moves-seen, neighbours, proposals, put-back, searched, uptake): I was past 350,000 tokens.
- money and datasets were read without imports, doc lines (" * ") and with two lines of context; elsewhere the changed lines with four; whole files only in judgments. Tests of these packages, and unchanged callers above them, only where a finding needed it.
- the commits of q1 after 1997ba9a4 and the last mends of q2 and p2 as part of the whole, not one by one.
Throwaway tests: r935b/t (moved out of the worktree, which is clean).
