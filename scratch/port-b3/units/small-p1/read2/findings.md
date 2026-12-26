# flb2-p1, second blind reading (f7515b214 against claude/sm-b3-k)

## 1. The note on a period's bound comes back after a later reading filled it and a member emptied it
- Where: packages/substrate/contracts/src/removed.ts:123 (`keepBoundNotes`), read by `boundRemoved` (:98) through `periodSeen` (src/period.ts:134-138).
- What: the end is read in the letter's old file (v1). The file gives way: told, right. Ann reads the copy (v2, clause 1), `setPeriod` end from v2: the end stands, no note. This act leaves the mark of v1 in `removed_note`. Ann then sets the end to not stated. Her answer, and every read by whoever sees the letter, is `{ stated: "withheld", removed: [letter, day] }` again, though what is missing now is what Ann took away and nothing that went. The same after a third fill and emptying: the mark never goes, so for them the bound can never again read "not stated" (dwgb6w).
- Broken: a single field's note goes once it is filled (tnxf4b as put in the task); packages/substrate/contracts/CLAUDE.md "until a later reading states it". The contract's `PeriodBound` words ("until a clause the caller may see states the bound") say the same. The words of `removedNotes` ("if that is taken away later, the note is there again") fit a filling that itself went, not a member's own emptying; its owner may want to say so.
- What holds elsewhere: a facet (judgments) and a definition's basis (calendar) are noted on their own version, so there the note does not come back.
- How sure: run (throwaway case, removed).
- Kind: somebody told wrongly. No leak: only who sees the letter is told.
- Smallest mend: in `keepBoundNotes`, where the bound being replaced is stated by a clause that still stands (its file has not given way), remove the marks of that contract and field in the same transaction. Mind: a member who may not see the filling clause's document was still rightly told until then; dropping the marks tells them "not stated" from the emptying on. If that must hold too, the mark has to be kept for them alone (a second mark that says by which document the bound was filled, asked at the read).

## 2. Whoever may not see the letter sees a proceeding's number and description vanish the moment its file gives way
- Where: packages/substrate/judgments/src/proceedings.ts:104-109 (`facetFrom`): `number` and `description` are given to every caller while the caption stands, whether or not they see its document, and emptied for every caller by `isGone`.
- What: caption in a letter limited to Ann's project; Bo reads "Marlow County Court, Sealed 7, The harbour pilot's sealed suit", caption `null`. The file gives way: Bo reads "Marlow County Court", number and description empty, `removed: []`. So Bo's answer changes at that instant, also in `proceedingsHeld`, `readJudgment` and on the page of ui/subjects, and Bo isn't told why.
- Broken: "to anybody else the answer is as if the fact had never been entered, and nothing they read changes when it goes" (3d7khy, 8vc2p7): before, the answer was not as if never entered; at the going, it changes.
- How sure: read, and the package's own case (test/workers/proceedings.cases.ts, `untold`) asserts the after-state for Bo.
- Kind: leak, small (that something went and when, not from what). The same already held for a document expunged whole, and the file's head states it as chosen; this change extends it to files.
- Smallest mend: withhold number and description with the caption from whoever doesn't see its document, from the start (p80hn5). That changes an answer that stands today, so it is for whoever holds the contract to decide.

## 3. calendar's CLAUDE.md states another rule than the code
- Where: packages/substrate/calendar/CLAUDE.md, "A file that gave way": the note on a body's recurrences is told "in the whole team's sight only where the whole team may see the letter". The contract (`ExpectedMeetings.removed`) and src/recurrences.ts (`team === null ? ... : []`) never tell it in the team's sight.
- How sure: read. Kind: neither. Smallest mend: the sentence says "and never in the whole team's sight".

## Walked and clean
File gone once and twice, under a hold and after, then the letter expunged: definitions, recurrences, raised days, excused stages, versions, clauses, joins, the contract without a record. Acts that wait (judged again by the live version). Search in contracts and calendar (found by what is left; untold; outsiders unchanged). `amendedBy` of a text read again. File references and history of a contract's bundle. A copy put back (by reading). ui/subjects: the list and page of a proceeding, and a flow's basis, draw only what the answer's `removed` gives. Bounds overwritten by a member who doesn't see the letter: the note stays for who does.
Not run: a copy put back; one call with two passages (followed by reading only).
