# To run (the last reader or the joint, once, main taken in first)
- `pnpm check packages/slice/public-read packages/slice/answer-check packages/slice/run-web packages/app/plane packages/ui/ai packages/edge/words`
- Never run with its new case: packages/ui/ai/test/case-named.test.ts (`pnpm once` stopped: main changed what it rests on). Traced by hand. app/plane test/tools.test.ts with `read_case_words`: never run.
- slice/assistant uses `showDocument` and the check: its behavior changes for a CASE- id alone, which none of its cases has; the flow's own run of it is enough. slice/run-kinds: comments alone.
# Old cases made untrue: none found
Searched: CASE- ids in the tests of answer-check, run-web, assistant, ui/ai (only case-named); `read_case` as a tool (only app/plane tools.test, brought up to date); `.case` of `CaseWordsPage` (none).
# For others
- rf0e22: Arch to confirm that an address in a published case counts as found (read-1.md, 5).
