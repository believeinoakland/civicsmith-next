# What a first signed case needs below it: blind verification

23 December 2026, of `4b3de555` on `claude/s-before-case`. Read-only; the packages' own tests were not run. Probes are in the scratch folder: `v.cases.ts` (workerd), `v-cells.mjs`, `v2.mjs`.

## V1, defect: a figure and a cell of the same characters are said to differ

- **Where:** `packages/found/calc/src/cells.ts:83-100` (`sameCell`)
- **What is wrong:** A cell bound to a figure is read with no locale, so a cell written `$1,050`, `1,050` or `$1.234` is "ambiguous" and never agrees. Not even with the figure read from those very characters: `textOf` gives `null` for a figure, and its `asRead` is not looked at.
- **Evidence:** `sameCell("$1,050", {value: parseFigure("$1,050"), field: null})` is `false`; so are `1,050` and `$1.234` each against itself, while `$1,050.00` against `$1,050` is `true`. The earlier code found the numbers equal. The report's decision 8 says that more cells differ, not that identical text does.
- **Breaks:** `sameCell`'s own contract (`contract.ts:580-584`) and the checker's specification section 8: what two locales would read differently agrees "as the text it is" / "as the same text"; `mq0fdw`. The team and a stranger are both told that a true binding differs.

## V2, defect: that a member said they know a source can be learned by another member

- **Where:** `packages/intake/sources/src/consumers.ts:121-131` (`outliveItem`)
- **What is wrong:** A source with no secret and nothing recorded of it is dropped when its discarded knock is cleared. If any member has called `sayKnowsSource`, it is kept instead and marked `gave_openly`, so every member sees it. What they see is a source with nothing in it, which otherwise would not exist.
- **Evidence:** Probe, asked by `cy` eight days after the discard. Nobody said anything: `source`, `givenBy` and `consents` answer `source_unknown`. `ann` had said that she knows them: `source` answers `{pseudonym: null, rung: "unknown", history: [], known: null}`, and the other two answer empty pages. It does not say which member. The builder's case at `test/workers/history.cases.ts:404` asserts this same sight for `cy`.
- **Breaks:** `Source`'s contract ("That another member has said so isn't told: who knows a source is who could be made to name them"); CLAUDE.md's eighth rule; `m3nb22`'s reason (an outsider's answers stay unchanged). It can be kept for whoever said so without opening it to all.

## V3, defect: the feed does not say that what shows a document genuine was cut

- **Where:** `packages/intake/sources/src/paid.ts:173-180` (`cutCited`)
- **What is wrong:** Marking a paid result rewrites `who` and `how` in `genuine`, which `attributionOf` gives as `Attribution.genuine`, but `tell` is not called. A package keeping a case still to be published is not told to read it again, and holds the whole paid address, which names who was searched for.
- **Evidence:** Probe: `attributionOf(letter).genuine.who` goes from `https://people.example.com/search/rosa?token=abc` to `https://people.example.com/search/rosa`; `attributionsChanged` after the mark, with the consumers settled, gives nothing. By reading, a detail's `public_at` cut in the same function has the same fault, from before this change.
- **Breaks:** `attributionsChanged`'s contract ("the documents for which what `attributionOf` answers may have changed, each time it may have"); `pv4be6`. No test covers the feed after a cut.

## V4, gap: a small or large number as a spreadsheet's file holds it never agrees

- **Where:** `packages/found/calc/src/cells.ts:75-76, 98` (`HELD_NUMBER`)
- **What is wrong:** `HELD_NUMBER` is said to be "a number as a spreadsheet's file holds one", but a file also holds numbers with an exponent: `found/formats` gives a cell's stored text as it is (`xlsx.ts:693`; its tests have `1.50E+2`, `1E-3`). Such a cell falls through and reads as no number.
- **Evidence:** `sameCell("1E-4", {value: "0.0001", field: number})` and the same against the figure 0.0001 are `false`; so is `1.0E-7` against the JSON number 1e-7, and `0.0000001` against it. It was so before; this change rewrote the rule and the specification without it.
- **Breaks:** `mq0fdw` (numbers by exact decimal value); `sameCell`'s contract. No test has an exponent. It is best settled before a first case, since the specification now states the rule in full.

## V5, gap: a letter is raised on the word of the member who brought the document, and nothing tells who said it

- **Where:** `packages/intake/sources/src/genuine.ts:28-46, 65-74`; `contract.ts:1516-1522` (`Attribution.genuine`); `packages/slice/inquiry/src/earned.ts:259-260`
- **What is wrong:** Any member who may contribute, the one who brought the document or who vouches for its source included, records that it is shown genuine. At once `isShownGenuine` is `true`, and inquiry gives the document its full letter and lifts the need of an independent leg. The contract says that no code can judge independence, and leaves it to a reader; but `Attribution.genuine` does not say who stated it, so whoever prepares the case is not given the one fact that shows a member vouching for their own document. It is only in `shownGenuineStated`.
- **Evidence:** By reading; in `told.cases.ts` and in inquiry's `citing.cases.ts` the member who brought the document is the one who records it, and the letter rises.
- **Breaks:** `qbvmsv` and `dd0nv6` ("shown independently"), weakly: the limit is declared. Carrying `by` in `Attribution.genuine` for the preparer, never for the case, would meet it.

## V6, standard: a cache at module level

- **Where:** `packages/found/calc/src/cells.ts:54-64` (`marksByField`)
- **What is wrong:** A mutable `WeakMap` of locales' marks stands at module level and is filled by calls. It is keyed by the caller's object, so nothing crosses between teams, but a field whose `locale` is changed after a first comparison is read with the old marks. `evaluate.ts` carries the same marks on the bound field, with no module state. (`found/formats` `office/parts.ts:88` has the same form, so this may be taken as accepted.)
- **Breaks:** `kr2j97` (no mutable module-level state outlives a request).

## V7, standard: `LegReadingShown.sourceWithheld` is described too narrowly

- **Where:** `packages/slice/inquiry/contract.ts:1258-1260`
- **What is wrong:** The new words say that the leg "is taken from a source a case would withhold". A leg on a finding has the mark too, where the letter beneath it has it (`slice/basis/src/method-1.ts:338`; `slice/basis` `LegReading` says so).
- **Breaks:** `xh1y8s` (the contract states its promise in full).

## Looked at and found sound

- **The clean copy that is the file itself** was in `main` before this branch (`66a86577`). By reading: `original_carried` refuses a copy equal to its original unless `nothingToClean` says so, and the reverse; it refuses one that is a withheld file of another entry; the edition tells the reader (`copy.nothing_to_clean`, `workbook.nothing_to_clean`).
- **The format** has no new field, code or fixed word. How a workbook's cells compare does change, in the specification's words too; no case has been published.
- **Text fields:** `007` and `7` differ; a German `1.050` is 1050; analysis hands its canonical cells with the locale `en`, so team and checker agree.
- **Inquiry** gives `shown_genuine` and the credit as `slice/case-document`'s `chainFacts` does, and the team's reading is not marked.
- **Refusals** of the three new ops are each tested; the package has no stale citation; nothing excluded was brought in.
