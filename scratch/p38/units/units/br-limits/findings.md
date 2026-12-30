# br-limits: what the reader found (30 December 2026). No test was run.

Mended, all in one commit, b4fea99431:

1. **A false "not met" over a period.** Only the period's last day was asked, so a rule that began in December made the figure of a whole year "not met". yb0qf8 speaks of the calculation's period. `ruleStands` now takes the first and last day and says whether the rule stood and bound the body on every day before (`throughout`), asked on each day on which that may turn. New reason `not_throughout`, with its words. For the time since the rule began it is met or not met as before. A body outside the rule on the last day but bound on the first is told the same, and no more "a comparison only". A period open at its start has no first day: `date_undetermined`.
2. **A firm answer shown to somebody who reads a doubt.** What must be seen (`on`) was empty where a part was amended after the day, or another version of the instrument was passed over, though a limited paper alone may date that. It is now named, with the captures that date another version.
3. **What went, on days before the last,** is told too (`removed`).
4. **nveefq1r3.** `readOtherwise` (analysis/src/otherwise.ts) adds the target to what the hourly pass, `movedFor` and a case ask; `limitTurnsOn` gives the papers of a mark and joins `limitsUnder`. Calculations whose figures were never judged are asked for their target too.

Read and found right: `asRule` on the whole; the override by a rule that is known not to bind; a correction against a later edition; the kept `binding` as the one way of sight; `meetsRule`; the page and its words; no caller elsewhere shows a reading; the older target cases (all rules from 2020 or June 2020 over 2025) keep their answers.

Beneath, not mended: a flaw on `standsOn` of substrate/obligations (notice3.md): the same gap as 2 for a duty's source, in `forceBehind`. Its mend changes what recorded changes keep.

Known cost: old calculations whose rule didn't stand all through the period go stale at the first pass (body.md, reading 6).

# What the second reader found in b4fea99431 (30 December 2026). No test was run.

Mended:

1. **A duty came falsely overdue.** A calculation marked stale counted for nothing, so a mere doubt about the rule, or the update itself, turned "met" into a recorded and noticed "overdue". Made anew, the same calculation leaves the duty undetermined. Now one that is stale only by its target's rule counts so (`isLimitAlone` in calculations.ts; `meets` of a staling in obligation-forms; `entriesOf` in obligations/src/transitions.ts, each reading by itself).
2. For that, a mark of the target and one of the figures are told apart (`figuresMarked`): where a reading goes from the one to the other, its mark is made anew in the same pass, and the calculation stays stale without a break, so nobody is told twice.
3. **A stale mark that told of a hidden body.** Whoever sees the calculation and not the body measured had nothing answered, which read as "otherwise". Now nothing is said to them, and the body's limits stand in `limitsUnder`.
4. "Not throughout" for a body outside the rule on the last day but bound on the first: what ended its binding is named among what must be seen.

Read and found right: a period open at an end, or of unknown bounds (undetermined, or a comparison only); a rule that begins on the period's first day; a rule replaced within the period by its next version, with a key or without (`binds` asks that version alone, so neither stands throughout); adoptions that begin or end within; the days asked; the papers of a mark; the hourly pass, bounded by readings as before, with no mark made twice; the three packages' new cases, line by line.

Left as it is: for a body outside the rule on the last day, the first day alone is asked besides, not those between. It then reads "a comparison only", never "not met".

# What the third reader found in aa1dc1c7e7 (30 December 2026). No test was run.

Mended:

1. **A duty truly overdue became undetermined by a mere doubt.** A calculation by which the rule was *not* met got `meets: null` as well once its rule came into doubt, so the recorded and noticed "overdue" was followed by "undetermined", and would have been noticed a second time once the doubt went. `kqg8pf`: such a one leaves the duty as without it. Now only one that met the duty, or said nothing of its rule, is read so; `meets` of a staling is never `false` (its type says so), and `entriesOf` leaves one with `false` out again.
2. The new case in limits.cases.ts asserted that very fault (its one calculation was `not_met`). It now has one that met the rule and one that didn't. No case had shown a met one on analysis' side.

Read and found right:
- **Who reads `meets` of a staling:** `entriesOf` alone. `whom.ts` asks `by`, the answered occurrence leaves `stalings` out, no validator or list names its fields, `app/plane` only hands the source over. Nothing kept holds a staling of obligations' form: `Told.ask` keeps what was asked and asks it anew, `Rests.evidence` the id and `bare`. Marks kept in analysis before this name a figure or an input, never `threshold` (a name no input may have), so they stay marks of figures.
- **Both reasons at once:** the figures come first (`readOtherwise`), so the one mark is of a figure and the calculation counts for nothing, as before. First the one and then the other: the old mark lapses and the new one is made in one pass, stale without a break, nobody told twice. A table superseded beside a doubt: not `isLimitAlone`, counts for nothing to whoever sees that. Where limits can't be told (`alone`), a mark stands on by whichever reason, which is safe: lapsing it would turn it into "met".
- **Each by their own sight:** a member by `causeSeen`; the pass by each reading's keys; one doubt for all has no key; two marks that only together reach everybody leave each reading its own.
- `limitStanding` with `isUnread`, `target.body` in `limitsUnder`, `doubted.cases.ts` line by line against `seen.cases.ts` and the fakes.

Left as it is: a calculation that takes a doubted one as an input takes its mark, and so reads as undetermined for a duty that it met by its own rule, which may stand. It was falsely overdue before; "met" would need a stale calculation to count in full (body.md, reading 7).
