# Account of 8b
Beyond or against the letter of the paper, each under "8b as built":
- One withheld norm of the line, pursued or not, gives the same answers (else being let through tells that it isn't pursued).
- `ended` is `null` for whoever isn't told. The paper left it open. The ender's words are still shown, as an opener's are: a member may write there what the evidence showed.
- `isTold` is `mayTell`, not `NormRead.withheld`.
- `addressedSeen` added to `breachEnded` of slice/breach-effects.
- The failing case of `pursuit`: a cleared rule is pursued still and reads as cleared; it ends as "no breach" once all are. Where one is cured and one cleared it is "restored", the harm of the cleared one settled as zero first.
- `movedAfter` takes an escalation as moved where an outcome or an answer changed in between and another change lay beside it, if nothing it rests on was held. It can void a check for nothing; the paper allows that.
- To whom a To-do goes looks at the papers laid, left out, unread and in the history, and not at a paper that only dates the act.
- Tests of what is public: a held finding now belongs to a case that comes out, since a statement needs a determination that is live; before, the fixture's edition didn't exist and the determination read undetermined unnoticed.
- `did`/`harmless` in breaches.ts; the ending table (test/endings.test.ts) imports src, as slice/case-evidence does.

# Port #30, 29 December 2026
Read blind and mended (34810101c):
- The known gap. Pursued now by how the norm was noted last, and nothing is cleared before a change is noted. The new case of `pursuit` failed on the old code ("a rule broken, undetermined and broken again as one is opened ...") and passes.
- Beside it: what a rule read as an escalation was opened might never come into its history, where it changed twice before a firing. Opening notes it.
- `noBreachOf` could tell a wrong day ("since when") for a change not yet noted to a third outcome: mended by the same `noted`.
- `mayEnd` offered an ending for one that is stopped, which `endEscalation` refuses: `null` now.
- A To-do could be addressed to a member who may not see the paper that dates the act, against `ESCALATION_ITEMS`: it goes by all the outcome rests on now (`rests`, `rested`).
- `wd1f1s` has its title in six places; "With Bob" is out of the text.
Found right on reading: `toldOf`, `wavered`, `isShownOutside`, `settledThen`, `breachRemoved`, the refusals' order, the words.
Dropped nothing of main's: its only changes in the package were 3b-3's rule text and one line of a test, both held here in newer form.
