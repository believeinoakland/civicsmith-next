# Reading 1 of br-rest-matter (2f949979f1), 1 January 2027. No test was run.
Read: every line of the commit, the functions around, their callers, the program's side (questions, open_plan, plan_timeline, read_action_plan, obligations_of), and the new test file against the code.

**Nothing of weight 1 to 3 was wrong.** Checked and right:
- `questions` with `asked_in` answers a project whose thinking the reader may not read as one with none; the sentences say "You can see no ...". `open_plan` doesn't ask that the project draw on the question.
- That the project doesn't draw on a question is said only where its whole list was read (both lists use the same states, so none is missing for its state).
- `read_action_plan` takes "" and refuses it as `plan_unknown`, whose words speak of a list: the links stand under it.
- What is ahead comes of dates of actions, phases and checkpoints, stages of an escalation and reviews: the empty sentence names these four and no more.
- `isOneWay` is the program's own rule (`unlike`, found/rule-questions `src/questions.ts`) turned round; `shown` never holds "not known".
- No older case speaks against it.

**Mended:**
- "72,000 GBP" reads "£72,000" (`src/figures.ts`; `src/harm.ts` had its own way for the same). No formatter could be imported (`moneyOf` is inside ui/ai), so the browser's own currency sign is used, as ui/ai and ui/home do; the digits stay the record's. The older case that looked for "0 USD" looks for "$0". New case in `test/not-known.test.ts`.
- One comment in `src/plan-seen.ts` that broke off.

**Seen elsewhere, not mended:** Civicsmith's own statement writes "GBP 72,000" and "$72,000" (`slice/case-facts` `src/says.ts` `amount`), a published case "GBP 72000" (`slice/case-document` `src/content.ts` `amountWords`). Both are of the case's branch, and what a case prints is signed. Weight 4.
