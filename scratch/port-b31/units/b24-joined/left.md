# Left
- Built: commits 1 and 2 of paper-read.md, mended by the first reader (read-1.md), on claude/sm-b24-joined, on sm-b24-twice and br-case-holds (b11bfeecbc).
- Not built, as paper-read.md says: commit 3 (measured duties), point 3.8 (recorded changes by all keys), the sentence on the parting form.
- Raised already: notice-measured.md, notice-reason.md, notice-aliases.md. Still to raise: notice-met-by-joined.md, notice-explore.md.
- claude/sm-b24-figures also edits substrate/obligations; here its lines on a duty's amount aren't touched.
## To run
- substrate/time, substrate/obligations, substrate/obligation-forms, substrate/datasets (reads `standsOn`), edge/words (whole suites, once, with the landing)
- Ran here, once each, both passed: time test/ids-seen, obligations test/joined. Types pass: time, obligations, obligation-forms. biome ci: 0 errors. Key lists: as the canon says.
- After the reader's mends each of the two files ran once more and passed (2 and 9 cases). Then one filter in time/src/ids-seen.ts was narrowed (papers read anew alone); its file was not run again and runs with the suite. occurrence-at, matched and the match cases of obligations run the changed `triggerNamed`.
- No run was needless.
- Second reader (read-2.md): both files ran once more after the last mend and passed (2 and 10 cases). Still to raise too: notice-split.md.
