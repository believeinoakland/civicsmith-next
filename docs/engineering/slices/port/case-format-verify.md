# Verification: the form of a published case (`slice/case-document`)

Branch `claude/s-case-format` at `e82f65c7`, 22 December 2026. Judged against the canon, `contract.ts` and the four standards groups, by reading and by probes of its own; the package's tests were not run again. Lines are of the files as they stand on the branch.

What held: a deleted edition is told by number, digest and entry and by nothing it said, and any other field beside is refused; a day and an instant are told apart and neither passes in a third form; `nothingToClean` must agree with the two digests; `recordsNamed` covers every kind of target; no state, clock or randomness in the package; no old ids, TODOs or SQL. No text of the older form was found that is accepted with another meaning.

## V1 (gap)
`packages/slice/case-document/src/hour.ts:201 (tellsTime with own days), :145-146 (nextTo); contract.ts:1632, :655`

`hour_told` compares a time in the material's own words with the UTC day only, though the material's days are UTC and people and devices write local dates. For a team in Oakland anything received from about 16:00 on carries the next UTC day, so the hour passes unseen in exactly the evening case. The team's own acts are judged within a day (`nextTo`) for this reason; titles and signed accounts are not.

**Evidence.** Probe, letter received 2024-03-09 UTC: title `IMG_20240308_203000.jpg` (20:30 in Oakland, 04:30Z on the 9th) and `Handed over March 8, 2024 at 8:30 pm` give no fault.

**Breaks.** tk2hrm; the package's own reasoning at contract.ts:1636-1638

## V2 (gap)
`packages/slice/case-document/src/hour.ts:173-206; contract.ts:1632-1648`

The case's own words are never judged for the hour outside the unnamed material itself: sentences of the account and statements (even one citing the material), exclusions, comments, a look's outcome, what one of the team's own acts was, and the title and hops of a named document. The contract does not say so either: its list of what is not judged names only the edition before, quoted words, table cells and what others did. A preparer or publisher is therefore told nothing of these places.

**Evidence.** Probes, each no `hour_told`: account sentence `The letter was handed to us on 2024-03-09 at 14:05.` citing the letter; an own_reason sentence, an exclusion, a comment, a look and a `weDid` item saying `March 9, 2024 at 2:05 pm`; a named document titled `Scan 2024-03-09 14.05.11.pdf` with the hop `scanned it at 2:05 pm`. An exclusion with the hour raises no other fault, and `sentence_fact_not_cited` never runs on one.

**Breaks.** tk2hrm (nothing in the case gives the hour; what only a reader can judge is shown to the publisher)

## V3 (gap)
`packages/slice/case-document/src/hour.ts:26-47, :198-200`

Where unnamed material states no receipt, no project record and no custody day, no day is known and nothing is judged: any timestamp passes, the one asked at receipt included, and so does every instant of the case. The day a member attested to the material, or its author was judged undetermined, is ignored, though contract.ts:552-555 and :658 say each can be the moment it came in. A timestamp carried with no arrival day stated should itself be a fault.

**Evidence.** Probes with `receipts: []` and a hop with `day: null`: a timestamp dated 2024-03-09 gives no fault; a member's attestation on the 9th, or an author undetermined as of the 9th, with `preparedAt` 2024-03-09T12:00:00Z gives no fault. All are read back as sound.

**Breaks.** trshaz; tk2hrm; bas156 (the day it came in is shown)

## V4 (gap)
`packages/slice/case-document/src/hour.ts:22-23, :190; src/document-shape.ts:467; contract.ts:508-518, :653-656, :692-700`

Only a withheld `source` makes material unnamed. A document whose source is named may still have a hop by somebody withheld, or `author: WithheldSource`, which the contract defines as `the source, whose identity is withheld`. It then keeps instants to the second and needs no `earlierTimestamp`, so the handing over by a withheld person is told to the second.

**Evidence.** Probe: `is: document`, a named source, a hop `{withheld, did: "handed it to us", at: 2024-03-09T14:05:11Z}`: no fault, read back. The same with a withheld author.

**Breaks.** tk2hrm; wf89sa. Settle in the type: either such a hop or author is by day, or the two together are refused

## V5 (gap)
`packages/slice/case-document/src/hour.ts:122-138`

Common ways a time is written beside the day are not found in a title, hop or account. The most likely is a file named by its epoch time, which gives the instant whole.

**Evidence.** Probes, no fault: `FB_IMG_1709993111000.jpg` (2024-03-09T14:05:11Z), `Scan 2024-3-9 14:05`, `Scan 09.03.2024 14:05`, `Handed over March 9, 2024 at noon`, `1405 on 2024-03-09`.

**Breaks.** tk2hrm; contract.ts:1643 (such a day with a time of day beside it)

## V6 (defect)
`packages/slice/case-document/src/hour.ts:142, :182`

A receipt's id is missed when its hyphens or letters are typed in another form. `tellsTime` normalizes the text (NFKC) and this test does not; an editor's non-breaking hyphen or dash is enough. With the id and the fingerprint printed beside it the hour can be worked out.

**Evidence.** Probes in the title, no fault: `INBX` with U+2011 hyphens, with en dashes, and in fullwidth letters.

**Breaks.** contract.ts:1645 (in any case, the id of a receipt); tk2hrm

## V7 (gap)
`packages/slice/case-document/src/hour.ts:179-183; contract.ts:1647`

The receipt-id test runs over every text of the facts, so it judges what the contract says is not judged: what the edition before stated, and words quoted from a document. If an edition's title or claim did hold such an id, every later edition would fail `hour_told` for a statement it must repeat exactly, and the case could have no further edition. It is unlikely, since the same check stands before the first edition.

**Evidence.** Probe: `previous.title` holding `INBX-2026-...` gives `hour_told`; a quoted passage holding one does too. Say in the contract which it is: quoted words are arguably right to judge, the previous edition's are not.

**Breaks.** contract.ts:1645-1648 against itself

## V8 (gap)
`packages/slice/case-document/src/hour.ts:200; contract.ts:1641; test/hour.test.ts (handed over twice)`

A timestamp of the material dated on a later day it came in is accepted, since only the first day is compared. Where a source handed it over on the 9th and the 12th, a token dated the 12th may be the one asked at the second receipt, whose file tells that hour to the second. For any other document a token on such a day is a fault.

**Evidence.** Probe: receipts on the 9th and 12th, timestamp dated the 12th: no fault. The test covers the consecutive days alone, where it cannot be told apart from the day-end token.

**Breaks.** trshaz (with the timestamp asked after its day had ended, and no other); tk2hrm

## V9 (gap)
`packages/slice/case-document/src/hour.ts:192-195`

An archive's address is looked for in `archivedCopy` and an attestation's locator only. The same address in a named document's `origin`, or in the citation of an already public source, passes.

**Evidence.** Probe: `origin` or `citation` `https://web.archive.org/web/20240309140503/...` beside an unnamed source's letter of the 9th: no fault.

**Breaks.** tk2hrm (not an archive's address); contract.ts:1640

## V10 (gap)
`packages/slice/case-document/src/hour.ts:52 (LegTarget in OfOthers); src/finding.ts:36`

A leg's target is declared to hold no time of the team's, but `asOf` of a derived connection is any text. An instant there on the day the material came in is printed, is not judged, and enters the finding's signed text, which was changed to give days alone so that no case needs to alter it.

**Evidence.** Probe: `asOf: "2024-03-09T14:05:11.123Z"` is read back, no fault, stands twice in the document, and `writeFinding` holds `14:05:11`. The canon makes it a date; nothing holds it to one.

**Breaks.** tk2hrm; 2ydqg7 (as-of date); contract.ts:1418-1420

## V11 (gap)
`packages/slice/case-document/src/words.ts:371, :480, :488-495; src/content.ts:112`

The signed page and the complete edition never say that a day is by UTC. `It came in on 2024-03-09` and `some time on 2024-03-09` are read as local days, and for an evening arrival in California they are a day late. The contract's types and the checker's specification say UTC; the page a stranger reads does not. These words are fixed once a case is signed.

**Evidence.** `grep -c UTC src/words.ts` is 0, and a case written with an unnamed source holds the word nowhere on its page.

**Breaks.** contract.ts:116-121 (a reader is told that it was some time on that day); bas156; aws2cd

## V12 (defect)
`packages/slice/case-document/src/extracts.ts:16, :19-43`

`extract_differs` passes a quotation that changes a register row's figures. The hyphen is a permitted mark, so a minus sign put before an amount is passed over, and no mark is required between two cells, so digits of neighbors join into another number. A refund and a contribution differ by that sign in campaign finance filings.

**Evidence.** Probes, no fault: cell `$2,500.00` quoted `PORT PIER LLC | -$2,500.00`; cells `$2,500` and `0` quoted `$2,5000`; cells `1` and `5` quoted `15`. Quoted text then bears out sentences, since `caseEvidence` gives it.

**Breaks.** razm7v (a reader checks the row); contract.ts:1582-1583 (or quotes other words than that extract's cells)

## V13 (gap)
`packages/slice/case-document/contract.ts:1708-1797, :1580-1586; src/extracts.ts:49-75`

No check, of the document or of the record, finds a federal campaign finance row whose legal notice was left out, or an extract that is not what the record holds. `useLimit: null` means none known and passes; `extract_differs` asks only that a stated limit is not blank; and `RecordCheck` has no code for extracts, as it has for calculations, standards, stakes and actions. The set of checks is fixed with the first case, so `slice/case-preparation` has nowhere to report it.

**Evidence.** Probe: the federal row with `useLimit: null` gives no `extract_differs`; `CHECKS.record` has no code for a register's row.

**Breaks.** p454x5 (such a row carries the notice); razm7v

## V14 (gap)
`packages/slice/case-document/src/evidence.ts:215-236; contract.ts:1467`

The dates and addresses of a register's row are not evidence for a sentence that cites its document: when its file was read, when its source says it changed, since when the row is gone, and the file's address. A true sentence resting on what the page prints is refused.

**Evidence.** Probe: `The row was gone from the register by August 20, 2026.` and `The file was read from ... on August 3, 2026.`, citing the material whose extract states both, each give `sentence_fact_not_cited`.

**Breaks.** contract.ts:1467 (a material: its addresses, its dates); razm7v; brt1ka

## V15 (gap)
`packages/slice/case-document/contract.ts:1273-1293, :1474; src/words.ts:372; src/evidence.ts:315-316`

A later edition can say that the one before was deleted, but not why on that basis. The document holds the entry's number alone: no ground (court order or unlawful material), no date and no reason. A statement naming the court or the date is refused unless the case carries a document that says it, and the page itself sends the reader to the docket for the ground. The entry's ground is a closed code that could be stated safely.

**Evidence.** Probe: `Edition 1 was deleted because the Superior Court of Alameda County ordered it.` and `Edition 1 was deleted on September 4, 2026.`, citing `previous_edition`, give `sentence_fact_not_cited`.

**Breaks.** mtb4xp (a later edition can refer to the deleted one and discuss the reason)

## V16 (gap)
`packages/slice/case-document/src/checks.ts:886; contract.ts:1292`

`deletedBy` may name another case's docket and no document check finds it, though a deletion is an entry on the edition's own docket. The signed page then sends the reader to an entry that says nothing of this edition. A stranger's checker, which has no record, reports nothing.

**Evidence.** Probe: `CASE-2026-0001` with `deletedBy.case` `CASE-2025-0007-pier` raises no fault for it. test/records.test.ts:45 uses such a case as if it were sound. A field that can only be the case's own could be the entry's number alone.

**Breaks.** mtb4xp; contract.ts:1275-1276

## V17 (gap)
`packages/slice/case-document/src/document-shape.ts:445; contract.ts:687, :678`

An unnamed source's document may stand under an id with a running number and a slug, of any prefix. The number tells its place in the order of arrival, and the slug can name the source; the case's page prints it. A project's id is held to the opaque form for that reason, and this one is not. Nor does any check, of the document or the record, judge the order of `materials`, which the contract leaves to whoever prepares the case.

**Evidence.** Probe: `INFO-2026-0008-letter-from-jane-doe` on a withheld source's material is read back with no fault that names it. a7ncz0 has older ids read as valid, so a refusal needs a rule for what is done with them; `source_not_consented` does not list the id among what would name a source.

**Breaks.** tk2hrm; wf89sa; a7ncz0

## V18 (gap)
`packages/slice/case-document/test/hour.test.ts:49-129`

The test says an instant is found `wherever a case states one`, but seven judged places are never tried: `chain[].legs[].accepted.accepted.at`, `materials[].travels.rows[].file.origin.at`, `materials[].travels.rows[].standing.since`, `stakes.team.since`, and `lastLooked` at the meaning, content and internet levels. `JUDGED` is typed by its paths, not by its answers, so `false` for any of these compiles and every test passes.

**Evidence.** Read from the list of places in the test; no other test of the package asks `hour_told` of them.

**Breaks.** 2nzkzj; tk2hrm; contract.ts:1636 (an instant anywhere in the document)

## V19 (standard)
`packages/slice/case-document/test/extracts.test.ts:116; test/hour.test.ts:275, :309`

Tests check English and not the word's key: `Limit on the use`, `Withheld`, and `since ` and `at ` before a day. The first two are negative, so after a rewording they would pass whatever the page says.

**Evidence.** The lines named; the keys are `register.use_limit`, `source.relayed`, `label.attested_project`.

**Breaks.** jfr22y
