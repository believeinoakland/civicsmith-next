# The failed case of slice/norm-answers named-by-papers (2 January, for Port #53)
**A true flaw in src of norm-answers, mended in d0bb2007b1 (pushed to claude/br-p1-u7). The expectation and the case are right; item 1418 has no part in it. No test was run.** Everything here is read, not run. Types of norm-answers (src, test, test/workers) and biome on the two changed files: clean. `package-keys --check` not run (nothing merged in; no keyed line of a contract changed).

## 1. The cause
`packages/slice/norm-answers/src/list.ts:259` (before the mend), `eventDocuments`: `documentsIn(read.value)` gathers every document id that stands ANYWHERE in the event as substrate/time answers it. An event also answers `removed` (and `participantsRemoved`): notes that name each paper that went (time src/events.ts `eventView`, src/removed.ts `eventRemoved`; kernel/passages src/notes.ts). So the expunged paper was counted among those that attest the event still.

| Step | What the world holds | Which branch |
|---|---|---|
| `voted`, `attested`, `adopts(minutes)` | vote attested by minutes (first, so it governs) and by `second`, both 2019-05-01; the adoption cites the minutes | first `reads()`: yes (passed) |
| `expunge(second)`, a second | the event stands by the minutes, dated 2019-05-01; its `removed` names `second` | |
| `boundOn` -> `papersOf(vote)` -> `eventPapers` | `all` = [minutes, **second**], the latter by `removed` alone (`eventDocuments` of time lists the minutes only) | `are(all)` no: `second` isn't in use |
| `papersThen` | known at the adoption = [minutes, second]; the filter "still in `all`" lets `second` through | `are(known)` no -> null |
| `eventPapers` | falls back to `all` | doesn't count -> the vote is in `without` |
| norm-binding standing.ts `adoptionStart` -> adoption-ends.ts `holdsOn` | a vote in `without` has no day | `date_undetermined` -> binding "undetermined" -> `bindsTold` gives `not_known` |

- **Not 1418:** its commit on this is 4f451eab21 (7007eb29aa is only the merge that brought main). Its new test in `adoptionStart` (`seesEvent`) answers yes here: nothing is joined, `isLost` is null. `without` decides first, as before it.
- **Which sentence says "yes" is right:** norm-answers contract.ts, head, "for whom an answer counts": an event behind a rule counts "by all those by which it was known as what names it was recorded … and that attest it still: so an event joined into it since, or a later paper, takes nothing away". `eventBehind` says the same. Rulings 1418.md and 1428.md don't exist in docs/harvest/rulings.
- a1a51c28e5 (ns17s3gag, second reading) meant to do exactly this, and its filter missed it. account-u6.md's "both read not known before a1a51c28e5" holds, but this one still did after it. read-u6 traced the case as right and missed `removed`.
- **For a member:** yes, it was real, and the line is on main too: a rule whose vote two papers showed read "not known to bind" for good once one of them was removed, though the other still shows it. In a case's leg too (`eventBehind`, slice/case-checks src/bound.ts:71), and where such an event begins or ends a rule.

## 2. The mend
- list.ts: `eventDocuments` leaves out `removed` and `participantsRemoved`. New `eventRemoved` gives those.
- consumer.ts `documentsHere`: asks both, so that a removal is heard of as before.
- Other users of `eventDocuments`: `ruleDocuments` and what it gathers drop a gone paper anyway (`allCount`), so nothing noted changes. `dayNamed` (for-above.ts) now takes the event's own day where only a bare word is left of it, which its comment says.
- After it: the second assertion, `all` = [minutes], yes. The third (the mayor's paper, limited to DUES): `all` = [minutes, mayor] doesn't count; known at the adoption and still there = [minutes]; `isDayBy`: the minutes govern; yes.
- P gone and only a hidden paper left: `all` = [hidden], known = [], `isDayBy` no: not known, as before.

## 3. What rests on it
No contract changed, so by due.mjs no other package's suite is due by this. **None of the 24 of groups-now.txt and none of the 14 of first-now.txt rests on it.** Only slice/norm-answers' own files: joined-behind stands before this file in the list: if it passed, it counts as not run on this code and is due again.

## 4. Would anything else fail by the same cause?
It takes an event BEHIND A RULE (an adoption, a beginning or an end, a line) that loses one paper by removal while another attestation stands. Searched: every test file of slice, app, ui and tools that has both a removal and a second attestation (37), and every one with an adoption or a reliance.
- **The file's second case, joined-behind, case-checks joined-behind-bound:** remove nothing. Hold.
- **The files after it:** norm-answers joined-lost, joined-word, told-joined, joined-named; case-checks joined-gone, joined-kept; determinations gone-since, papers-gone, lost-since; breach-effects act-gone, joined-own, withdrawn-removed; success-records gone-unseen, told-until, outcome-removed; filing-facts gone-letter: there the event is the act (or a meeting), never one behind a rule. Their acts go by `actHeld`, which reads attestations alone. None by this cause. The screens' files draw made-up answers.
- **Older cases:** the one of the kind is determinations standing.cases.ts:606 ("what goes with a document…"), the vote of LP 303 by a paper and a bare word: its adoption cites the same paper, so it is undetermined still. It reads norm-binding, not this. No case turns by the mend.
- No other package gathers ids over a whole event this way (searched for the id prefixes and such gatherers in src).
**Not done:** those files were looked at for this cause alone, not traced act by act for any other. Least sure: that nothing but `removed` stands in the way in the case; I followed time's `when` after the removal (`settlePurged`, `rebuildWhen`) by reading, and it is the minutes'.

## 5. Read by nobody but me
d0bb2007b1. First run, at the coordinator's word: `pnpm -w once test/named-by-papers.test.ts`, then the list goes on.
