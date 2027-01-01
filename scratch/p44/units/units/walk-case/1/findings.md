# Walk 1, findings (copy `case`, b5c490602a, 1 January 2027)

**WEIGHT 1: one.** 1-14 (Case: no paper that a member was handed can be published, and no screen says how; it stops a case). Gone round by a way that only the code showed. Nothing untrue was said of an office that the papers don't bear, no member was named in public, and nothing of Gil's was told.

## 1-1. Matter: a second certificate that says the same of one day less undoes the first, and can't be left out. Weight 2
Who/where: Ann and Ben, Matter, "Did the Selectboard approve the contract … before it was signed?". The question read "No" by `certificate-2026-09-02.docx` ("No vote was taken.", dated 2 September). Then the clerk's fuller certificate, `clerks-certificate.pdf`: "From 1 May 2017 to 1 September 2026 no vote was taken.", dated 14 December, vouched for by both. The outcome fell from **Not followed** to **Undetermined**: "because it shows this for another day than the one asked for, or not for every day asked for, and it may have been done on a day it doesn't speak of". Nothing in the second paper speaks against the first. The same with a third, "No vote was taken before 1 September 2026."
No way out is offered: "Leave this out" → "It says nothing of what is asked" → "Civicsmith looks for this in the document. If it is there, the document can't be left out for this reason"; the other two reasons ("another act", "isn't the kind") would be untrue. What works is a lever meant for something else: whoever said who gave the paper takes that back.
Cause, read: `found/rule-questions/src/silence.ts`, `silenceOf`: a keeper's writing that falls short of the last day goes to `gave` with `aside: false`, and holds the answer open though another (`kept`) shows every day.

## 1-2. Matter: "before 1 September 2026" and "to 1 September 2026" still don't count for a signing on 1 September, and the reason doesn't say which day lacks. Weight 3
Both, dated in December and vouched for, give the sentence quoted in 1-1. The question on the same screen asks "before it was signed", so a clerk who answers it in its own words isn't counted. It is on purpose (`found/rule-questions/test/bounded.test.ts`, `WITHOUT`: a vote on the very day, before the signing, isn't denied), and only "before <a later day>" was built, not "before <the act's day>". So not untrue: but the member isn't told that the one day lacking is 1 September, nor that "on or before 1 September" or "up to and including" would do, which is what to ask the clerk for. The coordinator took it as built; please settle which is meant.

## 1-3. Matter and Document: the second member is sent to a page that doesn't show what they are to check. Weight 2
Matter, beside the paper, to Ben: "Another member's look is wanted here. Open the paper first. Its own page shows how it came in, and what was written of it then." Ann had added `clerk-before.docx` as "I was handed it", "Who or where it came from: the Town Clerk's office", "Who has held it since: only me". The document's page shows neither: "Came in on January 1, 2027 at 1:30 AM | Nobody has said yet whether a person gave it." Nor does the file's page. And Matter says "nobody has said who gave it to your team". So the second member's look, on which an office is then said in public to have broken a rule, has nothing to look at but the paper. (Add says: "Whoever sees the document reads this.")

## 1-4. Matter: a day of handing over that lies before the paper's own day is taken. Weight 3
"the Town Clerk's office, 20 August 2026" for a certificate dated 2 September 2026, and "3 September 2026" for one dated 14 December 2026, both taken without a word, though the paper's own day had been pointed at in the same item. Ben could agree to the second. The published sentence would then say "given by “the Town Clerk's office” on 3 September 2026" of a paper written in December.

## 1-5. Matter: nobody is told that their agreement is wanted. Weight 3
After Ann said who gave the paper, Ben's queue (10 items) has nothing of it, and Matter offers Ann no way to ask him. The project's page has no link to the Matter either; the case's page has one.

## 1-6. Matter: after "Bring this to the question" the page reads as before for 2 to 3 seconds, with the form gone and no word that it was kept. Weight 4

## 1-7. Case: a rule can't go into the edition that first publishes its finding, and the page doesn't say what to do. Weight 2
Ann, Case, "Put it in" → "Recorded by ann". Then, of the same rule at once: "This rests on a finding that isn't published yet, so the case leaves it out.", "In this case", "The draft as it was last drawn states nothing of this rule." "Draw the evidence again" changes nothing, and "What it still needs" says "Every check was made, and nothing is missing." The finding it rests on is Finding 1 of this very case. By the code every determination rests on a finding published or held, and one on a held finding is never stated by the case that publishes it (`substrate pqeqn9`; `slice/determinations/src/for-above.ts` `isPending`, `slice/success-records/src/stating.ts` `onFindings`). So no first edition can ever state a rule, and nothing says so nor the way: publish, then put it into edition 2. Matter's "As a case would publish it" doesn't say it either: "Whether a case can state this depends on which of these documents may be published."
Whether a first edition should be able to is a matter of the canon (the plan of this walk took it for granted).

## 1-8. Case: words that don't stand in the rule are taken as its open words. Weight 3
"promptly" was saved as open words of P.E.B.L. § 21, which has no such word; the label asks "Copy each piece as it stands in the rule". Nothing told Ann at the field, nor under "What it still needs". Only in the ceremony, edition 2, is it refused before preparing: "words said to be open don't stand in the rule", without saying which.

## 1-9. Case: "Every check was made, and nothing is missing" stands for some seconds after a sentence was saved that the check then refuses ("The Harbour Master broke the law on contracts."). Weight 3
Three seconds and more after Save the old verdict stands, with no word that it is being checked again, and the new sentence isn't there. The same lag as 1-6.

## 1-10. Matter: preparing a case anew breaks every outcome that rests on its finding, and publishing doesn't mend it. Weight 2
Before: "Not followed". Ann, Publish, "Prepare it again" → Matter at once: "Undetermined, because a finding this rests on no longer holds as it did, or can't be read now". Publishing edition 1 three minutes later changed nothing: still "Undetermined", "The check of a finding it rests on no longer holds", and "checked, and not yet published · Checked on January 1, 2027" of a finding that is public (that line is untrue from then on). `pqeqn9` has it worked out anew when the check is run again, and re-pinned when the case is published. Looked at again over four minutes, and the page opened anew each time.
The two ways offered on the page fail:
- "Look at it again" → "The same ones, as they stand today": "Refused. No case your project has prepared holds this finding, checked, as it now stands. Run the checks again." It is published; there is nothing to run.
- "Look at it again" → "Others, which I choose": "Still loading", for good; no request goes out (twice, the second time 12 s after opening the page anew; picture `18-loading.png`). Read: `ui/matter/src/again.ts:119` draws `findingsToChoose`, whose readings (`published`, `prepared`, `imported`) seem to be asked for only on the page that sets one out anew.
What works: "Set it out anew", ticking "… as edition 1 of a published case has it", with a reason. The documents, and who gave them, went along, and it read "Not followed" again, as another Matter at another address.

## 1-11. Case: "because the rule's own words may not be published" of a public bylaw; the real cause is told nowhere. Weight 2
Ann, edition 2, "Put it in": "Civicsmith states no outcome here: the team holds something it can't publish.", "Its words are not given here.", to the owners "because the rule's own words may not be published", "Open the act, where this can be mended". The act (Matter) has nothing to mend, nor the rule's own page. The cause: nobody had said whether a person gave `bylaw-1231.docx`. Found by reading the code (`slice/case-evidence/src/cannot-carry.ts`), not by any screen; on the document's page "Say more about this" → "Nobody. It was taken from a public place." made the outcome's other causes appear, each with its paper's name: "register-of-bylaws.docx. The case doesn't say who gave it, and nothing shows it to be genuine.", and five more. That is the sentence the bylaw should have had. (`slice/success-records/src/unstated.ts:55` answers `words_not_given` before it looks at the documents.)

## 1-12. [notice nwaka3m63] Document: for a paper handed over by an office, no answer is true, and without one no case can state the rule. Weight 2
"Say more about this" → "Who gave it" has three answers: "Somebody your team has no page for yet", "A source with a page here", "Nobody. It was taken from a public place." The clerk's certificate was handed over by the Town Clerk's office, and two members had said so on Matter, by name and day; the case doesn't know it ("certificate-2026-09-02.docx. The case doesn't say who gave it, and nothing shows it to be genuine."). I had to say "Nobody. It was taken from a public place" of it, which is untrue, to go on. And the same of seven documents, one at a time, `bylaw-1241.docx` among them, which this rule doesn't name, and the two certificates that count for nothing.
Beside it: for a file cut out of an archive the case names the file (`contract-2026-14-signed.docx`), whose own page then refuses the answer: "Refused. The document has no such arrival that you can see." It has to be said of the archive, which nothing tells.

## 1-13. Document: "A source with a page here" can never be recorded. Weight 2
Ann, document's page, "Say more about this", the address copied from the source's own page ("https://team.example.org/app/source/SRC-2027-sxdlobgi7ox88hli"), then its path, then its id alone, on six documents: each time "Refused. There is no such source that you can see. Choose one of the sources offered." None is offered. The source is hers and stands. Cause, read: `packages/ui/document/src`, where `giver-page` is read: `/SRC-[0-9A-Za-z]+/` takes "SRC-2027" of an id that goes on after a second hyphen.

## 1-14. [notice nwaka3m63] Case: a file that a member added from their own machine holds every case back, "It isn't said how a document reached the team", with no way told. WEIGHT 1 (it stops the publishing of any handed-over paper)
Edition 2, "What it still needs", of five papers, `clerk-before.docx` among them, which Ann had added by the screen as "I was handed it", "from: the Town Clerk's office", "held since by: only me". No link and no "Mend this" stands beside it. Cause, read: the receipt of an upload keeps a hop whose holder is `null`, without what Add had asked for, and `slice/case-checks/src/materials.ts` `hopsStated` makes it "unrecorded", which `custody_incomplete` refuses; so it is for every upload of which "Nobody. It was taken from a public place." is said, and while nothing is said the case refuses it too (1-12).
The one way found: "Somebody your team has no page for yet" makes a source's page; there "Record what became known" → "A name", "Everyone", "the Town Clerk's office", with an address where anyone can read it. Then the document passes. Once for each paper, with a page of its own each time, because of 1-13. No screen leads there.


## 1-15. Public page: of two clerk's certificates it says "Nothing that answers the question was read there", which isn't so. Weight 2
Edition 2, `/public/cases/CASE-2027-jdqtyohoqrnl0k3m`, "Asked: Did the Selectboard approve the contract …?": under `clerks-certificate.pdf` its words stand, "From 1 May 2017 to 1 September 2026 no vote was taken.", and below: "Nothing that answers the question was read there." The same under `clerk-before.docx`, "No vote was taken before 1 September 2026." What Matter says of both is the true reason: "It gives no answer, because this copy wasn't fetched from the public body's own site, and nobody has said who gave it to your team, and when." The public is told neither that nor that the two weren't counted; both stand as "Whoever keeps the record wrote it: the Town Clerk's certificate", just like the one that counts.

## 1-16. Public page and review copy: the record not shown is told to disagree with how "a rule stood", when it disagrees with the act's day. Weight 2
"A record not shown here disagrees with how this case says that a rule stood. The record, and who holds it, are not named." What disagrees is Gil's paper, which has the contract signed on another day; nothing says anything else of the rule. The signed text itself says it openly enough: "disagrees with what this case says of when this act was, or of how a rule stood that it is judged by". The short sentence on the page drops the first half, and so says something untrue of the bylaw. Nothing of the paper is told in either.

## 1-17. Publish: after the agreeing and the objecting the page goes on asking, "You are asked to agree", for three seconds and more. Weight 4
The act was recorded each time (Sol, both editions). As 1-6.

## 1-18. The copy's log has `"threw":["renditions-copies"]` twice. Weight 3, cause not known
The making of the cleaned copies threw; the three pages fetched from the town's site have a copy row with one try and nothing made. No screen said anything of it, and no step was stopped.

## 1-19. The text that is signed has program's notes in a reader's sentence. Weight 4
"read by [{"calibration":null,"cap":null,"container":"html","measured_by":null,"step":"layer","tier":null}]", on the page of the ceremony and under the public page's full text.

## 1-20. Publish: what voided a prepared case is told as five causes joined by "or". Weight 4
After Ben took his agreement back: "Something that Civicsmith's statement of a rule was worked out from has changed, or an outcome carried to the case has, or which acts of the record fit … has, or a release corrected its list of questions or its calendar." Right, but not which.
