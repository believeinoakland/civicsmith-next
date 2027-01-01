WAITS: for claude/w14-action-dates with its start in app/plane (which waits for claude/w13-case-preparation). Without it this package can't be started there; the cases that wait are app/plane's own test (test/names.test.ts, "every package that has code of its own is started here"). Everything else of claude/six-escalation is written, at f9121bbee, pushed.

# slice/escalation: the account of all three parts

**Done.** Every item of the contract is bound. Part 1: the record (opening, declining to, waiting, stopping, the two endings, lists, history, expunging). Part 2: the stages (attaching, judging, moving, the table of edges). Part 3: `readEscalation`, `ESCALATION_ITEMS` (src/items.ts), `escalationsOf`, `escalationActs` with `movedAfter` (src/outward.ts), `escalationTimeline` (src/timeline.ts), the feed of removals. The stand-in for `courseOf` is gone: all cases run over the real slice/action, slice/litigation-holds and slice/action-dates.
edge/words has every act, item, refusal, code and fact. app/plane has what the root gives of it ready (src/escalating.ts, the feed in src/holds.ts); its start is left, and left.md has the text of it.
slice/restore's test is unchanged, as with slice/determinations: the package rebuilds no table.

**Not run:** `pnpm check packages/app/plane`. Its names test can only fail until slice/litigation-holds, slice/action-dates and this package are started. Only type-checked.
**Passed:** slice/escalation whole (25 tests, 103 s, before the last commit; after it, which changed src/outward.ts and told.cases.ts alone, only test/told.test.ts was run, 4 of 4), edge/words (42), type checks, biome. That `pnpm check` as a whole reported FAILED: the type check of slice/reevaluation's tests fails on this branch, since its docket is newer than its reevaluation. claude/w11-reevaluation mends it, and then tools/world-stances has to give `signing` to startReevaluation, which no branch does yet. I tried that merge and took it back.

**Contract changes:** none. Must act: none.
**Notices met:** n8hfsx3v3 n6gg5r8h0 ne97yxsmq npaewvjgj n71yx1faq ncp3tfywf ncvmgtagf nda0r8wpa ngbd0v77z nkqygqs1w nsmqwa96x n962bj657 nc47n2mad njp6e954h nw465shyz n1rrf0z3y.
**Notices raised:** n3kma7qzs on slice/action-dates `outwardActs`: `movedAfter` reads each action whole, so asks how its breach stands; a determination on a held finding asks its prepared case, which asks `movedAfter` again, without end. Read in the code, not run. It has to be mended before claude/w14-action-dates and claude/w13-case-preparation stand together. nrwqxkb0h on substrate/organisations (part 2).

**Decisions of part 3, each with its tradeoff** (those of parts 1 and 2 are on the page, docs/engineering/slices/port/owed/six-escalation.md, "Decided"):
- The sentences of a case's record stand in this package, as those of slice/action-dates do, since they are the document's own text. An action attached is told on the day it was attached, though it was sent later.
- What a determination rested on before a second look is kept nowhere, so a look beside its making or replacing, or two looks, between two readings of the public record count as a move. A held check may be void where nothing public changed; otherwise one could outlive a breach that was public, hidden and public again. A determination that came back by itself counts as looked at where a member ever looked, since the feed tells both alike.
- A project asked about while it is being answered answers `null`, so that a held case and this can't ask each other without end.
- The To-do names the office and gives the stages as codes, not in its sentence: a value of an item is said as it is.
- A To-do is a new one once a member answered a stage. Where a passed date met it, no moment is given for when it was raised, only the day.
- Where several actions met a stage, taking part in the project of one of them is enough to be asked.

**Known limits:** no case shows `movedAfter` with a real prepared case, since no branch holds both; the tests stand in for prepared cases. Nor does one show the guard against the endless asking.
**The canon:** `pwvwan` is retired with this code, by the architecture role. The other folds are in.
**To tell the coordinator:** besides what left.md of parts 1 and 2 said (source files of other packages opened), writer 3 read source of slice/action-dates, slice/action, slice/action-keeping, slice/determinations, slice/success-records, slice/case-checks and slice/case-preparation, for the form of items and to follow the circle of n3kma7qzs. I found that src/outward.ts went by something no contract promises (that a look and what the feed tells of it have one instant), and mended it; I know of nothing else that does, but for the form of `rule.entry` that nrwqxkb0h names.
**Questions for Bob:** none.
