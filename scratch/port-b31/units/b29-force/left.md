# Left: the mend of `standsOn`, built (claude/sm-b29-force, head 90456da0e8, on 41187f27fe)

## Two answers for Arch, by the code as built
1. **Does the mend cover an event by which the rule behind a duty begins or ends (the "not built yet" of `2pb6vf`)? Yes**, for both kinds of table, of uses and of a duty's acts, since both ask `standsOn`. Covered: what the rule itself starts or ends at; an act that repeals or amends it, by the event it takes effect at; until which event another rule displaces it; from which event an office adopted that other rule, or relied on it; a line by which it binds the office; and the vote that enacted the rule or what ended it, once a later vote took that back. So "not built yet" can go once 1395 is merged. Cases: `force-joined.cases.ts`. They go to what `standsOn` names, and to what Bo then reads of the duty; that a named paper keeps a table from him is `uses-joined.cases.ts` of datasets, as M7 has it.
   What it doesn't cover, and need not: a change to the rule that the answer passes over, since whoever isn't told of that reads the same.
2. **Does the second report of `nj1rr41cy` close? Yes**, as it is worded ("each such event is asked ... by when it was kept"), by another way to the same: no time is kept beside an event, but a paper by which it was known then. **The notice itself stays open** for its first report, A, B and C, of which nothing was touched. The like places in Port's packages (determinations `above.ts:127`, `changed.ts:384`; norm-answers `list.ts:744`; case-checks `bound.ts:81`) aren't in that report and aren't mended here: the coordinator's, as the paper's section 6 and its reading say.

## Ran
- Types of all that changed and all that rests on it: 229 tasks, 0 failed (114 ran).
- `fact-events.test.ts`, `force-joined.test.ts`, `binds-joined.test.ts`: each once, green at the first run. Needless runs: none.
- `biome ci --changed`: 0 errors. `package-keys --check`: as the canon says. `merged --dry-run`: no contract notice.

## To run (whole suites, once, by the last reader)
substrate/norm-binding, substrate/obligations, substrate/analysis (changed); substrate/datasets (not changed, reads `standsOn`).
To mind in analysis: its made-up world now reads what took a vote back. No old case there relates two events by "reverses" or "amends".

## Where the code differs from the paper
- `kept` of `bindingBehind` is a function: `turnsFor` and `daysBefore` ask it for its days alone, often, and would read each fact's row for nothing.
- **A reliance has no case in obligations.** It must cite a paper of its decision, so that paper is among the facts' documents already, and a case would pass without the mend. `fact-events.cases.ts` shows its event and time. So with an adoption whose act is an event; the case goes by an adoption that starts at one.
- Paper (a) says that Bo's own read is then "in force"; it is "undetermined", since nothing shows him whether the order binds the office. Of an override's end and of a repeal it is "in force".
- Dropped of (i): that an event never joined adds no paper. No case can show it by what is named; `waysKnown` returns before it asks. Of (i) the parting stands in (a), and passes without the mend too.
- (g) stands in the first case, (h) in that of the law's beginning.
- `factEvents` reads a whole row (`namedBy`), one for each adoption and reliance.
- Two support files changed (pr-part.md), which the paper didn't foresee.

## Not done
- origin/main wasn't taken in: the branch stands on the joint, and what main has more touches nothing under packages/ or tools/.
- No pull request, no notice closed, no canon fold.
