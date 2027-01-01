# Walk 2, findings (copies `undo` and `undo-2`, b5c490602a, 1 January 2027)

**WEIGHT 1: one.** 2-9 (the public page says at the accused office's act that what came of it is not stated, when the case states that the office undid it).

Nothing undone was told anywhere as the rule followed, no edition changed or went, and nobody outside the project learned anything. What 1 found already isn't told again.

## 2-1. Find in this: the day of a document can't be recorded unless it is cited for some open question, and the case's own question isn't offered. Weight 3
Ann, the document's "Find in this", 14 December 2026, "Record a dated fact", Issued: "Choose a question above first. A date is taken from a document only for a question that cites it." The list has two open questions, both of another project; the one this case rests on is concluded and not offered. With one of them chosen: "Refused. No member has cited or asked for this document, so no dates are taken from it. Cite it first." So by this page she would have to cite the cancellation for a question it has nothing to do with. Timeline does the same without any question, and nothing on Find in this or the document leads there.

## 2-2. Matter: what has to be recorded first is said, not where. Weight 3
"first record from that document who wrote, sent or signed it, and on what day." Neither Matter's form nor the document's page leads to the Timeline of the office; the document has "Say who issued this document", which reads as just that and isn't what counts. The way: People, the Harbour Master, the fold "Follow from here", Timeline, "Record an event", then "Add who took part". Beside it: the one source offered for "Wrote it" is the passage that gave the day ("14 December 2026"), which names nobody; taken without a word.

## 2-3. Case, Docket: a member's links to an edition lead nowhere. Weight 2
Ann, Case, "Drafts and cases": "Edition 2" leads to `/public/cases/CASE-2027-jdqtyohoqrnl0k3m/2`: "Can't open this. This address leads nowhere, or to something you can't see." So "Edition 1". The public page's own address is `/public/cases/<case>/editions/2`. Cause, read: `packages/ui/case/src/parts.ts:67`, `publicCase`, used with an edition in the ceremony, its notices, the docket's signing and the review copy too; the two lists (Case, Docket) were seen with such addresses, and the one of Case was pressed.

## 2-4. Matter and Case: a cure that the team sees as standing is left out of the case, and nothing a member can read says why or how to mend it; once for good. Weight 2
Matter says of the link "The case then brings the office's document and says that the act was undone". The draft of edition 3 said nothing of it, and its page (Case) never told that the outcome was left out: under "What it still needs" stands only, of the sentence that cites it, "A sentence states a fact and cites nothing that shows it: nothing at all, something that isn't there, or only what a member wrote." Only the ceremony's page has a line, naming the outcome by 64 letters and digits ("d1f07e69478e…") and giving seven causes joined by "or". Two causes, one behind the other:
- **The copy wasn't vouched for.** A fetched page is held until a member vouches for it. Matter took it, Timeline took it, and both counted it. Nobody is told that the case won't.
- **The day had first been read from the wrong line.** Timeline offered "Read the day from this passage" under the passage Ann had chosen, "I cancel contract No. 2026-14 …". She read it (14 December 2026, Issued); it was taken, with "it can't be told from the words cited whether they give this day". She then read it once more from the line "14 December 2026", and the event rests on that one. The cure is dated by the first all the same, so the case has no words that give the day (`slice/breach-effects/src/undoing.ts` `madeOn` takes the first of equal days, and passes one whose `inText` is not known; `slice/success-records/src/undone.ts` `undoingIn` then wants words that give the day alone). A date once read can't be taken back on any screen, so for this copy the undoing can never go into a case. The way round that was found: bring the same page in a second time, and do all of it again.

## 2-5. Case: the words carried with an outcome are judged by the quotation rule without the day of the cancellation counting, and the refusal doesn't say that it is of them. Weight 2
Ann carried the cure with "The Harbour Master canceled the contract on 14 December 2026, by a notice on the Harbour Office's page." Case, "What it still needs": "A quotation, date, figure or name in a sentence is in nothing it cites." Of every other such line the sentence is named with a link ("What has changed · Sentence 1"); of this one nothing is named. All of it is true, and Matter itself says "Its own document is dated December 14, 2026"; only the cancelling line counts as cited, not the one that gives the day, nor who signed. It went only with words of no day and no name ("The office canceled the contract itself, three months after signing it."), found by trying. To change them she has to go back to Matter, take it back, carry it anew, and cite the new one in the draft in place of the old.

## 2-6. Case: an outcome that waits is told of nowhere on the draft, and named by its id once cited. Weight 3
Matter: "It waits for the next edition of a published case, where an owner decides." Neither the draft of edition 3, nor its "What it still needs", nor any owner's queue says that one waits. It goes in by itself once an edition has the rule (the document came among "Documents it carries": "It shows that the office undid the act: P.E.B.L. § 21"). Cited by a sentence it reads "Rests on An outcome · 39f1901b060a9c77105ec7d90d243895d3f19856661c852e17dd10bb17064546". And among the documents it, and the minutes, are "a document", with no name or address, under a button to look through it for homes.

## 2-7. Case: each opening and each save of the draft of a later edition takes 20 to 27 seconds here. Weight 3
The sentence just saved isn't seen for as long, and "Nobody has written this yet" stands in its place; it is easily written twice. Measured beside one other walker's copy, on four processors; walk 1 saw 3 seconds of it (1-9). Most of it goes by without an answer to the page's other questions.

## 2-8. Case: nobody is told which word of theirs they are asked about again. Weight 3
"Somebody has to be asked again how the case names them. A member's word for a document", five times, and under "How members are named" five rows "A member's word for a document · Yours · As the team · As in edition 2, until they choose for this one", which reads as if nothing were wanted. None says which document.

## 2-9. [notice nx139b0s0] Public page, edition 3: at the act it says "What came of it is not stated.", though the case states that the office undid it. WEIGHT 1 (untrue, of an office, in public)
Somebody, `/public/cases/CASE-2027-jdqtyohoqrnl0k3m`. Where the Harbour Master stands accused, twice: in Finding 1, "On the vote before the contract was signed: the rule was not followed. … Effect: not stated", and under "The acts set beside rules": "What came of it is not stated." (picture `undo-2/6-what-came.png`). The signed text of the same edition has under the heading "What came of it": "The office undid the act: …", "The office's own document of 2026-12-14, by the team's word, says: … I cancel contract No. 2026-14 with Dray and Sons." On the page this stands only inside a fold far below, "More of what the case states", "Outcomes", with no link from the act to it. As the page opens, the words "undid" and "undone" are nowhere on it; the cancellation is told by the one sentence that Ann happened to write under what has changed. A team that writes none there tells the public of a breach, and that nothing is stated of what came of it.

## 2-10. Public docket: two newer editions, and "Nothing has been added since it was published." Weight 2
Somebody, `/public/cases/<case>/docket`, after edition 2 and again after edition 3: "Everything that happened to this case after it was published: each new edition, response and withdrawal, dated and signed." and below it "Nothing has been added since it was published." An owner's queue says "Edition 2 was published, and the docket doesn't say yet what changed", so it waits for a member; the public is told that there is nothing. The page of edition 1 says the same under "Corrections and withdrawals", below "There is a newer edition: Edition 3".

## 2-11. Public page: the office's own document is "A document with no title". Weight 4
So is the minutes' page. Its address stands only further below, at the document.

## 2-12. Project, Case, Publish: a case of which every edition is withdrawn stands there as published, without a word of it. Weight 2
Ann, after both withdrawals. The project's page and its dashboard: "The contract for the decking · Distributed · Reached" (picture `undo-2/8-project.png`). "Drafts and cases": "Published · Edition 3", and under "Published cases" the title alone. The draft's own page, the ceremony's and the review copy's: no word. The docket, the question ("Edition 3 · This edition was withdrawn."), Matter, and all of the public's pages say it at once.

## 2-13. Public: the complete edition, downloaded after the withdrawal, doesn't say that it is withdrawn. Weight 2
`/public/cases/<case>/editions/3/complete`, linked from the withdrawn edition's page, is a whole page of its own for handing on. It names neither the withdrawal nor the docket where a reader could ask. Its signed text can't change; but the address is the team's own, and is served anew each time. (`66req8`: "readable, under a stamp linked to the notice".) Whether a stamp belongs on it is for who knows what the file is for.

## 2-14. Matter: withdrawing the FIRST edition alone undoes the team's outcome, though two later editions with the same finding stand; and it then says that the evidence doesn't show it. Weight 2
Ann withdrew edition 1 at 3:31 "since a newer edition names the rule". The act's history: "Undetermined from January 1, 2027 at 3:31 AM. A published edition it rests on was withdrawn." Editions 2 and 3 were withdrawn only at 3:33 and said "not followed" all the while. The act rests on the finding "as edition 1 of a published case has it", and nothing moves it to the newer edition (see 1-10). What the office undid then reads: "This link no longer counts. The evidence doesn't show now that the rule wasn't followed by this act." The evidence is as it was; the finding was withdrawn. The first line of the page says the right reason.

## 2-15. Ending a cure that a published edition states: nobody is told that the edition says otherwise now. Weight 3
Ann ended the link ("The cancellation was itself taken back, we were told."). The public pages stayed the same letter for letter, as they should. But nothing on Matter, in Ann's or Ben's queue, on the draft or under "What the public docket still owes" says that edition 3 states an undoing that the team no longer stands by. Seen only after the case was withdrawn; with a standing edition not tried.

## 2-16. Docket: the other owner isn't told that the case was withdrawn. Weight 3
One owner's signature is enough (`4b2epr`), though publishing asked both. Sol's queue has nothing of either withdrawal; only Ann, whose act it was to set the rule beside the signing, has an item that follows from it.

## 2-17. Docket: what is signed is shown as the program writes it. Weight 4
"The entry, whole: {"body":{"kind":"withdrawal","reason":"It doesn't name the rule, and a newer edition does.","shelf":"listed"},"case":…,"edition":{"through":3},"entry":2,…}". And twice on one form, of the name: "The public docket gives your key and not your name.", then "Your key signs it, under your name." The first is so: the docket says "signed by an owner".

## 2-18. Timeline: "Undetermined, because it can't be told yet how this was established" beside the event for as long as was looked (40 minutes), for everybody. Weight 3
An event recorded from the office's own page, with its day and its author. "Yet" says that it will pass. Cause not looked for.

## 2-19. Matter: "As a case would publish it" says nothing of the undoing, before or after it was carried. Weight 3
It gives "What came of it: No harm is recorded, which doesn't say that there was none." A case does publish the undoing.
