# w9-registers-family: part 1 done (points a and b), pushed on claude/w9-registers-family. Next: points (c) to (f), then the landing
Read claude/w9-registers-joined's left.md and description.md beside this one (../w9-registers-joined/); both still hold.
origin/main as of 845 (4cefa663a) is merged in once; on conflict only edge/words outside/refusals.ts, both sides kept.

## Built (packages/ui/find, packages/edge/words/src/words/screens.ts)
- (a) `src/ops.ts`: the ops' present names; `registers`, `nameRegister` and the like from `slice/register-list` (new dependency, manifest, tsconfig, lockfile). Every vocabulary that moved. `lastRead` null (`lastReadSaid` of registers-seen.ts). `since` of a kept address (`placeSince`), a kept file beside its register's name, an address told no more, `unsearched` (registers-rows.ts). Alerts' reasons under slice/register-imports. No act removed a whole import, so none went.
- (a) correcting a register starts from `Register.stated` (registers-listed.ts): what isn't chosen stays; offered also while the team holds it, when files, columns and key stay as they are. A column can be one of amendments.
- (b) `src/registers-files.ts` (new): the sayings `coversSaid`, `datedSaid`, `standingSaid`, `cameSaid`, `addressSaid`, `fileRow(SourceFile)`; the fields `fileAsked`, read by `statedOf`/`allStated`; `besideBetter`. Used by the plan and by the row of an import whose reading was cut `period_unconfirmed` or passed over `unsaid` parts (registers-import.ts). Memory: `stated`, `covering`; reading `zone`.
- `behind` of a plan and of a reading; why a source failed, by its code.
- One test for (b), old ones in step: 26 of `test/find.test.ts` pass, type-check clean, biome clean. Not run: `pnpm check` of ui/find and edge/words (yours, once each).
- `ui/find/CLAUDE.md` (table, rule 11) and `ui-drawings.md` (the line on Public registers): add yours to both.

## For part 2
- (c) and (d): put them beside `registers-files.ts`; `fileRow` already says a file's period, date with how it is known, standing in the source's words, origin. Still to add: order, that nobody confirmed it (`confirmed`), `why` with the reason or its lack (words `registers.none_given`, `none_needed`), and `settleFile`. For that, `fileAsked`/`statedOf` serve: make a `FileAsked` with `name: file-<id>`, `covers: file.data.covers`; `settleFile` takes `said: FileSettled` with no `part`. A standing said by a member isn't asked for anywhere yet; `Stated.standing` is always null.
- Ops to add: `files_of_register`, `settle_file`, `rows_between`, `cite_difference`, `read_row`. The rows show `versions` as a count alone.
- `readImportAgain` always gives `reason: null`: it isn't known then whether a better file is held. The kept file says `none_given` after, and (c) asks there.
- Without a team's time zone a file can't be dated (`screen.find-in.zone-needed`), as in Find in this.
- (f): the page w9-registers-family.md isn't begun. Still owed by ui/find after this family, from OWED.md: an import's earlier readings and their rows, another last day, taking over, removing a row or older words, naming a register of several files or of two names in parts. The OWED row "What was said of how a register a member named is read, whole" (`slice/registers`) is met.
- `edge/words`: words `look-first` and `look-first-says` are gone; about 40 `screen.registers.*` are new. No code or type of codes was added.
- The last commit of the joined branch (nz270fskv, e5603ba46) is still read by nobody but its author.

## Contract changes: none in this part. Users: none. Must act: none.

## Notices
- Taken: n8069cb71 and ny06faz37 (ui/find): met for (b) (confirm the period, state the date); the rest of ny06faz37 (two states side by side, citing the difference) is point (d). None closed, there being no pull request.
- Looked at anew on 26 December: the 19 on slice/registers and 8 on slice/register-imports are those of the joined description; none on slice/register-list.

## Technical decisions, with the tradeoff
- What a member says otherwise of a file (period, date) is worked out anew before it is begun, by a second button. Tradeoff: one press more; but `importRegister` would refuse it as `plan_stale`, and the figures would be of another period.
- Each part is confirmed by a choice of its own, nothing chosen beforehand (`jszacq`). Tradeoff: a register of many parts asks as many presses.
- One reason serves all lesser files of an import, as `importRegister` takes one. Tradeoff: two files can't be given different reasons there; `settleFile` can.
- Of a register of several files, correcting leaves the files where they are. Tradeoff: such a one is named and moved only outside this screen.

## Questions for Bob: none
