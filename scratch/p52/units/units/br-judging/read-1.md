# br-judging: first reading, 1 January 2027, of 5de4f26e26 and of docket.ts in 13156572a3
**docket.ts:** both sides stand whole: kind, `filedAs`, `isOut`. Nothing to mend.

## 1. Who is told the word
| Reader | Word told | Why it is right |
|---|---|---|
| owner who sees all, by their check | yes | it stands in the case's own words |
| owner who doesn't see a document that has it, by their check | yes | judged over the case's text alone (`checkCaseDocument`); the sentence says "in nothing cited here", never that the team holds none |
| other member, owner too, by the draft's copy | of a sentence, which they read there whole; of an outcome or an act not | |
| outside reader, and the exported file | no | may be covered |
| public | no fault is ever shown on a published page; a refused publication tells its owner | |
| checker's output | yes | stands in the published case |
That there is or isn't such a fault was told before too; the word adds nothing on a hidden paper. New case: review-copies word-told (owner, member, stranger, file, with the word covered in the text).

## 2. The day: what was wrong, and is mended
- **Weighs: hang.** `DAY_BELOW` (stated.ts) took cubic time over a run of empty lines in a paper: a few thousand would have stopped the program and the checker. Now one look at each such number.
- Wrong day in a sentence's judge: "page 2 May 3, 2026" was read as 2 May, and 3 May 2026 was lost (older than this branch).
- Right day lost: "Page 2 of May 3, 2026", "Resolution 12 of May 3, 2026" in the documents' reader; "3rd day of May, 2026" in the sentences' (both older).
- Wrong day without "of": "Resolution No 3 May" (no stop), "Issue 3", "AB 3", "Form 3", "Local Law 3", "Route 3" and more names; codes "CMS 2026-3 May", "R-3 May"; "Items 2, 3 May 2026".
- Held by the new cases as they should be: all nine of the task's examples. "Date of issue 3 May 2026", "Court of Appeals 3 May 2026" and "1 April 2026-3 May 2026" stay days.
Others who use the reader: as design.md says; each takes `null`. An entry already read comes out otherwise only where a thing's number was its day.

## 3. Open words refused at saving
`termStands` evens out case, spacing, marks, soft and line-end hyphens, and is the check's own; any language. It is held against the rule's words as joined from all documents. Cut copies aren't judged. The member can always go on: copy from the words shown, or take the piece out. A copy drawn before the rule's text was corrected refuses by the old words until it is drawn again.
Mended: the check's list told a member to "take out" a piece that was set beside what was done, which the draft doesn't hold; it now names the page of the act (`screen.case.piece-not-in-rule`).

## 4. Older cases
Searched all packages for a number before a month, for `rule_words_differ` and for `sentence_fact_not_cited`: none rests on a changed reading beyond the two that the writer mended.

## Left as they are
"Date of order 3 May 2026", "Department of Buildings 3 May 2026", "Invoice 3 May 2026": no day, since it may be a number. A number after a name that no list has ("Bus 3 May 2026") is still a day.
Commit: 6918570349b2d5e016107bf47fe178233728edfc
