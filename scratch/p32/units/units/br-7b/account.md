# br-7b (unit 7b), account, 27 December 2026
Commits on claude/br-7b over 7a-2: the code; the paper and owed/br-7b.md; three merges of origin/claude/br-7a2 (last head taken: eebe3956c). Conflict each time in one line of slice/citing CLAUDE.md: theirs taken, without "the form of a conclusion still has the field, written `null`".
Decided in building:
- An answer kept before is taken out by its name in readHeld (question-keeping src/document.ts), the one reader of held.json, not by listing the fields known: a list would have to be kept in step with ConclusionMade, and would write absent fields as undefined. §5 of the paper now says so.
- One assertion more than the paper asked for (it said none): writing.cases.ts keeps a conclusion with an answer and reads it without. Nothing else proves that promise.
- owed/br-7b.md is there for "Must act: none": without it the merge raises three contract notices for nothing (canon merged --dry-run). The point in owed/br-7a2.md that 7b now meets is out.
- `withheld` leaves the vocabulary of slice/question-reading: the answer alone used it there.
- slice/basis: src/office.ts and its section of the contract out; grading, versions, digests and document untouched.
Tests: pnpm check of the five packages passed with c6effad61 in (check3.log); eebe3956c after it only formats a file of ui/question; typecheck of all that rests on slice/basis passed (users2.log).
