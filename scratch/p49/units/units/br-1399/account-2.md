# Item 1399, builder 2, step S (head b6303c187c on claude/br-1399-b)

## Every place where a letter's words live, and how a quotation goes from it (read from the types and tables of slice/filings)
A quotation found becomes, as a version is kept, a hidden blank `quoted_a`...: slot `fill.quoted_a` of the version's act, a `FILL` row (`changed: [documents]`) and a `PASSAGE` row for each document. So the words in the slot `words` never hold it.
| Place | Holds the quotation as | Goes by |
|---|---|---|
| `words` slot of each version | `{{quoted_a}}` only | nothing to take |
| `words`, slot `fill.quoted_a`, every version | the words | `filingsExpunged` → `slotsDrawn("passage")` → `removeOne`; before the run `fillsHeld` already gives `null` |
| a value a member typed into a blank | the whole value, now a passage of the document | the same; the value goes whole |
| `words`, slot `file` of each approval, sent or not | within the file's text | `DRAWN` names the file by its version's fills; `restOf` keeps only what was printed beside |
| the letter's document as sent (intake) | typed or scanned | `PASSAGE` with `SENDING` → `leavable`, `leave`, `removePassage`; case `quoted-sent` |
| a letter recorded as sent later | the same | `followSending` |
| `MARK.sentence`, proposals' sentences | a digest of the sentence | `forgetSentences` |
| `STAY.sentence`, `missing` (new) | digest, and a figure | `forgetSentences`, new lines |
| `APPROVAL.fingerprint`, `print`, stamp's `sha256`; `SIGNATURE` | digests | `forgetDigests`, by `standsWhole`, which counts the hidden blanks |
| the bundle and its history, search | `…` | never there |
| page, `TextListed`, To-do, plans' `approvedAt` | read at once | `wordsGiven`, `isApprovalGood` |
| templates made from a letter | the member writes those words anew: a template has no cites | NOT covered (left-2) |
| counsel packets | no letter's words: none imports them | nothing |
| locked copies under a hold | as any filled passage | `take` with the hold's answer |
Who learns: the writer on the page (place and day), no To-do; whoever removes reads `lettersQuoting` first, of letters they see alone.

## What departs from the drawing
1. B-8: by Arch's confirmed word. What only a hidden paper moved is told to who approved it by nothing: not `basisMoved`, not `withheld`, and **the approved file stays on offer** (any other answer would tell). `movedBy` is `event_withdrawn` or null; the drawn `untold` is gone. The owners get a third code, `approved_rests_moved`. It goes to every owner who didn't approve the letter and by whose sight it moved, also where its writer is told too: whether another member sees a move can't be asked here.
2. The statement's own panel still says `withheld` where a hidden paper makes it unreadable to the call (the older rule, 7tkt9r). Not changed.
3. A quotation with words left out (`…`, `[sic]`) is found part by part, all in one document. Case of letters doesn't matter. What the version before quoted stays its document's though the next writer can't see it.
4. A quotation in a member's own filling of a blank takes the whole value along, as a changed passage does: no blank can stand within a value. So there "the words around it stay" doesn't hold.
5. What a quotation may be of: the documents that its sentence cites, the team's own letters sent among them, and a document that fills a blank of that sentence.
6. "We ask", "we hope" and the like count as saying that it is the writer's own view, so nothing is put before them.
7. `seems` goes by the claims of the team's own findings, not of another team's.
8. slice/case-judging's op is `sentenceSeems`; `newer` of a point is there only where it applies. `citedNow` stands in slice/filing-facts.
9. slice/filings depends on slice/case-judging now (it was a test dependency); the lockfile has that one move, by hand, and `--frozen-lockfile` passes.
10. filings is one commit, not one for each part: B-7, B-8, A-17 and B-3 meet in the same lines.
11. Part 1's answer on an edition that says "followed" is builder 1's.
Item 1402: nothing here rests on "never kept" or on printed addresses; `calledOutside` is untouched.

## Contract bytes
case-judging 95,491; filing-facts 55,312; filings 90,087; counsel-packets unchanged.

## Runs
Passed by `once`: case-judging `sentence-seems`; filing-facts `uncited`; filings `quoted`, `stays`, `opinion`, `quoted-sent`. One avoidable: `uncited` failed first, since I expected no fault for an opinion, which reading `checkSentences` would have shown. A second call on unchanged code was refused by the gate and ran nothing. biome reformatted two files after the first three filings files had passed (layout only), so the package check will run them again. origin/main isn't in.
