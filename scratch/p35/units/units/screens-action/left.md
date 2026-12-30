# ui-action, the joint: what is left (30 December 2026)
**Pull request 1304,** ready, head `a041d1865a`, `main` of 4e4eacbbf (1298) in it. Not merged, `ci` not waited for. Typecheck, biome and `package-keys --since origin/main` clean on the head. body.md is its description; ids.txt has 74.

## Passed here, by `pnpm check` (logs in runs/, runs/progress.txt)
- On `d13563eaa`: found/rule-questions, slice/case-facts, case-document, case-judging, publication, case-drafts, import-keeping, import, docket, docket-signing, review-copies, case-check-forms, tool/case-checker.
- On `e0ca36cad`: slice/case-checks, case-preparation (and determinations, before its code changed).
- On `27b1617a8`: slice/determinations, success-records, action, action-dates.
- On `41927ef7d` (1294 in): slice/filings, case-signing, edge/words, ui/published, ui/case.
- On `a78325f65`: ui/action, ui/matter, ui/subjects.
- On `ded2c8f24`: ui/projects.
All before 1298 was merged in; nothing ran after it, as told.

## Still to run, by ci
- **ui/home:** no test failed. Its one suite passed at 05:50, but the pass wasn't kept, since the lander changed and committed ui/projects' test while it ran. The "FAILED" of 05:53 in progress.txt is the gate: "STOPPED before anything ran: main has changed what these rest on".
- **ui/interface, app/plane:** never ran here.
- ui/shell (CHECK_HOST), and what changed only in comments, wiring or set-up, or beneath (norm-binding, standards, analysis, norm-answers).

## Read by nobody but the lander
- `54e453244`: main with 1287, no conflict.
- `d13563eaa`: `openDraftings`, `openComparisons`, `openActionProposals` ask `isMadeAbout`. No case covers a run over a question there.
- `e0ca36cad`: a made-up act in case-checks after.cases.ts; act-named.md, line 72.
- `27b1617a8`: determinations `norms.ts` leaves out `days` from `Bound`, with a line in standing.cases.ts; success-records `moved.ts` seals an act (`State.sealed`), its secret drawn in `start.ts`. No case covers the seal.
- the commit "like-cases-screens: who must act on FilingsStart".
- `41927ef7d`: main with 1294. By hand: edge/words screens.ts (both, `screen.assistant.aside` out), ui/projects ops.ts (both), owed/set-aside.md.
- `a78325f65`: send.test.ts; `ded2c8f24`: projects.test.ts.
- `a041d1865`: main with 1298, no conflict.

## To know
- `canon merged --dry-run` raises three notices, all true: two for ui/case (unit 14b), one for ui/question (`finds`).
- ui/projects' list of what was set aside still says that draftings, dates of an action and comparisons aren't listed; their reads are here now, so a row for each can be built.
- slice/determinations has 64 bytes left in its contract, slice/docket 853.
