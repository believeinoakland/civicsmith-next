# Account: asked-again

- Branch claude/sm-b12-asked-again, pushed; origin/claude/sm-b12-look-asked merged in at 53baa6fda. No pull request.
- Test runs: `pnpm check packages/slice/assistant` four times. The first two failed on one wrong expectation of the new test (who "cy" is in the test world; the code was right). The third passed. The fourth was needed because the merged branch changed src/looking.ts; I should have merged before the third.
- `pnpm once` of app/plane's assistant.test.ts: passed. A first try named the cases file, which can't run by itself. It ran before the merge of look-asked, which changed looking.ts by one line, and was not run again.
- edge/words was not run: no new type of codes.
- Not proved by a test: a request's run in a team's copy put back; expunging while a run for the same request is being opened; proposals of the first run standing as the second opens. All three were read in the code only.
- ui/feed still answers `asked_run_ended`: on the owed page and in pr.md, not changed here.
- No notice raised or closed by hand.
