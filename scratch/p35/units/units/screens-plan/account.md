# Account: the plan screen, part 1
Built: see docs/engineering/slices/port/owed/ui-plans.md and packages/ui/matter/CLAUDE.md. Decided, with tradeoffs:
- A plan is opened about one matter; more are added on it. One act more, and each says by itself what the team looks into.
- An option's dates are put together in the form before they are sent; a rule's day can't be typed, only one a passage states.
- An office the record lacks isn't entered here: "Not determined yet" with why, or it is entered where an action is started.
- Checks lead to an option by showing it alone, lit; checks on scenarios have no link until part 2.
- An empty part says "none" only where nothing of the plan is withheld.
- ui/question has a link too, beyond the task's list: the journey `dp99nh` opens a plan from any question.
- dueInLine, basisSaid and lastDayOf of clocks.ts are exported now; matter.ts and its files are otherwise untouched.
