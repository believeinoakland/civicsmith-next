**Weight 3.** Found by reading, on claude/br-p1-u4 and claude/br-p1-u7 (P1, read-u4), 1 January 2027; not tried. Older than P1.

One paper can be laid twice for a norm's list: once with the passage by which it gives its own day, and once without, for a question that it shows "by then" (`gives: "by_then"`). `documentLaid` (src/laid.ts) judges each laying by itself: the first has the paper's own day, the second the day of the team's copy, though the record knows the paper's own day by the first. `datesOf` (src/statement.ts) then gives for that document the words of the first alone. So the statement has one document with two days, and words that bear out only one of them.

What comes of it: a case that states the rule is refused at `determination_overstated` (slice/case-judging src/rules.ts, `daysUnshown`: a document has one day by its own words), rightly, and the owner is told only that the determination says more than its findings show. Nothing says that the paper was laid twice or how to go on. Nothing untrue is published. Within the team the second laying counts by the copy's day, which is later than the paper's own or the same.

Should: a document laid for a list is of one day wherever it is laid there: its own, where any passage of it laid there gives one, and its copy's only where none does.
