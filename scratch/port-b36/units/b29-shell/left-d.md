# Builder D: what is left

## To run (once, after the reader's mends)
pnpm check packages/slice/ai-accounts packages/slice/ai-catalog packages/slice/ai-use packages/ui/ai packages/edge/words packages/substrate/ties packages/substrate/analysis packages/substrate/datasets packages/substrate/time packages/slice/citing packages/slice/project-stances packages/slice/contradiction-acts

Already passed by `pnpm once` (one run, 4 of 4): test/rungs.test.ts of ai-accounts, ai-catalog, ai-use; ui/ai test/taken-again.test.ts.
Types: passed for the ten packages of the first list with all that rests on them; for substrate/time and slice/project-stances alone (no declared type of theirs changed, so what rests on them was not run again).

## Old cases
Searched by reading: ui/ai, ui/question, ui/entry, ui/document, ui/projects, ui/subjects, app/plane, e2e/journeys, edge/words and the slices and substrates named. Only slice/contradiction-acts test/declared.test.ts counted a rung; it is brought up to date. The screens' cases look at which acts are drawn, not at their weight.

## For others
- Builder A (acts.ts, no mark where a reasoned act's screen asks none): needed for group_legs, state_objective, close_project, acknowledge_for_case, accept_for_action.
- Builder B: redact_document `reason: "own"`. ui/entry setup.ts `choose_assistant` needs no key: one act, one team, chosen once.
- Port: begin_determination, no mark, by Arch's second answers (5).
- `canon merged --dry-run` names seven notices "who must act is not stated", none from a contract this branch changed: slice/ai-accounts, slice/ai-use, slice/find, substrate/analysis, substrate/analysis-proposals, ui/feed, ui/shell. They come with the joint (br-looking, br-save-once); whoever keeps the joint states them.
- A known limit: a team's key that Cloudflare refuses, taken away, given anew and refused again while the same page stays open keeps the resting button until the page is loaded anew (an ended key tells no day to tell it apart by).
