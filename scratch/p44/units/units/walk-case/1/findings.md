# Walk 1, findings (copy `case`, b5c490602a, 1 January 2027)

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
"promptly" was saved as open words of P.E.B.L. § 21, which has no such word; the label asks "Copy each piece as it stands in the rule". Nothing told Ann, while the rule isn't in the draft yet.

## 1-9. Case: "Every check was made, and nothing is missing" stands for some seconds after a sentence was saved that the check then refuses ("The Harbour Master broke the law on contracts."). Weight 3
Three seconds and more after Save the old verdict stands, with no word that it is being checked again, and the new sentence isn't there. The same lag as 1-6.
