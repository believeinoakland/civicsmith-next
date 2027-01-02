# A duty isn't told met, or overdue, by a figure that its passage doesn't have

**Before.** A calculation named as what a duty's time measures met the duty by its target alone. It did so though it counted an amount that the cited passage was found not to have, and the office was told to be in time, or late, by it. Where the target wasn't met, the duty was told "Overdue", though with the right amount the calculation might have met it.

**Now.** Where such a calculation counts a figure whose amount, year or day its passage was found not to have, it says neither that the duty was met nor that it wasn't (`meets` is `null`). Once it was due, the duty is undetermined (`measure_not_judged`). It is so too of a figure counted through another calculation, and of one read from a figure that wasn't found. Whoever sees a calculation whole sees each figure it counts, so nothing hidden is told by this.

**One rule for both answers.** Left at `false`, the duty would read "Overdue" beside a measure that nobody can judge. A figure set against no limit already makes it undetermined, so the same holds here.

*Tradeoff:* it is undetermined too where the figure wouldn't have changed the answer, as one that is only counted, or that lies outside the period the calculation goes by.

Code: `substrate/analysis` (`src/unfound.ts`, `occurrenceEvidence`); a clause in the comment of `MeasuredEvidence` of `substrate/obligation-forms`. Nobody must act. New cases: `test/unfound.test.ts`.
