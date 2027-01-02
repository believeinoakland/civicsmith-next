# br-walk-words: fifth reading (31 December 2026), on claude/br-walk-joint
Read: 7649ba45e7, d131fd2330, c7f8584df1, each line, the functions they stand in, callers, like cases. No test run. Types and biome of calendar, plans, counsel-packets pass; parse.mjs reads their sources; package-keys --check passes.

## What weighed (mended, own commits)
1. substrate/calendar `workOutDeadline` (src/told.ts), which the assistant calls: "after", the day is over, was told of a deadline counted from an event whose day no paper gives. Now no day, `undetermined`, `anchor_undated`. Two lines more in test day-unfound.cases.ts (never run).
2. slice/plans, the check `date_passed` ("A date that this option hangs on has passed") and `date_before_phase`: went by such a day; now `undetermined`. A phase that waits for "overdue" or "met late" told as its earliest day the day after such a due day (`opens`); now it doesn't. No case of its own.
Smaller: slice/counsel-packets counted a deadline for counsel from an act's day that no paper gives, while the same packet told no such day as the paper's in a statement; now said with no day, which its page and file draw already. No case of its own.

## The three commits: found to hold
Calendar's scan, raise, instance, measure; the team's own reading of the day; standsOn (it asks for every paper that gives the day, more than one is needed; it only withholds more); payments; the case's `isDayUnshown`. The new test file's arguments, field by field against the parsers: right. No older case contradicts: outside the four slices' cases every world's reader says `null`, or there is none.
slice/register-list `fileSaid` takes `TeamDocument.published` too: a file whose published day wasn't found is dated by when its source says it changed, or served. Right.

## Every consumer of a time event's day
"says" = tells or decides late, overdue, in time, met, ended, in breach or standing by it. "asks" = isDayUnfound, inText, dueInText or isDueUnfound.

| Consumer | Says? | Asks? |
|---|---|---|
| substrate/obligations occurrences, rests, transitions, overdue-now, came, occurrence-at, stands-on, behind | yes | yes |
| substrate/obligations neighbours, lines, named, find, powers, whom, removed, matching | no: lists, sight, uses by day | - |
| substrate/obligations force, ended (a law's end or start by an event) | yes, ended | no: a rule's own days, left 3 |
| substrate/obligations liveDeadlines | no: which calendar facts to confirm | - |
| substrate/calendar progressions, observed, scan, lateness | yes | yes |
| substrate/calendar told (`workOutDeadline`) | yes, over | yes, since this reading |
| substrate/calendar due (`dueDate`, `proposeDeadline`) | no: a day, no state; each owner asks beside it | by its callers |
| substrate/calendar recurrences (`expectedMeetings`), slice/watches meetings | no: which meetings are expected or held, when to look | no |
| substrate/calendar handle, neighbours, placings, removed, untold | no: sight and lists | - |
| slice/action-dates stands, basis | yes | no: Port B, left 12 |
| slice/escalation edges, attached, courses; slice/plan-replies timeline; slice/plans stands (`waits`); ui/matter clocks | yes, by action-dates' state alone | through Port B's |
| slice/escalation timeline | no: the team's own acts | - |
| slice/plans checks | yes, passed | yes, since this reading, for a date from an event; not for a day stated with a passage (below) |
| slice/plans phases | yes, waits for overdue | goes by the state; its earliest day asks since this reading |
| slice/plans promises (`everyDutyMet`), laying, removed; compared | by the state / no | through obligations |
| slice/plans option-dates (the day shown, reminders) | no: the day alone, unmarked | no |
| slice/counsel-packets profile | a deadline's day for counsel | yes, since this reading |
| slice/counsel-packets eyes, readings, stood | no: whether something moved | - |
| slice/counsel-packets chronology | no: the timeline's days, unmarked | no |
| slice/filings act-day, worked-out, basis, lines | yes | yes |
| slice/filings blanks `dates()` | yes | no: Port B, left 12 |
| slice/filings evidence, outgoing, pointing | no: names, sight | - |
| slice/case-checks cited, ended, timeline | yes | yes |
| slice/case-checks measured, bound, making, copied | no: marks by which a change is noticed, sight | - |
| slice/case-document (`cureStands`) | the order of two acts | through determinations' `told("outside")`, which asks |
| slice/case-evidence duties, reach, connections; slice/question-reading; slice/reevaluation; slice/understanding | by the state alone | through obligations |
| slice/norm-answers act (what an outcome goes by) | yes | yes |
| slice/norm-answers then, for-above (was the rule in force that day) | no lateness: `norm_not_in_force` as a norm is named, and the rule's standing on that day beside an outcome | no; a day that no paper gives is all there is then |
| slice/determinations acting | tells the day | yes outside the team; the team's page has the mark |
| slice/determinations judging, reading, saying, spelling, standing, removed | no: sight, marks | - |
| slice/success-records act-told | tells the day | yes |
| slice/success-records rests, successes, for-cases | no: which papers | - |
| slice/breach-effects undoing, cures (did the cure come after the act) | yes, whether a cure stands | the paper's own day yes; the act's day no (below) |
| slice/breach-effects line, curing | no: ids; curing takes time's `sequence` | - |
| slice/contradiction, slice/contradiction-acts, substrate/analysis states, substrate/money figures, substrate/datasets order | the order of papers | yes, through `ownDaysOf` / `statedOrder` / inText |
| substrate/analysis evidence, documents, stated | no: sight. Evidence of a duty has the calculation's own day | - |
| substrate/datasets occurrence-acts | the state's column | through obligations; `standsOn` |
| substrate/datasets acts-table, uses, class-of | no: the date's column, which acts fall in a window | no |
| substrate/office-acts, substrate/like-cases, substrate/patterns | no: which act, in which window | no |
| substrate/money, substrate/money-sums | no: when an amount is due or paid, no lateness | no |
| substrate/interest-checks checks, told | no lateness: that one thing came within so many days after another | no (below) |
| substrate/norms, norm-binding, judgments, organisations, people (a start or an end by an event) | yes, in force, binding, standing, in office | no: left 3 |
| substrate/time sequence, timeline | no: the order of two events, the days | marked by `inText` |
| slice/register-list file-said | dates a file | through `TeamDocument.published` |
| slice/action-keeping `requestsSent` | starts a duty by a receipt's day | none to ask: a receipt names a document and no passage |
| intake/interpretation; app/plane compose, cures, in-text | order of papers; roots | yes |
| ui/subjects, ui/matter, ui/action, ui/projects, ui/home, ui/find, ui/case | none works out lateness itself: each draws a state | marks owed, mark.md |
| slice/bias | through calendar's `lateStage` | yes |
| project-journal, steps, following, standing, standing-acts, sweeps, inquiry, register-imports | the team's own days, no event's | - |

## Left (none tells a government overdue, late or in breach)
- slice/plans: a date that a law or a commitment states with a passage (`cites`) is still said to have passed by a member's day alone. It has action-dates' shapes (left 12a) and needs the same reader: with Port B's.
- slice/breach-effects: whether a cure came after the breach goes by the acts' days, found or not. A cure can so stand, or read "it can't be told that it came after", by such a day. The breach itself doesn't.
- substrate/interest-checks: a match "within so many days after" may rest on such a day. It names a person's interest, not lateness; whether it should wait is a decision (place: `saidBy` with `at`, and the two places where an event places a fact).
- An event that starts or ends a rule, a binding, a judgment's stay or an office: left 3.
- Days shown without the mark: an option's date (ui/matter), a counsel packet's chronology.
- To run at the landing beside left.md 2 and reading-4: substrate/calendar test/day-unfound.test.ts by `once`, then calendar, slice/plans, slice/counsel-packets.
