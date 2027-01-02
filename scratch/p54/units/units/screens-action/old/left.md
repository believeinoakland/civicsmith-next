# ui-action with br-joint-35: what is left (30 December 2026)
Branch claude/ui-action at b6c666480c, pushed, worktree /home/user/ui-action. In it: ui-action, claude/br-joint-35 (9692f911be), and of Port B one commit alone, bf9d781f37 (`setAside` of ui/shell, with its words). origin/main is in (c414b763b1). **No test was run.** Typechecks, biome and `package-keys --check --since origin/main` are clean. body.md and ids.txt are for the one pull request of both.

## First
Pull requests 1288, then 1287, land; 8b (claude/sm-b14-binds) goes on top, as br-joint-35/left.md says. Then origin/main in, biome, typecheck of all below, `package-keys --check --since origin/main`.

Tried on 30 December, not committed (`git merge-tree`, 44647bf0d3 with 20629a99be of claude/sm-b14-binds): three files conflict, packages/slice/case-checks/src/pins.ts, packages/slice/success-records/src/act-told.ts and src/for-cases.ts; all others merge by themselves. With origin/main as it was then: docs/engineering/slices/port/owed/material-trait.md alone.

## The one list of runs
In this order; in each package first `pnpm -w once` for the files named, until each passes, then its one `pnpm check`. This takes the place of the table in br-joint-35/left.md.

| Package | `once` first |
|---|---|
| found/rule-questions | test/acts |
| slice/case-facts | test/acts |
| slice/case-document | test/rules (new) |
| slice/case-judging | - |
| slice/publication | test/publication (changed set-up) |
| slice/case-drafts | test/declared (changed here), test/case-drafts (new) |
| tool/case-checker | test/program, rules, specification |
| slice/import-keeping | test/keeping (new) |
| slice/import | - |
| slice/docket | test/docket (new) |
| slice/docket-signing | test/preparing-filings, placing-filings (new) |
| slice/review-copies | test/review-copies (new) |
| slice/case-check-forms | - |
| slice/case-checks | test/cut-rules, person-facts, after (new); chosen |
| slice/case-preparation | test/agreeing, signing |
| slice/determinations | test/removing (new), named, comparing, said |
| slice/success-records | test/act-told, for-cases |
| slice/action | test/carrying (new) |
| slice/action-dates | test/removed (new), proposed |
| slice/filings | test/imported, stating |
| slice/case-signing | test/signing |
| edge/words | test/bound, say |
| ui/case | test/docket, ceremony, case (new cases) |
| ui/published | test/published |
| ui/action | test/action, action-page, send, counsel, request |
| ui/matter | test/matter |
| ui/projects, ui/home, ui/interface, app/plane | - |

Left to ci: ui/shell (names CHECK_HOST; Port B's case of `setAside` in test/view hasn't run here, nor has the piece as changed by us); and what br-joint-35/left.md leaves to it, but app/plane, which our part changes.

## Read, and by whom
- d51c128c2 read whole by this worker, new to it: no fault.
- c36601ea12, 80f3e91650, 3c848a5b0f, and the new cases of ui/action, ui/matter, ui/case, slice/docket, slice/docket-signing and slice/case-drafts: read by a second worker; no case was found that would fail.
- 44647bf0d3 read by a third worker, new to it: one fault, mended in b6c666480c (Matter: comparisons that couldn't be read stood under no heading).
- Read by nobody but its writer: b6c666480c (that mend; `suggestedAside` of ui/case now `refreshed`; a case for each in test/matter and test/case).
- Written beside it: the table's "new" cases of ui/case, ui/matter, ui/action, read by their writer line by line against the code.

## To know
- **Port B:** bf9d781f37 took the word `screen.assistant.aside` away, which ui/ai here still uses; it is put back. Once claude/sm-b15-aside-screens is in, take it out again if nothing uses it (packages/edge/words/src/words/screens.ts).
- **Port B:** `setAside` was changed in one place (src/kit/aside.ts): the mark stands before the words, since as a row's own column it took half of a phone's width.
- Docket's open suggestions are still read for the whole team, 200 at once (it says where there may be more); those set aside are read by the case's project.
- Matter offers no removal of one comparison by its id, only of those that name something gone; nobody asked for it.
- `beforeStarting` of an option of a plan (slice/plans `refusedFor`) and of a letter (slice/filings) still give codes alone.
- ntky5p503 and n43c6npn9 wait for item 1229's unit (Port B), nebxk0z4n for unit 14b.

## Drawn
look/ of this folder: `start-refused`, `action-aside`, `m-new-aside`, `case-aside`, `docket-aside`, `docket-only-aside`, `m-only-aside`, `m-response`, wide and phone; pictures in look/out.
