fl23-e2: once the document a sold standard was declared from is expunged, its text goes along whole in no other copy of it, but for one path through archives (below).
Branch claude/sm-23-e, pushed at ba3020c35; no pull request. origin/main merged in once first, without a conflict; main has moved since.
For the blind checker, as the task says: what comes after 1a0894bed, namely 1a26bd789, 5043789d3, and mine: the merge 13b0eb019 and ba3020c35.

DONE
- substrate/norms, src/marks.ts (new): from the declaring on it keeps, by document, the digest of its bytes, of each original it is a redacted copy of, of the archives it or those were cut from, of its text as read, and of each address. An expunging leaves them. Tables `text_mark` and `marked_to` (new tables, no change to an old one).
- `normsByDocument(norms, ctx, asked)` answers by them of documents, or of files by digest. The kept marks are used in the scheduler's call alone; no read answers one.
- A consumer, `norms-text-marks`, inside `normsFollowExpunged` (app/plane unchanged), brings the marks up to date at every firing.
- slice/case-checks: `sourceOf`, the look by capture, `receiptsAt`, `removedElsewhere` and `heldStandard` are gone; src/unfree.ts asks `normsByDocument` alone. Its start gives norms the digest of a text as read.
- Tests: in documents.cases.ts one case, after the expunging: the same bytes, another redacted copy of the original, the same text laid out otherwise, another edition at the address, and one unrelated text that travels. In norms' reads.cases.ts one: a text read only after the declaring is known once expunged (it alone proves the consumer). One assertion turned round on purpose in moved.cases.ts: an expunging of the standard's document voids no prepared case now, since nothing in how the others travel changes.
- Checked: `pnpm check` of substrate/norms with slice/case-checks passed (the first run failed: Node can't read `for (const of of`; renamed); slice/case-judging was already passed; `pnpm typecheck` passed; biome clean; package-keys --check passed; `merged --dry-run` raises no notice.
- Contracts: substrate/norms 98,913 bytes (99,266 before), slice/case-checks 97,844.

OPEN: A LEAK THIS UNIT COULD NOT MEND
- An archive that holds the same text in a file of OTHER bytes goes along whole with another of its files. `ContainerCarried` of slice/renditions names the archive's digest and not the documents its files are held as, and no handle slice/case-checks has tells them. Archives that hold the same bytes are held back. Read in the contracts, not run. Flaw notice n45k6r0ge on slice/renditions. It breaks z2ae71 in that case, and `canon notices --below` now names it as in the way of landing: the coordinator decides whether slice/renditions is mended first.

CONTRACT CHANGES
- substrate/norms: `normsByDocument` takes what is asked and answers `TextIn` (id, kind, `by`, `stands`); user slice/case-checks. New: `TextIn`, `TextsRead`, `registerTextsRead`. `normsFollowExpunged` registers a second consumer; user app/plane, nothing to do. About 55 other comments say the same in fewer words; some impl imports became `import * as`. The checker should read those shortenings against the old words (V7 was such a loss).
- slice/case-checks: comments of `startCaseChecks` (one slot more) and `MovedCause.standard_changed` (an expunging is no cause).
- Must act: none; on owed/fl23-e2.md. In owed/fl23-e.md the section "Open, and in the way of landing" is out, and what no longer holds is corrected.

NOTICES: raised n45k6r0ge. Unchanged: nnp66pceb open for its first part; n43xr942b to be closed by the pull request; nxh1d8dm8, njtd3tgv7 not touched, as left.md says.

DECIDED, EACH WITH ITS TRADEOFF
- A slot filled by slice/case-checks, since norms stand on no package that reads text and app/plane was not to change. Tradeoff: a program without slice/case-checks knows no document by its text.
- Marks are written with the declaration, then at each firing, 200 documents at a time. Tradeoff: what comes in or is read after the declaring is kept from the next firing that reaches it (the first, up to 200 documents), so an expunging before that misses it; every firing reads a receipt or two of each norm's document.
- Two texts are the same by letters and numerals in one case, pictures' words left out. Tradeoff: two that differ in signs alone count as one, which holds back more.
- Addresses kept as digests, so that one cut back for its words isn't kept (pv4be6).
- The archive's digest is kept too, beyond what the task lists: else the archive goes along whole with another of its files.
- Export class administrators_only: the marks tell that bytes removed as confidential are held elsewhere. Tradeoff: a copy without administrators' rows loses those of documents expunged.
- Composing a case reads each document's text once more where a standard's text is known. Not measured.
- By bytes, original or text a copy is cited as that standard though its document is gone; before it was "undetermined".

A POSSIBLE QUESTION FOR BOB, built by the session's decision: `whenExpunged` of kernel/passages says that a package's removal takes out "each id that is a digest of" the document; norms now keeps digests of it after an expunging, on every ground (d5kpaf). Recommendation: keep them, as built, and have that comment name the exception.
