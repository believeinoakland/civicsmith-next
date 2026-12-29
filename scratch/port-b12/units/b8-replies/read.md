# slice/plan-replies, read blind (29 December 2026, Port B #11)
Read: the entries, all six open notices, the items named, the table of slice/answer-check, asked-work.md, then `git diff origin/claude/sm-b11-plans...HEAD` whole at 3bac523c3, then the writer's notes. Commits: 3881586e2 (the mend, in code), 1e4fe3670 (the merge of claude/sm-b11-plans, three conflicts in app/plane).

## Found
1. MENDED (3881586e2). A run could propose for another plan than the one it was asked about. The request and, for other tools, the project are put in by code; the plan was whatever the AI wrote, and `proposeOption` asks only that the run sees it. A run over one project sees plans of no project too, so words drawn from that project could have stood where the whole team reads them (gnxwr1, 5cnh6y; the assistant's rule "proposing"). Now `ofAsk` (new and optional in `ToolGiven` of slice/run-kinds) puts the plan asked about in its place: app/plane gives it, slice/assistant uses it. One case of each package's tests extended, none added.
2. The merge: `handOverJudge` has main's `stands` (analysis) and this branch's `planned`, in that order. A comment there said that a plan must be open; a paused one may be handed over, so it says "not closed".

## Looked at and sound
- Sight: a proposal is judged by its names each time, held, adopted, set aside or expunged; one hidden is unknown to every act, and `withheld` is said of the whole plan. Let in by a published case, a caller sees none: nobody can judge a proposal's id, so `tellsOfSource` is true.
- Adopting twice, or by two: the second is `proposal_unknown`, judged in the transaction. Plan closed: `plan_closed`. Member gone or no participant: the plan's own code. A proposal whose document is gone or limited since is judged again by `adoptInto`.
- Reasons: `NOT_WRITTEN_YET` reaches no row, since adoption asks `reasons` first; an AI's `why` of a dependency is `arguments_malformed`; a mark in a reason too.
- An accusing sentence of an AI's is held back by slice/assistant (`accuses`), summary, detail, says and why alike. A member's own proposal isn't looked through, as nothing in a plan is (paper.md, 2.1).
- A reply: one row for each entry and plan; `start` keeps one run for each request; two replies meet in `unless`. If `on` itself fails, nothing is kept and the receipt is empty, as if switched off; the reply stands and the Status offers to ask.
- Expunging and holds: the hold is asked over the plan, whose project the record tells. Nothing ever deletes a question, norm, determination or consequence whole, so no proposal is lost to view by its support going.
- Asked-work's `take` refuses nothing here; the row for PLAN_WORK is on the page under "Owes".

## Told, not mended
- Of the size of check's looks: main's own. See the report; main has it measured (be79d362f) and a notice on `shapes` of kernel/ops.
- A run over an open project may read a document limited to that project's members, and what it proposes is read by whoever sees the plan. So it is with every tool that proposes, and with a member's own words; no rule here says otherwise.
- A plan of no project with one limited matter can't be handed over by hand (`runMayRead`), though a reply may start a run for it, which sees the plan without that matter.

Checked: `pnpm check` of the seven packages this branch changes, once, at 1e4fe3670: passed (19 tasks ran, none failed).
