Wave 13 of the splits (§6 items 525, 528, 529).

**What it does.** `slice/case-evidence` has its code, every item of its contract bound: what a draft's case reaches, in the sight of the call and of the whole record; how each document may be told, by which copy, fingerprint and hour; what an owner leaves out, looks through and says of a source; how each member is credited, asked anew at every edition; whether a prepared case's evidence still stands; and the two acts that remove for good. `app/plane` starts it, `edge/words` has its words, and `tools/world-drafts` starts the packages beneath for other tests. Four flaws beneath it are mended too: `slice/content` gives the file an observation's fingerprint is of (`observationFile`); `substrate/analysis` keeps how each identifier of a join was read, and says why an input is not whole; `intake/sources` tells the days a document was given with no sight applied (`daysGiven`).

**With it, `claude/bn-3`: a published case can rest on a member's workbook, its results told by sheet and cell.** `calculationForCase` of `substrate/analysis` gives a workbook's `results`: `{ cells: { sheet, cell, value }[], more, untold, allRead }`, worked out at the read from the file as held, so that workbooks already held have them, no table changes and no member is asked anything. Lint, the grade facts and the results now share one reading of what formulas read, which mends lint and grade on `main` too: OpenDocument's references, runs of sheets, a sheet's own names, names that rest on names, another file's cells, sheets that are gone, and formulas of which it can't be told what they read. `edge/words` says so of the last. NEXT WORKER: `claude/bn-3` holds this branch as it stood at 5e59ae48f, and `main` up to 845; merge it in here, or land this from there. Its commit 1a8b9ac9c mends where `main` and this branch meet with no conflict in the text and don't agree (`moved` and `refusal.fact.act` had words twice; the lists of `edge/words`' tests; how `tools/world-drafts` starts `slice/network`), without which `ci` fails.

**How it was checked.** `pnpm check` of `slice/case-evidence`, `slice/content`, `intake/sources` and `substrate/analysis`; the whole tree typechecks. A blind check read the package against its contract, and what it found is mended, the four flaws beneath after it. For `claude/bn-3`: `pnpm check` of `substrate/analysis`, `edge/words` and `tools/world-drafts` after `main` was merged in, and of `substrate/analysis` again after its last change; a blind check, whose every finding is mended; three cases in `for-case.cases.ts`. NEXT WORKER: what ran after the merge.

**Contract changes, and who must act**
- `slice/case-evidence` `CaseEvidenceStart` takes `norms` in the place of `standards`, and `whole` -> none: `app/plane` alone starts it, here. `CreditAskedCode`, `EvidencePins`, `creditOf`, `readyEvidence`, `leaveOutOfCase`: comments -> none.
- `slice/content` `observationFile`, `intake/sources` `daysGiven`: new -> none.
- `substrate/analysis` `InputDocuments` (`why`), `EvaluationSettings` (`readings`), `gradeFactsOf` (comment) -> none: `slice/case-evidence` alone reads them, and is in step.
- `substrate/analysis` `WorkbookForCase` (`results`) -> none on `main`: `slice/case-checks`, on its own branch, takes `results.cells` as `WorkbookCalculation.results` of `slice/case-facts`, as they stand.
- `substrate/analysis` `InputGradeWhy`, `Workbook`: comments, `formula_unread` covering a formula of which it can't be told what it reads -> none: `edge/words` has its line here.

`canon merged --dry-run` raises no notice, asked on `claude/bn-3` too.

**Decisions, as the text of a §6 item**

> **A case's evidence is read twice, with the whole record's sight and with the caller's, and nothing it can't tell is taken for nothing** (DATE, decided by the session that built `slice/case-evidence`, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) What a case reaches is read with the system's own sight, and what of it the caller sees with theirs; the rest reads as unseen. (2) On a day whose hours a case may not tell, no service is asked; the asking is put off until that day has ended, and the case waits. *Tradeoff:* `readyEvidence` has to be run again. (3) A document still being read is unread. (4) *Reading:* a member's word is credited for a document only where it came off the record. (5) A name stands once, under the act that chose it, and a pin names nobody. (6) Whoever is outside the project has another id for their word at each request, so that two can't be joined. (7) An input that rests on somebody's word alone says so; one behind which a document may stand that can't be told holds the case up. *Tradeoff:* a case over a set that names a line, a participant or a finding can't be prepared. (8) How a join read its identifiers is noted as it ran; a calculation made before that is refused as stale.

> **A workbook's results are the cells whose figures nothing in the file takes further, told by sheet and cell and asked of nobody** (DATE, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) A result is a formula cell that no other formula reads. *Reading:* so is a number other than zero where whatever reads it only checks or words it, gives about zero, holds no value or is hidden, or a checked total would be none. *Tradeoff:* some cells more are told, such as a year read only by a heading. (2) While a binding stands, only results that rest on a bound cell, or may, are told; if none does, all are. (3) A hidden cell is told only where no shown one can be. (4) At most 1,000 are told, numbers first, and `more` counts the rest; `untold` counts those with no value held, or with a contact left out. (5) `allRead` is `false` where it can't be told which cells a formula reads: `INDIRECT` and its like, a table's column, a sum by a condition over fewer cells than it tests, and any function that isn't the program's own. *Tradeoff:* a function that Civicsmith doesn't know counts as one that may read any cell, so an add-in's harmless one makes `allRead` false and the grade `formula_unread`. (6) The other way, that the member who adds the workbook names the cells, was left: one more thing to ask.

The rest is in `docs/engineering/slices/port/owed/w13-case-evidence.md`, "Decided", and `bn-3.md` beside it.

**Left open.** `CreditedFor` tells an owner a word's id and not which document it is for (`2s39kf`): recommended for `slice/case-checks`, `{ attested, document }`. No test shows a timestamp that succeeds, a put-off one of a sealed document, a half-read text, a second archive copy, reach by an occurrence or a derived connection, `bytesOf` for a `container`, a second page of `readyEvidence`, nor `detail_unplaced`: the worlds have no service that answers.

Of a workbook, `more > 0` and `allRead: false` have no place yet in the type of a case (`slice/case-facts`), which is for whoever writes `slice/case-checks`. Lint has no finding that names a formula whose cells can't be told; its contract promises none.

**Known faults.** None.

**Notices.** Closes `n344h1a9j` (`slice/content`); `n6pntc9rk`, `nn4vka7ja`, `n5xgwc82b` (`substrate/analysis`); `nw38hr10m` (`intake/sources`); `nhg82s7ke`, `nqety7pt7` (`slice/case-preparation`). Met for this package alone, and left open for the others of the family: `n87qzr6va`.

Landed past, each on a package that this branch only uses, or that it starts beside, and none on what it changes:
- `slice/case-document`: `nv96jkexf`, in which words a side of a contradiction is stated.
- `slice/case-facts` `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`, `slice/case-judging` `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`, `slice/publication` `nh4r66rgp`, `nn0bvdwv0`, `tool/case-checker` `nht6agymd`: item 756, addresses and numbers, met here and still to be read for each of them.
- `substrate/datasets` `n8a1e7ft1`, the name of a workbook's sheet.
- `slice/question-keeping` `nhz76abt1`; `slice/contradiction` `njjmwtr9r`, `nwkk2zgnv`: what a finding's flag and `slice/reevaluation` are told.
- `slice/case-preparation` `n6h98r47s`, `n1psj4xka`: when its held case is void; it has no code yet.
- `slice/registers`, `slice/docket`, `slice/filings`, `slice/determinations`, `slice/network`, `slice/public-read`: jobs of their own.
- NEXT WORKER: bring this list up to a fresh `notices --below`, each by its id.

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
