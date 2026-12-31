# Blind read of 956 at b768830bc

Order of work: the table and findings 1-4 were settled before the pull request's text was read. The unit's page was opened in the same command as the last check of the code, before this file was written; none of 1-4 comes from it. No read956*.md and nothing of p19/small-made was read.

## Table (norm on X, who is asked)

F = a register's file, K/K2 = kept parts of it, D = document of F's bytes, A = archive or page with F in it, R = redacted copy of D, A' = redacted copy of A.

| norm on | asked | asked for by the promise | code | how |
|---|---|---|---|---|
| D, a place | another D | same place | same place | suite row, read |
| D | K, rows of K | whole | whole (K of F, F same D) | suite row, read |
| K, one line | rows of K | that line | that line | suite row, read |
| K, one line | D, A it was read from | whole | whole | suite row, read |
| K | K2 of the same F | open | open | read |
| A, or an A nobody opened that rows were read from | K, D | whole | whole | suite row, read |
| a file beside F in A | K, D | open | open | suite row, read |
| R | K, D / D → R | whole | whole | read; second by run |
| A' | F in A | whole | whole (up, alike) | read |
| F' covered in A' | K of F in A | whole, may be it | whole (`coveredIn`) | read |
| own copy that took K's place | rows | whole | whole | read |
| D gone, norm on D | D come again; R | same place; whole | same place; whole | run |
| D gone, norm on D come again (D2) | R | whole | **open** | run, finding 1 |
| R | D2 | whole | whole | run (so 1 is one-sided) |
| page A, held, F only its part, never a document | F come in by itself | whole | whole | run |
| the same, A expunged before F came | F | whole ("held or expunged") | **open** | run, finding 2 |
| any, middle one purged | the rest | contract: not known | open | read, contract says so |
| copy put back, key and rows | as before | as before | as before | suite row, read |
| rows without their key | closed | closed | `isLost` closes all | suite row, read |
| hidden or limited holder | as an open one | same | same: no sight applied | read |
| nothing kept anywhere | open | open, nothing read | | read |

Nobody else works out this question: the other users of `holdersOf`/`madeFrom`/`tiesOf` ask who holds bytes, what goes with an expunging, or what an archive is. `substrate/norms/src/marks.ts` has ties of its own for what a case may publish: another question, not changed here.

## Findings

1. **A standard removed and brought in again leaves its earlier redacted copy open.** `packages/intake/text/src/line.ts:115-128` (`leftOf`): a mark leads on to a register's file alone, never to a held document of that file. Somebody brings in standard O, a redacted copy R is made, O is expunged, the same file comes again as O2 and the entry is recorded on O2: the assistant reads R whole. Asked the other way (entry on R, O2 asked) it is closed. Promise: 5cajqx, "in every document made from it". Run (`norm O2 ask R: open`, `norm R ask O2: whole`). Not new: main opens R always; the contract and the pull request's "Left open" say it. "What can't be known" is the wrong reason though: the copy has all it needs. Mend: resolve a mark to held documents as `filesRead` does for register files (mark the digests of held documents once in a call, only where rows of `gone_line` are met, or a keyed column looked up at arrival). `wholeOf` then sees O2 too; today the daily look takes O's rows away while O2, of the same file, is held (read; without effect until this is mended).

2. **A page expunged before one of its files came in by itself no longer closes that file.** `packages/intake/text/src/line.ts:296-323` (`leaveLine`) writes only the parts that are held documents (`partsNamed`) or that a register read; `gathering/src/pages.ts:198` names pictures, sheets and the like that never became documents. Entry on page P whose picture has the standard; P is expunged; the picture is brought in: open to everybody. With P still held it is closed. So also for a register's file that a page names and that is read from elsewhere, not from that page. Promise: the contract's "All this holds once any of them is expunged". Run with the part's name written straight into `named`; for the register's file by reading. New promise, main was open too. Mend: have `leaveLine` write the mark of each file the page names (one read of `named` by document), or say in the contract that such files are not known again. Neither the contract nor the description says it.

3. **The digest reaches further than the reading it rests on.** `line.ts:299-323` writes for every expunged document, whether or not a kept text is anywhere near: the rows stay while anything in its line is held. A picture removed as confidential from a held page keeps its keyed digest and its tie for years with no standard in sight. Item 936 speaks of "ties by which a removed document was a copy of a kept standard" and calls them "ids alone". Read. New. Mend: none in code if a text declared later must still reach past the gap (the contract promises that); then the item must say "every expunged document whose line is still held", and 936's "ids alone" must be put right.

4. **The daily look reads each gone document by itself, every day, in one transaction.** `line.ts:337-350`, `176-183` (`wholeOf` reads one at a time). Run, without registers: 377 queries for 20 gone, 747 for 40, so about 19 each: linear, about 190,000 for 10,000. Low; no wrong answer. Mend: `line.read(gone)` before the loop, and read each step of `wholeOf` together.

5. **The description does not say what was asked of it for the digest.** Item text (4) of "Technical decisions" gives Arch #16's reading "for the ties" alone and rests the digest on item 925 "within item 936". It does not say that keeping the digest is a reading by Arch #17 that Bob may overturn, nor give the five conditions. What an administrator could find out it does say. Mend: one sentence there, and the same beneath item 936.

## The five conditions on the keyed digest

1. Only for a file that a tie stands on, and goes with it: **holds by the letter** (it is a row beside the ties and `dropMark` takes both), with finding 3 on how wide that is, and one case more: a lone document from which a text was declared keeps its digest with no other document tied, for as long as the norm asks.
2. Nothing shows it or says whether it matches: **holds for every read, search, refusal, log and error looked at** (`Line` alone opens the rows; export readings say `SAYS_NOTHING`). By effect a match can be told: whoever brings the removed file in again finds it closed to the assistant though nobody declared anything from it. That is what the digest is for; the item should say so.
3. Never leaves in a case, a rendition or an export for others: **holds** (both tables `administrators_only`; no package but `intake/text` names them; only a team's own copy carries them).
4. Without the key it can't be told, and the text stays inside: **holds** (`isLost`; wherever any text is kept every document is kept whole).
5. The contract says plainly what an administrator who opens a copy could find out: **holds** (`keptFrom`: which removed documents were copies of which, and whether a file at hand was one). "Those removed as confidential among them" stands in `sealing.ts` and the description, not in the contract: add it.

In the description as a reading by Arch #17 that Bob may overturn: **no** (finding 5).

## tiesKept

A tie still needed stays: by a held document, or by a norm asked by the gone id. The look is one transaction, so nothing stands halfway. Between two looks a tie stays at most a day too long (said). First look at once, then each day. Rows under a lost key are never taken away and keep everything closed.

## Cost of keptFrom

Run in `intake/text` without registers: 201 files of an archive with a redacted copy, 22 queries in all (101 files: 12); 200 unrelated documents, 802 queries, 30 ms: 4 each, linear; reckoned about 10 each with registers, so some 10,000 for a list of 1,000. A register of 10,000 rows: the answer is kept by the kept file's document, so one line is read whatever the rows. No square found; the queries of `filesRead` go by indexes.

## Tradeoffs judged

(1), (2), (5), (6), (7) of the description and the page stand by the contracts. (4): findings 3 and 5. "Left open", second half: finding 1. Not said anywhere: finding 2. The measure of 20,000 files was taken before the last two mends, as the description says; mine above agree in kind.

Main today: same bytes only, and archives by `holdersOf`; nothing found that main closes and this opens but two pages that share one file, which is meant.
