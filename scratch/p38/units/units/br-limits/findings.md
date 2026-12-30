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
