# The substrate: what the slices' level 0 asks of it

Branch `claude/below3-substrate`. Every row of `../contracts/integration-contracts-l0.md` for `substrate/ties`, `organisations`, `entities`, `time`, `money` and `analysis` is made, and the ten substrate packages that keep tables state their readings for an export. Tests of the eleven changed packages pass; every dependent of `kernel/store` type-checks; Biome is clean.

## Done
- **Ties.** Each derivation through an entity is kept as it was made (`derivation_made`), one that found no pair included: who made it, for which run, the documents considered, the pairs, the bound, whether the bound or a document not in use cut it, and the strongest connection. `derivationsMade` offers them in order.
- **Organisations.** Declared ties have tables of their own (`member_tie` and its withdrawals), and so have addresses and contacts (`address_or_contact`). `line`, `line_withdrawal` and `person_fact` are now exported. `linesListed` and `personFactsListed` list by id, and never hold a tie, an address or a contact.
- **Entities, time, money.** `entitiesListed`, `eventsListed`, `factsListed`: each a page of what the call sees, by id.
- **Time.** `lateStage` and `LATE_STAGE`: of a body's meetings since a day, how many had minutes more than so many days after, how many cannot be told, and the cases. It fills `slice/bias`' `registerMeasure`.
- **Analysis.** Its own suggestions switch and table are gone; `registerSuggestionsReader` takes `slice/ai-accounts`' reader. Until it is filled, every member's suggestions are off.
- **Readings.** `<PACKAGE>_READINGS` in analysis, contracts, entities, judgments, money, norms, obligations, organisations, ties and time. Analysis names the captures it was read from; seven packages state their versions as history; obligations also says which version each stands at. Law, policies, standards and traverse keep no table.

## Tests
Runner's counts: store 156, entities 65, ties 88, time 150, money 124, organisations 115, contracts 77, judgments 56, norms 170, obligations 99, analysis 100.
- **Old tests.** Kept 1, reshaped: a cut, a whole and an empty derivation are each told (`connections/converts-derivation`, R2 and R3). Dropped, for these rows: the figures of `progressions` (counts for a dashboard that no longer exists). The tables and renderings of `corpus-export` are `slice/export`'s to triage. The old program had no measure of lateness and no split tables.
- **Added, 43 cases:** 20 on readings (one or more for each of the eleven packages), 8 on lateness and events listed, 3 on organisations' tables and lists, 2 on derivations, 1 each on entities listed, facts listed and the suggestions slot; and 7 with the fixes below (5 on lateness, 1 each on derivations and on what leaves). Analysis' cases switch suggestions through the reader now; one assertion went with the op that was removed (a call with no session may not switch).

## Contract changes and their users
| Item | Change | Users |
|---|---|---|
| analysis `switchSuggestions` | removed, for `registerSuggestionsReader` | none |
| bias `MeasureSource.judge`, `.measure` | also take the call's context | none yet: `slice/bias` has no code |
| organisations `EXPORT_CLASSES` | its words only: the tables now agree with it | none |
| norms `TextMalformed` | also a citation not on one line | whatever calls `declareNorm`; no type changed |
| store `versionsReading` | new: the reading of a table with one row a version | seven packages here |
| the items under Done | new | `slice/bias`, `slice/export`, `slice/looks`' hander-over |

**Why bias changed:** its measure was to take no caller, and the record answers nothing without one. The count is still the same whoever calls: time reads under a sight of its own, only what the whole team may see.

## Notices taken
- `writeDocument` (a line separator refused): ngjsc571h, ng5t193wx, n933ym2nn, n9aa1dw5x, nwhkpyqqd, ns6ep5xbk, nq7tgq63j, n8z5yzdwt, ncej044ae, n8gtq6atr, nh45wvbem, ndne79d8c. Only contracts and norms call it, and only norms passes it a member's words. A citation holding any line break threw there; it is now refused `text_malformed`.
- `nmqpnvcve` (organisations, the hold on expunging): already met by `claude/below3-store`.
- `n6yw8pn2a` (obligations, the window of `eventsConcerning`): additive, no code needed. Reading past 500 events is still open in `BELOW.md`.

## Decisions (technical), each with its tradeoff
1. **A meeting whose minutes nobody placed counts as "cannot be told",** however old. The team's placing nothing does not say that nothing appeared. *Cost:* a body that never publishes minutes does not read as late; bias should show how many cannot be told.
2. **Minutes belong to the meeting they concern or answer, or, being a document, attest; where they name no event, to the only one in their instance.** *Cost:* where a body has several meetings, a member must have linked the minutes.
3. **A document in the late stage is dated by the day it states it was published,** as the old program used a document's own date. *Cost:* minutes with no such dated fact cannot be told.
4. **The days are the statement's own,** never the progression's timing, so editing the flow does not change what a statement says.
5. **Past 2,000 cases no count is given,** since a part would be told as the whole.
6. **`derivationsMade` applies no sight.** The log of looks judges each by every document it names. *Cost:* its reader must never show one itself.
7. **A person's facts are ordered by when they were recorded, across two tables.** One number shared by both would leave gaps in what is exported and so tell of addresses. *Cost:* of two recorded in the same millisecond, the address comes last.
8. **Version tables are stated as history,** so a copy missing a version is caught. *Cost:* a revision made while an export is taken has that table taken again.
9. **Tables were changed in place,** since nothing is installed.
10. **The listings are functions, not ops:** only an export calls them, inside its own op.

## Found, not changed
- `substrate/time`: a stage's `placed` lists a restricted document's id to a call that may not see it (`placedItem` in `src/progressions.ts` asks the sight of events alone; `p80hn5`). Seen by reading the code, not by a test; it was so before this branch. Recommend a small fix before the slices read instances.

## Questions
None for Bob. One technical, on `jh23xx`: should the entry say that a meeting with no minutes held counts as undetermined (decision 1)? Recommend yes; the code follows it.

## For others
- The composition root: register `lateStage(time)` with bias, `suggestionsReader` with analysis, and the ten readings with the exporter.
- The package that hands derivations to looks: one with no document cannot be given (`UnderDerivation` wants at least one), so it is passed over.
- `slice/bias` notes (`bias.md`): the row on `substrate/time` is met, with the context added.

## Fixes
From the blind check, `substrate-verify.md`. Nine fixed whole, V8 in all but one part, V7 not changed.

- **V1** fixed: organisations' `run` never leaves. Its rows are the machine's own state, and a copy with none runs at once. A case holds every exported row still while a tie is declared, matched and withdrawn.
- **V2** fixed: minutes fall to the instance's one meeting only where they name no event at all. The same now holds for a document that attests another event, a vote at the meeting included: a member must then link the minutes. Contract words changed.
- **V3** fixed: one document's publication days are read as one span, earliest to latest.
- **V4** fixed: the measure dates an event by the attestation that governs among those open to the team, a member's choice of a restricted one passed over. *Cost:* the count can rest on an open date where the event itself, read by one who may not see the governing document, shows none. The old case's last assertion, which showed the count moving, now holds it still.
- **V5** fixed in the contract, the code being right: a canceled meeting, or one outside the dates, still makes it unclear whose the minutes are. A case shows both.
- **V6** fixed: a document in the earlier stage is dated by the day it states it was published, as one in the later stage is.
- **V7** rejected here: `0sqc31` names the canceled meeting alone, and the stage reader does the same, so a change belongs to both, after the canon says so. See the question below.
- **V8** fixed: a case proves the order of the documents, the strongest of ten pairs, and a purge of the whole store. The part on `run` is rejected: only an assistant's call has a run (`kernel/ops`), and `deriveThrough` refuses the assistant, so it is `null` until some other call may carry one.
- **V9** fixed: a case proves the 2,000 cases and the page of 500. The contract now says how a limit outside 1 to 500 is read; it cannot refuse one, since bias' `MeasureSource` allows no such refusal.
- **V10** fixed: the word is stated as the caller's duty.
- **V11** fixed: `money's`, and the first lines of the ten `readings.ts` files are within 120 columns.

**Contract changes**, all of words, no type: time `LateStageMeasure` (V2, V3, V4, V5, V6, V9; used by no contract, `slice/bias` takes its shape), store `versionsReading` (V10; used in no other contract, called in seven packages' `src/readings.ts`), money `MONEY_READINGS` (V11; used by none).

**Question for architecture (V7):** what is owed for a meeting marked postponed, on its old date? Recommend: nothing is overdue for it, and the measure answers "cannot be told", since the date it holds may be the old one or the new.
