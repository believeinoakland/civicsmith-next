# br-route-4: account
Commits nobody else has read: 8c4183faa (a conflict still kept to a hidden project), 6b77a1bff (the work), a452ebac6 (merge of main with 1231, resolved by hand: PLAN_WORK's row is shared, but its asker's alone where a reply is named; `runOf` goes by `plan_options_reply`), 6c1e4b007 (one word in edge/words' test list), cfc6768c5 (merge of br-route-2, resolved to this branch's side).

Tests: `once` on ui/feed asked.test.ts and app/plane program.test.ts while they failed; then one `pnpm check` of ui/feed, ui/home, app/plane, edge/words, intake/interpretation, kernel/credentials. All passed but edge/words' list of types, mended, and edge/words checked again: passed (check.log is the first). After the last merge nothing was run but app/plane, for 8c4183faa: passed. Only code of br-10f-2, on main, came in. Type checks of ui/feed, app/plane and edge/words pass on it.

New tests: three cases in ui/feed asked.cases.ts, those of the paper's row. Added to cases that stand: app/plane program.cases.ts (a second member joins the project; the root's sight of a member who isn't calling, for the seven shared kinds that can be asked there), interpretation (the request given back to who asks by it), ui/home (the three acts). Not covered by a test: the sight of a member who isn't calling for a pair of sides, a contradiction's candidate, an action, a letter, a determination and a comparison; read in the code alone.

For the reader to look at:
- `toldOf`, `stillSo` and `projectsOf` in ui/feed src/asked-whose.ts; `projectsOf` and `mayBeAskedReader` in app/plane src/asked.ts.
- `behind` of the row for respects (app/plane src/asked.ts): a conflict that only a hidden project's members see yet stays with its asker where the request names no project. Its comment could be plainer; reword it with your own mends, since a change there runs app/plane's tests again.
- Every open request of the team is looked at for each reading of a queue (`listedFor`), as the paper has it for the asker's own. Not measured.
- asked_handed's key became (request, by_actor), in its first migration, since nothing is installed.
