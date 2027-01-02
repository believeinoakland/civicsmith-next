# Every deletion that the store's mechanism wouldn't catch (item 1349, finding E)

31 December 2026, on claude/br-hold-1 (main and the walk's mends). Searched by script over all of `packages/*/*/src` (`../br-hold-1/tools/find.mjs`, read with `show.mjs`): 2,358 statements that delete, update or replace, and the calls that remove files. The script follows names from the work of each `askHold`, from `expunge`, from what takes a `HoldAnswer` and from `whenExpunged`. 1,241 stand inside an asking by that reading; of the 1,117 others each DELETE, blanking and REPLACE was looked at in the list, the UPDATEs in files and functions named for removing, and the doubtful ones were read in the code. **The script goes by names, so "inside" may be too generous where two functions of a package share a name**; where that could matter (the separate askings at the end) the code was read.

"Caught" means: the store copies the rows by itself, since they go in a commit that the work of an asking opens.

## 1. Not caught: to be mended before or with the switch

| Where | What goes | Why it isn't caught | What it needs | Landing |
|---|---|---|---|---|
| `intake/inbox/src/consumers.ts:56` `followGone` | all that a sender gave with an item, once its document is expunged | nobody is asked | `askHoldOf({over: whole, follows: document, ground})` round the commit of each document | 2 (finding D) |
| `intake/sources/src/genuine.ts:75-79`, called by `consumers.ts:27` `followGone` | what members wrote to show a document genuine | nobody is asked | the same | 2. **New: not in any list until now** |
| `intake/inbox/src/senders.ts:153` `releaseSender`, called by `intake/sources/src/consumers.ts:86` `letGo` | who a sender was, after their last item was cleared or removed | the item goes in an asking, its sender in a later commit of another consumer, with none | `askHoldOf({over: whole})` round `followItems` where it lets a sender go; the source itself can't be named as followed, as no removal was of it. Locked copies of an item without its sender would be half an item | 2. **New** |
| `intake/captured-files/src/bytes.ts:42` `removed` | a file's bytes (R2) | storage, not a row; in a later run | `isLocked(store, capture)` in `mayGo`; and `fileGoes` in `letFilesGo` (`naming.ts:42`) for each name that goes: `of` the document, whole for `document`, a part for `part`, `entry` and `waiting_copy` | 1 |
| `slice/import-keeping/src/files.ts:259` `dropOne` | bytes of an imported edition (R2) | the same | `isLocked` beside `isNamed`; `fileGoes` where a removal lets a file go (`removing.ts:260` and on, through `mayDrop`) | 1 |
| `intake/inbox/src/consumers.ts:114` `dropFiles`, with `clearItem` and `removing.ts:110` | the file of a knock or an item | the row that names it goes in the asking; the name `OUTSIDE` in captured-files goes in a later commit with none, so captured-files can't tell the store | `fileGoes(tx, {digest: capture, of: item, isWhole: true})` where the item's rows go, in the inbox itself | 2, with the inbox. **New: without it a discarded knock's file is lost though its words are locked** |
| `slice/steps/src/planning.ts:219` `deleteRun`, `write.ts:101` `removeStep` | a step never begun, its words, its proposals | nobody is asked | `askHoldOf({over: whole})` | with `slice/steps`, 3. Until then it goes for good, as today |
| `slice/understanding/src/notes.ts:76-77` `deleteNoteRun` | a private note | nobody is asked | `askHoldOf` with `own` | 1 (inert till the switch) |
| `slice/steps/src/costs.ts:93` `removeRun` | an entered cost; amount and currency stay in the act, its other words go | nobody is asked: a member takes back their own entry | the same one line as `delete_step`, as the package changes anyway | 3 |

## 2. Caught only if the package keeps one rule

| Where | What | What to keep to |
|---|---|---|
| `kernel/passages/src/expunged.ts:304` and the 21 packages of `whenExpunged` | rows blanked by `remove` and `elsewhere` | caught, all of them. The hook **`marks` runs in a commit with no asking** (`readDeletions`). Read in each: money, datasets, time, obligations, norm-binding, norms, money-sums, analysis, entities and organisations only tell of it there, or mark a row as withdrawn; `slice/contradiction-acts` deletes there (next line). Nothing that holds words may be blanked in `marks` |
| `slice/contradiction-acts/src/consumer.ts:70-74, 148, 162-163, 199` | HELD_CLAIM, HELD_LEG, HELD_ABOUT, HELD_AMOUNT, HELD_CONCERN | not caught, and needn't be: digests of words and ids, made from questions and facts, and made again from them. Their sources are locked where they go |
| `slice/litigation-holds/src/left-words.ts:67` | what a hold kept of an AI's words | goes in an asking on purpose when no hold stands |
| `slice/steps/src/consumers.ts:208` with `costs.ts:176-187` | messages between owners | caught (its loop is synchronous); it then hears "none" and clears on the day |
| `ui/feed/src/asked.ts:245`, `slice/steps/src/consumers.ts:180` | what a purge left | after a purge alone, which a hold refuses |
| `intake/sources/src/paid.ts:89`: `cutFetchedAddress`, `cutHandOvers`, `cutAddress`, `cutInReasons`, `cutGathered` | addresses that hold what a member searched for | caught: all run in its one commit |
| forgetters given to `intake/withholding` (`attestations` 853, `fetch/archive` 116, `file-safety/forget`, `file-tools/start` 49, `safe-views/forget`, `operations/forget`, `standing/forget`, `sweeps/forget`, `register-imports/forgetting` 60-115, `interpretation`, `gathering/forgetting`, `text/clearing` `forgetText`) | rows about the document | caught: they join the commit of `removing.ts:210` or `giving-way.ts:38` |
| `kernel/record/src/deletion.ts:70-72` | the document's row and edges | caught for the same reason; the same of `slice/content` and `slice/question-keeping/src/raised.ts:212` |
| `slice/case-evidence/src/consumer.ts:120-135`, `docket-inbox/src/consumer.ts`, `assistant/src/forgetting.ts`, `understanding/src/consumer.ts`, `import-keeping/src/removing.ts:260-278` | what follows a document | caught, but as askings that don't say `follows`. Where the first removal went for good as its owner's alone, these lock what follows it behind the owner's back. **They need `follows`** |

That last line is the one change of the plan: besides `kernel/passages`, `slice/case-evidence`, `slice/docket-inbox`, `slice/assistant` (in landing 1), `slice/understanding` (in 1) and `slice/import-keeping` (in 1) ask for what follows a document. `docket-inbox` is among the nine; **`slice/case-evidence` is in no landing yet: one suite more, in landing 3.** Until it changes, evidence is kept and not lost.

## 3. Files made from others

`intake/file-safety/src/derived.ts:152`, `intake/safe-views/src/derived.ts:219`, `intake/review/src/files.ts:60`, `slice/registers/src/keeping.ts:852`, `slice/renditions/src/copies.ts:405`: clean copies, page images, hashed tables. They go at once in every case, as they can be made again from a file that is kept. `slice/publication/src/dropping.ts:175-176`: published files, only for what is unlawful to hold or was never published. `intake/captured-files/src/bytes.ts:166`: bytes that aren't the digest's own. Nothing needed.

## 4. Looked at, and not a removal

Left as they are; no hold is asked, and none should be by 5qbxm3, which speaks of expunging and of clearing on a schedule:
- **Changing one's own words** (`revise_note`, reasons given anew, `slice/docket-signing/src/state.ts:193`): said in the told member's To-do. Votes closed with their reasons, `kernel/authority/src/participation.ts:46-52`. A proposal taken up or set aside moves to another table in the same commit (`docket-inbox/src/suggestions.ts:330`, `determinations/src/comparisons.ts:364`, `plan-replies/src/state.ts:182`).
- **Readings made again:** `rebuild` in some 15 packages, `slice/find`, `question-reading`, `interest-checks`, `interpretation/src/found.ts`. `intake/text` `voidText` (`acquisition/src/following.ts:53`): the text read of altered bytes, or of a register's file; it goes though a hold stands, the file stays.
- **Working state:** claims, leases, sign-ins, browsers, keys, attempts, exports under way, copies put back, marks, reminders, mutes, queues.
- `fleet/*` and `dist/*`: no record of a team.

## 5. Askings whose work only answers how a hold stands

Each then asks again to remove, and removes inside that second asking: `plans/expunge.ts:177`, `project-journal/words.ts:266`, `projects/texts.ts:153`, `project-stances/words.ts:179`, `success-records/expunging.ts:145`, `following/expunging.ts:243`, `filings/expunge.ts:177, 182`, `counsel-packets/remove.ts:114`, `action-dates/expunging.ts:244, 249`, `determinations/expunging.ts:318`, `standing-acts/expunge.ts:311`, `plan-replies/expunge.ts:74`, `docket-inbox/expunging.ts:344`, `withholding/passages.ts:215, 344`, `escalation/expunging.ts:89`. Seen by the pair of askings beside each other in the code; the bodies between the two weren't read line by line in every one. `slice/assistant/src/shown.ts:21` only shows whether a run's project is held. `slice/docket-signing/src/deleting.ts:190` tells an owner "a hold stands in your team" before a deletion in a published case: **after the switch it hears "none" always**, so that line of its answer goes, as the design's section 10 says of team-wide lines. No work of any asking is asynchronous.
