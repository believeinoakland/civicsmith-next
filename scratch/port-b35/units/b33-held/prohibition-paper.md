# A prohibition is never owed, met, late or overdue: who hands the state on (read at c07a8d5b0, before any code)

Chosen: a time that a prohibition gives is still told (what set it off, its day, the reason the office gave, a row in a table of acts), and it reads `undetermined`, reason `kept_untold`, whatever its day, match or calculation says. `discharged` stays (event called off, source ended first, exception held).
Not chosen: `isOwed` = duty alone. A prohibition would then give no time at all, and the reasons and the tables that hang on one (substrate/office-acts, substrate/datasets) would answer "unknown".

| Who | Of a prohibition today | After | Of anything else |
|---|---|---|---|
| obligations `deriveOccurrence` (all reads: `occurrencesOf`, `occurrenceAt`, `startedBy`, `arisingIn`) | pending, then overdue; met / met late once matched or measured | undetermined, `kept_untold`; or discharged | untouched: one branch, on `modality === "prohibition"` |
| `triggersOf`, `named.ts`, `withdrawnFrom`, `instancesOf` (callers of `isOwed`) | gives its times | the same | same |
| the consumer (recorded changes) | "pending", "overdue" recorded | one "undetermined", resting on no match or calculation; an "overdue" recorded before gets "undetermined" after it at the next pass. The old row stays (append-only) | same |
| `overdueNow` (the overdue scan) | listed | passed over, as a power | same |
| `overdueNoticed` | listed | left out, older rows too | same |
| `liveDeadlines` (calendar's facts due, runs) | a live deadline | none | same: undetermined duties stay live |
| `startedByEvent` (`overdue`, on withdrawing an event) | true once overdue, or last recorded so | always false | same |
| `everyDutyMet` (slice/plans, promises kept) | false until matched, then true | false: whether it was kept isn't shown, so the promises aren't said to be kept | same |
| `transitionsOf`, `stateKnownOn` | what was recorded | the same record, with the new change | same |
| `setAgainst` (money beside a term) | each fact lower/equal/higher, no verdict | same | same |
| substrate/calendar | by `liveDeadlines` alone | none | same |
| substrate/datasets, table of acts | column `state`: overdue, met | undetermined; a table kept before reads "would read otherwise" | same |
| substrate/like-cases | endings met/met_late/overdue counted of such a table | no row has one of them: nothing is counted as broken | same |
| substrate/analysis (evidence, measures) | may "meet" it | may be made still; meets nothing | same |
| substrate/office-acts | asks only whether the time is there | same | same |
| slice/understanding ("Noticed") | an item `overdue_obligation`, without what is owed | no item | same |
| slice/question-reading, reevaluation (a leg on a time) | stands by its state; told when it moves | a leg that cited "overdue" is told that it stands otherwise, once | same |
| slice/plans (a phase that waits on a time) | may start at met / overdue | met, met late and overdue never come; undetermined does | same |
| slice/case-evidence, case-checks, case-document (what is PUBLISHED) | duty, who, due day, where held, whether its source ended. **No state** | unchanged to the letter | same |
| slice/case-checks `toldApart` (`stateKnownOn` = met) | one matched is spared the "ended" mark | not spared: never met | same |
| slice/filing-facts | due day, and the day it was met | no day met | same |
| slice/determinations | reads no state of an occurrence | same | same |
| the assistant (`occurrences_of`) | the state as data | the new state and code as data; no word of an instruction or a tool changed | same |
| ui/subjects (due date, proceeding, acts table), ui/question | "Overdue" and "Noticed" | "Undetermined" and why; no "Noticed"; no code of a page changed | same |
| ui/home, ui/projects | the item of understanding | none | same |
| ui/matter (laying a plan; Port's) | offers a prohibition with met/late/overdue | still offers them; they never come | same |

**The question that found the last five:** does anything turn from undetermined to overdue, or back, for a duty or a power? No. Each of the four places asks the modality and leaves duties on the old path: the branch in `by`, `walksOf`, `owesNothingBy` (`!== "duty"` beside powers), `liveDeadlines` (powers were out by `givenNow` already), `startedByEvent`. What was recorded while it was a duty, and a revision made it a prohibition: kept as recorded, no longer noticed; the other way round it is a duty again and reads as one.

**Left, not of this mend:** a published case names a cited time by "owed by ... to ..., due ..." for a prohibition too (case-document content.ts:804). That is what a PUBLISHED table says, so B2/Arch. And ui/matter's offer (Port's).

**Built** (head dbbfc6d7de): both left items are raised: ui/matter by the owed page (sm-b32-norms.md), the published words as a flaw on CitedOccurrence of slice/case-facts (p19/b33-raised/prohibition-published.md).
