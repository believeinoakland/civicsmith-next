# br-route-2: account
Part 2 of asked work, on claude/br-route-2, stacked on claude/br-route (pull request 1227).

Built, by package:
- ui/feed: `startAssistantOn`; the table `asked_handed` (a note that a request was given to the assistant); `AskedRunReader` and `AssistsReader`, which the root gives; the item offers the act and says how the run stands. While the run works the request is in no list and no count.
- app/plane: src/asked-runs.ts, both readers, by `run_of_request`, `run_progress` and `my_ai` in the member's own call.
- ui/home: a row for the act. edge/words: the act, eight sentences on the run, three refusals of the feed's own and its words for `request_absent`; the buttons that ask say "Do it yourself, or start the assistant on it if you have one", but for the three kinds the assistant doesn't take now (judgments, respects, a wizard).

**A flaw of part 1, found and mended here.** `src/asked.ts` asks `read_candidate`, `pairs_to_judge` and `read_script` under the root's own name, and `PLANE_PACKAGE` (src/own.ts) didn't name their packages. Each call was refused `not_a_dependency`, which was read as "hidden": so `ask_for_respects`, `ask_for_judgments` and a wizard asked for from another were always refused `asked_unknown`. Pull request 1227 has it until this one lands. Now the packages are named, and `told` in src/asked.ts throws on `not_a_dependency`. The new case in app/plane asks for a wizard from a script, so `read_script` has run; `read_candidate` and `pairs_to_judge` were read, not run.

States of a run, as the member reads them: run_estimate, run_waits (they are to answer), nothing (works, or a wait that ends by itself), run_finished, run_nothing, run_stopped, run_bound, run_refused, run_broke_off. Why it can't be done any more goes before these.

Access: the reader of what is named is asked first at each look and press, so a request out of sight tells nothing of its run. What the run may see is judged by `assistantRoute` in the member's own call, unchanged; `proposals` counts only what the member may see now. The feed gives it nothing but the request as asked.
Retries: a stop between note and run leaves an open request; between run and answer, the next look finds the run. Each press takes back its own note alone. `assistantRoute` keeps one run for each member and request.

Tests: ui/feed asked.test.ts, app/plane assistant.test.ts and edge/words say.test.ts, each by `pnpm once` one time. `pnpm check` of the four folders twice: the first failed in edge/words alone (two lists in its tests lacked the new names), the second ran 5 tasks and passed (202, 197 of them held). main was merged in after it (0df60e637), all four folders type-check on the merge, and nothing was run again for that. No AI was asked: the worker is played in the test.
