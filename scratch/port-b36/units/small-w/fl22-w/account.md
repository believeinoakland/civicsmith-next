fl22-w: the flaw n8k331wqm is mended in slice/case-document. Commit c9f8873ce on claude/sm-22-w, not pushed, no pull request, no blind check yet.

THE TASK'S PREMISE WAS PARTLY WRONG
- The notice says that nothing in the document or its fixed words says how deep contradictions were looked for. The fixed word
  `contradiction.one_level` already said it on main, in the signed page and the complete edition, with none disclosed too. It has a test.
- What was still wrong: it says "each finding", and both forms print the findings beneath the case's own as well. What those rest on is never
  looked through (conflictsToDisclose is asked only for the findings put forward), so the sentence was false exactly where a finding stands beneath.

DONE
- `contradiction.one_level` now begins: "This reaches one level: what each finding this case puts forward claims, ..."; the rest is unchanged.
- New `contradiction.beneath`, after it and before the list or the "none", only where a finding stands beneath: "This case also holds findings that those it
  puts forward rest on: {findings}. What these rest on in their turn was not looked through for contradictions, so there may be some that are not
  listed here."
- Both forms (case.md and the complete edition) are made by the one section, so both have it. The package makes no other form.
- One test added, in test/edition.test.ts: both forms, with contradictions listed, with none, and with nothing beneath.
- Checks: `pnpm check packages/slice/case-document` passes, 0 failed. Biome is clean. edge/words and tool/case-checker type-check; their tests
  were not run, nor any other user's type-check. ci does those.

CONTRACT CHANGES (74,177 to 74,765 bytes)
- `FixedWordKey`: `contradiction.beneath` added. No other package uses the item, and edge/words needs no word (it lists the type as a quote).
- `CaseDocument.contradictions`: a comment only. Users: edge/words, tool/case-checker, ui/published and 12 slices; none must act.
- `canon merged --dry-run`: the merge would raise no contract notice.
- slice/case-checks and slice/case-signing have nothing new to hand over; the owed page says so under "Must act".

NOTICES
- Taken: n8k331wqm. It is still open: close it with the pull request (`canon notices-done n8k331wqm --by <pr>`).
- Raised: ntwvbw1v6, a flaw on ui/published `publishedCase`. The public page and the review copy say nothing of how far was looked where no
  contradiction is disclosed (bas156 asks for it), and don't say which findings are meant where they do. It is on none of this unit's packages.

TECHNICAL DECISIONS
1. No new field and no fact asked of whoever drafts: a finding of `chain` that isn't in `findings` stands beneath, so a checker tells it from the file
   alone. Tradeoff: a checker must compare the two lists.
2. `one_level` stays where nothing is beneath, though the task says to say nothing there: g2hjvc asks for it without condition. Only the new sentence
   is silent there. Tradeoff: two sentences where one could do.
3. The findings beneath are named. Tradeoff: a long line in a case with many.
4. A thing that a finding beneath and one of the case's own both rest on directly was looked through, and the sentence doesn't say so. Tradeoff: it
   claims a little less than was done.
5. The format stays at version 1: by the contract a version is open until its first case is signed.

THE LIKE, LOOKED FOR
- By reading the page's fixed words and sections. What was searched, figures, withdrawn money facts, rows not looked for again and readings left out
  each say what was not covered. An empty section says "This case states nothing here", which claims no search. Responses are the docket's and stand
  nowhere in the document. No other sentence was needed in this package.

QUESTION FOR BOB: none raised
- The task asked for one with three options. The settled entry g2hjvc ("The disclosure reaches one level ... It says so") already rules out two of them:
  searching every finding of the chain, and saying nothing. The root CLAUDE.md forbids a question that the canon settles. None of the answered
  questions in the viewer bears on it.
- Only the wording is left, and is the session's, as `one_level`'s was (item 372). If the coordinator wants his word on it, the exact sentence is above.

PAGE: /home/user/sm-22-w/docs/engineering/slices/port/owed/fl22-w.md
