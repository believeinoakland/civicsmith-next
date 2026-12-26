# `w9-registers-joined`: the three pieces of the registers started together

`slice/register-list`, `slice/registers` and `slice/register-imports` joined with `main` as of 836, for `claude/w9-registers-family`, which brings `ui/find` into step and lands all of it.

## Met

- `app/plane`: starts the three in their order, each with its own holds; the packages, readings, forgetters (`slice/register-imports` before `slice/registers`), `RESTING`, slots and rebuilds, as [`w9-registers-contracts.md`](w9-registers-contracts.md), "Owed by others", has them. `interestSource`, `registerInterestTurns` and `standingBehind` take the handle of `slice/register-imports`, which is given `hidden`.
- `app/plane`, of [`sp-5.md`](sp-5.md) and [`ps-2.md`](ps-2.md): `listed` gives `slice/register-list` the limits and the words of `publicRegisters`, so the federal limit is told of every team, and a file's name is read by the profiles' words.
- `slice/registers`, `9pvqmf`: the reason a member gave for a lesser file stays with each document kept from it. That of the member whose bringing in it is goes with `admitRegisterPart`; one that another member gave of the file is kept with `keepReasonBroughtIn` of `intake/review`, as theirs, in the commit that holds the rows.
- `slice/registers`: the comment of `KeptOf.heldFrom` says what is told while a scanner gives no answer.
- `slice/register-list`, `slice/register-imports`, the known fault of [`w9-register-imports.md`](w9-register-imports.md): an answer for one number with the register's headings and no row is opened, and is read as one that has none of that number's rows. The rows held of it are then `not_found`, which is what an answer can say of a row (`SpeaksFor`). So is one that names no heading: an empty list in JSON, by itself or in an object that tells of no error, or blank text where the headings stand elsewhere. A body of no bytes at all is `source_failed` by `intake/fetch`, and stays a failure of the source. A part's whole file with the right headings and no row is refused `no_rows`, no longer as another register's.
- `slice/registers`, `9pvqmf`: a file that its source says is unchanged is judged against the better files held as it is given again, so its reason is still asked for (`WhyLesser`).
- `slice/registers`, `d5kpaf`: a removed row is known by each key its register ever had, wherever the file has that key's cells, though another column of then is gone from it.
- `slice/registers`, of [`lo-2.md`](lo-2.md): nothing is left to do. The package written anew has no `headingReads` of its own, and `slice/register-list` asks that of `found/register-files`.
- `slice/registers`, `slice/register-imports`, of [`ms-1.md`](ms-1.md) and `npy8e4dhw`: looked at, and right as they are. A kept file has no address, so `slice/registers` alone tells of its change and names nobody in `found`; `slice/register-imports` calls `recordSourceStatus` nowhere, tells the addresses of each interest, keeps the instant with the reading, and takes a member's own reading under way as the turn.
- `ui/subjects`: takes `registers` and `Register` from `slice/register-list`, and `identifierSubject` from `slice/register-imports`.
- `edge/words`, of the pages of the three pieces, "Owed by others", and [`fg-registers-papers.md`](fg-registers-papers.md): the words stand under their packages. `codes/slice-registers.ts` is parted in three, and `codes/found-register-files.ts` is new, since a refusal and a reading that was cut tell why a file can't be read by that package's codes. The acts have the names their ops have now, and those that ask a source outside are warned of. `expunge_register_words` speaks of a register's older words alone (item [716](../../../../harvest/rulings/716.md)). `older_file` has no words.
- `slice/register-list`: a register's own address is told as the `field` `page_address`, since `address` is what a column reads as (`reads`), and one code has one word.
- `slice/register-imports`: `source_unread` of an alert service says whose code its `reason` is, by codes that have words; and a watch that a member sets going, the first time or again, says so in the import's history (`set_going`), where it had said that a member chose not to watch it.
- `slice/register-imports`: what `intake/fetch` told of a refusal goes along with `source_unread`, of a file, of the headings and of an alert service: `why`, `status`, `size`, `bound`, the browser's fault and from when to ask again. A file of headings that can't be read says so by the code of `found/register-files`.
- `edge/words`: `body_interrupted` has words, under `addresses` and `fetch`; `source_unread` speaks of the site, whichever it is, and `connect_register_alerts` has its own next step.
- `slice/register-imports`: `test/workers/joined.cases.ts` tries what crosses the three packages, by three cases: a register named, imported for a project, read twice and a row removed; an older file and one of another period brought in afterward; and a copy put back in the midst of a reading, with no table that never leaves and no derived file.

## Owed by others

- `ui/find`, by `claude/w9-registers-family`, where it doesn't compile: `src/registers-import.ts` (`planImport` asks `stated`, `importRegister` `confirmed` and `reason`, `readImportAgain` `stated` and `reason`; `lastRead` may be `null`), `src/registers-rows.ts` (a file's address and `lastRead` may be `null`), and every `codeWord("registers…", …)` whose vocabulary moved:

  | Was | Is |
  |---|---|
  | `registers.register-kind`, `registers.name-part`, `registers.register-form` | `register-list.register-kind`, `register-list.name-part`, `register-list.register-form` |
  | `registers`, of what a column holds, a day's order, or why a column is left out | `register-list.column` |
  | `registers`, of a figure (`how`, `why`), who can read a register, where it is listed from, how a file came | `register-list` |
  | `registers.plan-count`, `registers.reading-cut`, `registers.alert-not-running` | `register-imports.plan-count`, `register-imports.reading-cut`, `register-imports.alert-not-running` |
  | `registers`, of why an import isn't watched, what a reading does, for whom and from where, an alert service | `register-imports` |
  | `registers`, of a row's standing, a file's `of`, `not_told` | `registers`, as before |

- `ui/find`, by the same, where it compiles and says something else: `codeWord("registers", "amount")` and `codeWord("registers", "words")` of `src/registers-listed.ts` are parts of a filter and of a file's standing now, and what a column holds is `register-list.column`. `whyNot` of `src/registers-watch.ts` is given the owner `@civicsmith/slice-register-imports`.
- `ui/find`, by the same, `src/ops.ts`: `register_alert_services`, `ask_for_register_alert`, `cite_row`, `connect_register_alerts`, `disconnect_register_alerts`, `register_number_subject`, `match_row`, `set_register_import_watched` and `stop_register_alert` in place of the names there. Its test takes the items of `slice/register-imports` and `slice/registers`, which passes on those of `slice/register-list`.
- `ui/find`, by the same, acts and reads no screen asks yet: `files_of_register`, `settle_file`, `rows_between`, `cite_difference`, `read_row`, `remove_row`, `register_reading_rows`, `register_import_readings`, `set_register_standing_end`, `take_over_register_standing`, `expunge_register_words`. `remove_row` and `expunge_register_words` ask for the password.
- `ui/find`, by the same, words that are ready for what [`fg-registers-papers.md`](fg-registers-papers.md) and the pages of the pieces ask of its screens: what a file covers (`register-list.covers`), and where it says so (`register-list.passage`); how its date is known (`register-list.dated`); its standing (`calc.standing`); its place among the others, and why it came in (`registers`: `last`, `earlier`, `out_of_order`, `none_given`, `none_needed`); two files side by side (`registers.between`); a row that amends an entry not held (`registers.not_held`); a column of amendments (`register-list.amendment`). That a better file is held, why this one is brought in too, and that whoever reads the file reads the reason: `screen.registers.better-held`, `screen.registers.better-why`, `screen.registers.better-why-help`. A sentence that belongs to a screen alone, such as that nobody confirmed a period or that rows weren't searched, is that unit's to write.
- `slice/case-facts`, `slice/case-document`: `RowExtract.says` has words under `registers`, as a member reads them. How a published case says it is theirs.

## Must act

- `slice/register-list` `openRegisterFile`, `NotThatRegister` -> none: `slice/register-imports` says here which files are answers for one number, and tells a part's file of no rows by `no_rows`, which its acts and `ReadingCut` had already.
- `slice/registers` `KeptOf`, `keepRows` -> none: words alone, and a reason that now stays with the document too.
