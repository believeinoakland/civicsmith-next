# Left of (e) to (g) of item 1415
Built and pushed on claude/sm-b31-after, origin/main taken in (73ea8bdbc). To come: a reader, for these and for (a) to (d), then the suites, once.

## To run, once
The list of ../b31-after/left.md stands as it is: pnpm check packages/substrate/time packages/found/ai-jobs packages/slice/answer-check packages/slice/run-kinds packages/slice/assistant packages/edge/words packages/ui/ai packages/fleet/agent
- Passed by `pnpm once` on the code as it stands: set-apart.test.ts of found/ai-jobs, slice/assistant and ui/ai. Types of these three, slice/answer-check and edge/words too. app/plane's types weren't run: it reads neither `AnswerSearched` nor `AnswerFromRecord`.
- Every pass of found/ai-jobs, slice/assistant and ui/ai from before no longer counts, since their code changed.
- Changed old files not run: those under "Old cases changed" in pr.md. The two pins were computed by test/pin.ts on the cases' own data, and not by running the files.

## Needless runs
None.
