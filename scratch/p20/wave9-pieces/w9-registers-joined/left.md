# w9-registers-joined: part 1 of 2 is done (points a to c). Next: points (d) to (f), the words and the rest
Branch claude/w9-registers-joined, pushed; origin/main (836) is merged in, with no conflict. Don't merge it again unless a branch you need landed.
The unit's page is begun: docs/engineering/slices/port/owed/w9-registers-joined.md. Add there what ui/find needs (f).

## Built
- app/plane (src/compose.ts, src/own.ts): list, registers, bringingIn (slice/register-imports) started in that order; packages, readings, forgetters, RESTING, rebuilds, slots. `listed` = `{ registers: [], ...publicRegisters(view) }`. The federal case of program.cases.ts passes as it stood (`name_register`).
- slice/registers, src/keeping.ts: `reasonOf`; the member's own reason goes with admitRegisterPart, another member's by keepReasonBroughtIn of intake/review as the rows are held (then armCapture). Case: "a file that comes in beside a better one says why" (files.cases.ts). The world fills registerReasonKept.
- slice/register-list `openRegisterFile`: last argument `of?: "file" | "answer"`; an answer with the register's headings and no row is opened. slice/register-imports gives it in src/reading.ts and src/plans.ts. One case in each (register-list.cases.ts, sources.cases.ts). Such rows become `not_found`, all that an answer can say (SpeaksFor).
- slice/registers: comment of KeptOf.heldFrom. ui/subjects: imports, manifest, references, and the op name `register_number_subject`.
- Looked at, no change: recordSourceStatus (`found`), InterestSource's instant and addresses, file_altered and files_unavailable, headingReads (lo-2: the new code has none of its own).

## Runs
- `pnpm check` of the three slices: passed whole on the pushed code (119 tasks). app/plane: program and names tests passed; run it whole by `pnpm check packages/app/plane` at the end, since that was not done.
- The machine is loaded by other units: once the federal case failed with "storage operation exceeded timeout" at a load of 30, and passed alone. Run one or two packages at a time (memory).
- ui/subjects: its tests pass; its type-check waits for edge/words.

## What `pnpm typecheck` shows, all of it words (yours) or ui/find (the next unit's)
- edge/words, src/words/codes/slice-registers.ts: 57 `amendment` missing; 176 `period_unconfirmed`; 195 `keys_unready`. src/words/refusals.ts: 3137 codes missing; 3366 the codes now of slice/register-imports stand under slice/registers. package.json and tsconfig.json need slice/register-list and slice/register-imports. src/words/acts.ts, screens.ts, codes/index.ts and codes/intake-acquisition.ts name registers too.
- ui/find, type errors: registers-import.ts 169, 322, 419 (`stated` and `reason` are asked), 470 (`lastRead` may be null); registers-rows.ts 250 (address null), 334 (`lastRead` null).
- ui/find, its test "each op is asked for by its own name": alertServices, askForAlert, citeRow, connectAlerts, disconnectAlerts, identifierSubject, matchRow, setWatched, stopAlert have other names now: register_alert_services, ask_for_register_alert, cite_row, connect_register_alerts, disconnect_register_alerts, register_number_subject, match_row, set_register_import_watched, stop_register_alert. New ops, acts among them: settle_file, cite_difference, remove_row, set_register_standing_end, take_over_register_standing, expunge_register_words. The names are in src/declare.ts of the three slices; acts.ts of edge/words goes by them.

## Notices: none closed (no pull request yet)
Read, and met: on slice/registers n5xgxk5p4, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv, ne3tezdp4, n4df3fj3s, nkd028mj3, ns51gq5c6, ncfd20abg; on slice/register-imports n40j35hz8, n9ka54wtx, nwahwd564, ndxc5gnx7, nsf1swrdj, ngfk4knp9, np8nd3zgk, npy8e4dhw. I read whole those of slice/registers up to ndq3mkvfv, the rest by heading and the pieces' descriptions. None open on slice/register-list or app/plane; nae866m3v and ndjebgje8 are no longer open.

## Contract changes (users)
- slice/register-list openRegisterFile (one optional argument), NotThatRegister (words): slice/register-imports, done here.
- slice/registers keepRows, KeptOf: words alone. `canon merged --dry-run` would raise no contract notice.

## Technical decisions, with the tradeoff
- Whoever opens a file says whether it is an answer for one number. A part's whole file with no row is still refused `not_that_register`, so that an emptied file never tells every row gone. Tradeoff: its reading is still cut `headings_changed`.
- A reason that another member gave of the file is kept by intake/review and not by intake/gathering, which would file it as the wrong member's. Tradeoff: two ways to one place.
- In JSON an empty list has no headings, so found/register-files answers `no_rows`, and such an answer for one number still cuts the reading with the cause `source`, `no_rows`: nothing in it tells that it is that register. The rows held of the number aren't told. The checker should weigh whether that is right.

## For the blind check (coordinator)
Read whole: 4b2020c55, 65d49e0f8 (slice/registers), a7008a815, 02431d17b (slice/register-imports), and the two commits of this unit after the merge.

## Questions for Bob: none.
