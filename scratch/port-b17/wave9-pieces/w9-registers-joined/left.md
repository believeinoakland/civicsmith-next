# Finished: this branch lands by claude/w9-registers-family. Read description.md first; it governs over what stands below
The last commit (nz270fskv: an address cut back is told as null, `origin_changed` in rowsMovedAfter) came after the blind check, and only its author has read it.
Next: claude/w9-registers-family (merge main, ui/find by the owed page, the landing).

---- the earlier account ----
# w9-registers-joined: both parts done (points a to f), pushed on claude/w9-registers-joined
origin/main is merged in as of 836. main is at 839 now, with 6b90aa5dc in edge/words: the landing merges it.

## Part 1, the joining (its commits: c667859c2, b77b1cdc6)
- app/plane starts slice/register-list, slice/registers, slice/register-imports in that order, with packages, readings, forgetters, RESTING, slots and rebuilds. `listed` = `{ registers: [], ...publicRegisters(view) }`; `hidden` is given to slice/register-imports.
- slice/registers `keepRows` gives a lesser file's reason on: its own member's by `admitRegisterPart`, another member's by `keepReasonBroughtIn`.
- The known fault is mended: `openRegisterFile` opens an answer for one number with the right headings and no row; the rows held of it are `not_found`. One case in each package.
- ui/subjects takes `registers` and `identifierSubject` from their new packages.
- Looked at, no change: `recordSourceStatus`, `InterestSource`, `file_altered`, `files_unavailable`, `headingReads` (lo-2).

## Part 2, the words and the rest (the two commits after these)
- edge/words: `codes/slice-registers.ts` parted in three (`slice-register-list.ts`, `slice-registers.ts`, `slice-register-imports.ts`), and `found-register-files.ts` new, for why a file can't be read. New refusals, facts (`register`, `name`, `reads`, `status`, `at`), `period_unconfirmed`, `keys_unready`, the role `amendment`. Acts bear their ops' present names; `settle_file` and `cite_difference` are new; four that ask outside moved to WARNED_ACTS. `expunge_register_words` speaks of older words alone (716). No `older_file`. Three screen sentences ask for a reason and say that whoever reads the file reads it (`screen.registers.better-*`).
- Three small mends in the pieces, for the checker to read: slice/register-list tells `page_address` for a register's own address (src/judge.ts); slice/register-imports names intake/fetch as the owner of an alert service's `reason` (src/alerts.ts), and writes `set_going` when a member sets a watch going again (src/imports.ts), where it wrote `member_chose`.
- slice/register-imports, test/workers/joined.cases.ts: the three crossing cases of point (e). They stand there since that world starts all three packages.
- Page: docs/engineering/slices/port/owed/w9-registers-joined.md, with what ui/find needs and a table of the vocabularies that moved.

## Runs, all passed
- `pnpm check`: edge/words with slice/looks, then edge/words again after its last change; app/plane, slice/register-list, slice/register-imports, ui/subjects. slice/registers was checked in part 1 and hasn't changed since.
- Package keys are right for all five. `canon merged --dry-run`: no contract notice.
- ui/find doesn't type-check, as expected, and wasn't run. No walk, no whole suite.

## For the blind check
- Read whole: 4b2020c55, 65d49e0f8 (slice/registers), a7008a815, 02431d17b (slice/register-imports), and this unit's four commits after the merge.
- An empty JSON answer for one number has no headings, so it still cuts the reading with `source`, `no_rows`. Weigh whether that is right.

## Contract changes, with their users
- slice/register-list `openRegisterFile` (one optional last argument), `NotThatRegister` (words): slice/register-imports, done here.
- slice/registers `keepRows`, `KeptOf`: words alone.
- Part 2 changed no contract.

## Notices: none closed, there being no pull request yet
- Read and met, on slice/registers: n5xgxk5p4, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv, ne3tezdp4, n4df3fj3s, nkd028mj3, ns51gq5c6, ncfd20abg.
- Read and met, on slice/register-imports: n40j35hz8, n9ka54wtx, nwahwd564, ndxc5gnx7, nsf1swrdj, ngfk4knp9, np8nd3zgk, npy8e4dhw.
- Part 1 read those of slice/registers whole up to ndq3mkvfv, and the rest by heading and the pieces' descriptions. nae866m3v and ndjebgje8 are no longer open.
- The landing runs `canon notices` anew for the three slices and ui/find, and adds n8069cb71 and ny06faz37 on ui/find.

## Technical decisions, with the tradeoff
- Whoever opens a file says whether it is an answer for one number. A part's whole file with no row is still refused. Tradeoff: that reading is cut `headings_changed`.
- A reason another member gave is kept by intake/review. Tradeoff: two ways to one place.
- What a refusal tells is worded in each package's main vocabulary, since the lookup reads that alone, and the rest in vocabularies by type. Tradeoff: two codes ui/find asks for, `amount` and `words` of `registers`, still compile there and now say something else. The page says so.
- `no_rows` has words of its own for registers, since the shared sentence is about two versions compared. Tradeoff: two sentences for one code.
- The copy put back is tried by emptying the tables that never leave and the derived files, then the three rebuilds in order, at three places of a reading and not at each write. Tradeoff: the export and restore programs themselves aren't in it.

## Left to claude/w9-registers-family
- ui/find, by the page; the landing; CourtListener's answers, untried with a key, said in the description, and their row in OWED.md put under slice/register-imports.

## Questions for Bob: none.
