# `fs-contracts`: the contracts on paper of the three pieces of `intake/file-safety`

The papers, which are now the contracts of the three packages, were made by script from the contract on `main` (ea6bff8b0, 99,640 bytes) as [`file-safety.md`](../../splits/file-safety.md) draws the cut, which Bob approved (`qy191a3bt`, item 762). No package has changed. Sizes in bytes, formatted, and as a contract bound to its code (today's bindings counted item by item, 65 bytes for a new one):

| Paper | Formatted | Bound | Drawn | Checkers |
|---|---|---|---|---|
| `intake-file-safety.ts`, now [the contract](../../../../../packages/intake/file-safety/contract.ts) | 84,287 | about 86,500 | 80 | two |
| `intake-safe-views.ts`, now [the contract](../../../../../packages/intake/safe-views/contract.ts) | 22,330 | about 23,000 | 19 | one |
| `intake-file-tools.ts`, now [the contract](../../../../../packages/intake/file-tools/contract.ts) | 25,891 | about 26,500 | 22 | one |

`intake/file-safety` stands some 3,500 under the 90,000 past which a contract is cut again. It has about 6,500 more than was drawn: the table of what follows when a tool was sent nothing (2,200), the slot's own words and types, which say what must never be sent, and `armFileSafety`. If it has to be cut again, the drawing says where.

`main` has the drawing's 133 items, none more and none fewer. Each stands in exactly one paper, 120 word for word (a function as `export declare const`); `TOOL_KEY` stands in two, and `RegistrationRefused` in all three, one for each start. 24 names are new. The three were type-checked together in a copy of the program, with the uses of `app/plane`, `edge/words`, `ui/intake` and `ui/settings` divided, and with the tests' world of `slice/steps` as it is; the papers alone once more after the mends of the blind check, with a call of each kind through the slot.

## What changed, and who uses it

`ui/intake` and `ui/settings` import the whole contract as a type, so the canon's index names them at every item; here they stand only where they take it.

| Item | Change and reason | Users |
|---|---|---|
| `FILE_SAFETY_PACKAGE` | the comment: the views, the tools and the use by document have left | `app/plane`, the worlds, `slice/restore`'s test |
| `TOOL_KEY` of `intake/file-safety` | the comment: nothing is sealed under it, and it is unread | the worlds; `app/plane` takes the one of `intake/file-tools` |
| `FileSafetyStart` | `secrets` and `figures` may be left out, `figures` takes `null` alone, and both are unread | `app/plane`, the worlds, as they stand |
| `startFileSafety` | the comment: `file-view`, `file-lists` and `file-forward` have left, `file-copy` and `file-signatures` are new names, and what the root gives on | the same |
| `readForUse`, `forgetDocument` | the comments: the view is `intake/safe-views`' | six packages; nobody |
| `FILE_SAFETY_ITEMS` | three kinds, of five | `app/plane`, the worlds |
| `safeViewBytes`, `waitingViewBytes`, `registerWaitingFiles`, `forgetWaiting` | take the handle `SafeViews` | `app/plane` |
| `SafeView`, `SecurityTool`, `removeSecurityTool`, `OtherFigure` | the comments name the package an item of theirs is now in | the two screens; nobody for the last |
| `MONTHLY_BUDGET` | the comment: what a sandbox is asked of a file it was sent already isn't counted either, as in the code | nobody |

New in `intake/file-safety`, for `intake/safe-views` alone: `FileToView`, `fileToView`, `ViewedFiles`, `viewedFiles`, `viewMade`. For `intake/file-tools` alone: `OutsideTool`, `NotSent`, `OutsideTools`, `OutsideToolsRegistered`, `registerOutsideTools`, `lookUpAgain`, `armFileSafety`, `figuresOf`. New in the two others: their declarations, readings, handles and starts, and `FILE_TOOLS_ITEMS`.

**Decided here,** each with its tradeoff:

1. *The request to a tool is a function that file safety gives to the door,* as `sendTo` takes one today. *Tradeoff:* the opened keys pass through file safety's code for that one call. The other way, a request as data that the door makes itself, would need a type for each kind of call, and the code written anew.
2. *`resultOf` is a door of its own for what was sent already,* so that a sandbox is asked for its answer though its budget is spent or the document was limited since, as today. *Tradeoff:* one member more in the slot.
3. *`intake/file-tools` fills the slot itself as it starts,* and the root fills nothing. *Tradeoff:* none that shows; a second start is refused by the slot.
4. *`figuresOf` answers `null` for an hour not over or no longer kept,* and never zero (`a13q0z`).
5. *A view of pages or a picture that met other bytes keeps the instant its reading began until `judgeBytes` has said which they are;* a look at cells or characters keeps nothing, since file safety ends what is under way by itself. Today the view withdraws the file itself, on the scanner's word; ruling 654 has every other package ask. *Tradeoff:* a file over 8 MiB stays in use for up to a quarter of an hour longer, until it has been read, while its view says `file_altered`.
6. *`isHeld` is a function that file safety gives to the door,* which asks it each time it asks the rest. The record can't answer it: `heldAndVisible` judges by the sight of the call, and of a document deleted and not expunged it says that it isn't held, though its files still are. *Tradeoff:* one member more in the ask.
7. *`armFileSafety` is an item of its own,* since `arm` weighs only the wakes of the caller's own consumers, and nothing arms within a transaction; `armFiles` of `intake/captured-files` is the same. *Tradeoff:* one item more.
8. *Every making of a view is counted, a second one too,* as today and as a copy's is: the figure says how often one was made, and keeps nothing by which a second making would be known. *Tradeoff:* where a view's bytes went in the very moment it was made again, that view counts twice.
9. *`SAFE_VIEWS_READINGS` and `FILE_TOOLS_READINGS` name no table,* as drawn, though other packages that export nothing offer none.

## Met

- `qy191a3bt` (item 762), its first job. The entries below are folded (`ctr2svfaj`): `5e6awq` is `intake/safe-views`, `9td2dh` `intake/file-tools`; the question is marked applied.
- `intake/file-safety`, "`AsData` makes of a branded text …": not met. It stays as it is; there is room for it once both pieces have landed.
- `intake/file-safety`, "A feed that tells of a file found unfit before it was ever in use": needs nothing, as the row says.
- The notices `n41hcwv30` (`j69h1r`) and `n3qwpa0pc` (`pv4be6`) were read, asked nothing here, and are no longer among the package's open ones. Two came since, and stay open for the first job, below.

## Owed by others

- `intake/inbox`, three comments of its contract, each the next time the package is opened: line 206, "The shape of `intake/file-safety`'s `forgetWaiting`" becomes "`intake/safe-views`'"; line 248, "it then gives `waitingFile` to `intake/file-safety`" becomes "to `intake/safe-views`"; lines 709 and 710, "It is for `intake/file-safety`, whose safe view" becomes "It is for `intake/safe-views`, whose safe view".
- The tests' worlds that start file safety by hand, eighteen since `slice/sweeps` has its own: nothing now. When one is next opened, these lines go: the import of `TOOL_KEY`, that of `bindSecretsPackage` (but in `slice/registers`, which uses it twice), `secrets` and `figures`. By number, at ea6bff8b0:
  - `intake/acquisition` `test/workers/world.ts`: 20, 47, 423, 426. `intake/interpretation`, the same file: 20, 48, 462, 465. `intake/text`: 16, 22, 376, 381.
  - `slice/case-drafts` `test/workers/world.ts`: 14, 24, 645, 650. `slice/contradiction`: 15, 24, 663, 668. `slice/import`: 13, 22, 662, 667. `slice/inquiry`: 13, 22, 619, 624. `slice/review-copies`: 14, 24, 650, 655. `slice/steps`: 15, 24, 640, 645.
  - `slice/content` `test/workers/support.ts`: 16, 33, 593, 598. `slice/find`: 19, 37, 657, 662. `slice/following`: 15, 31, 826, 831. `slice/operations`: 15, 31, 672, 677. `slice/registers`: 17, 880, 885. `slice/standing`: 17, 36, 699, 704. `slice/sweeps`: 15, 31, 680, 685.
  - `tools/world-docket` `src/beneath.ts`: 17, 29, 687, 692. `tools/world` `src/intake-file-safety.ts`: 6, 9, 61, 66.
- `intake/file-safety`, once none of them gives any: `secrets`, `figures` and `TOOL_KEY` leave its contract.

A flaw of `main` was met on the way and has its notice, `n3dq9nmbv` on `startFileSafety`, with two points. A tool of every file that can't be called for now (`not_ready`) is passed over at the weekly scan with no word, and for good where one of its keys doesn't open: the paper promises a note, as a deeper check makes one, and `claude/fs-file-tools` builds it. And an hour's figures that couldn't be sent for two days are never sent, though the contract says "each whole hour": the paper of `intake/file-tools` says so, since figures can't be kept without end.

## Owes

The code is moved, not written anew. Each job starts from `main` and its paper.

**Two notices of item 769 stand on `intake/file-safety`,** raised after the papers were written, and the first job takes them.

- `n15ayfpy1` (`pv4be6`): a reason for an act on a document that nothing could cut later is now refused where it begins with a web address. The job judges whether the reasons of `releaseHold` and `takeBackRelease` are such; if so, both refuse it, as `intake/review` and `slice/registers` do. The paper has the two as `main` has them, so `main`'s words hold wherever they have changed. It takes a few hundred bytes of the room.
- `nn2np0016` (`153d8a`): cited nowhere in the package, so it seems to ask nothing.

### `claude/fs-safe-views`, first: `intake/safe-views`, `intake/file-safety`, `app/plane`, `edge/words`, `ui/intake`

Built: [`fs-safe-views.md`](fs-safe-views.md) says what was done otherwise, and what the second job has to know.

**What the contract of `intake/file-safety` holds between the two landings:** today's less the views, with the first five new items, some 88,600 bytes formatted and about 90,800 bound. That is over 90,000, so nothing else goes into it until the second job has landed, which takes 5,400 out. By item:

- *Gone, to the paper of `intake/safe-views`:* the 20 items the drawing gives it. `NotMade` and `DerivedOpened` stay, first in "the safe copy".
- *From the paper as they stand:* the section "files as they are, for looking at", after "opening the original"; `readForUse`; `forgetDocument`. In `viewMade`, "(`figuresOf`)" reads "that log tools are sent (`startFileSafety`)" until the second landing.
- *Today's, with these changes.* In the head, "shows a file as an inert view, one that waits in the inbox too, and as a copy rebuilt without its active parts;" becomes "has a copy of it rebuilt without its active parts, where a member asks;", and to "only once they are released" is added ", but `intake/safe-views`, which draws the inert view in which any file is looked at (`viewedFiles`)". In `FILE_SAFETY_PACKAGE`, "; one about a file that waits names its inbox item, and goes with it (`forgetWaiting`)" goes, and "the views and copies" is "the copies". In `FileSafetyStart`, "views and copies are kept" is "copies are kept". In `startFileSafety`, "`substrate/datasets` and `substrate/analysis` and `forgetWaiting` to `intake/inbox`, and fills `registerWaitingFiles`" becomes "`substrate/datasets` and `substrate/analysis`, and `viewedFiles` to `intake/safe-views`"; "`file-view` makes the safe views and safe copies asked for" becomes "`file-copy` makes the safe copies asked for"; and "`file-clear` removes views and copies no row names, a waiting file's among them" becomes "`file-clear` removes copies no row names".
- *Today's, word for word:* everything else, "the team's tools", `TOOL_KEY`, `secrets`, `figures` and the five kinds of item included.

**What goes where:**

- *Files.* `src/view.ts` and `src/kinds.ts` whole. Of `src/derived.ts`, `putStream`; `putWhole`, `derivedPieces`, `inPieces` and the clearing are needed by both, and `wholeOf` stays. Of `src/declare.ts` the four ops, which keep their names; of `src/start.ts` their provision, `registerWaitingFiles` with its slot, `safeViewBytes` and `waitingViewBytes`; of `src/forget.ts`, `forgetWaiting`; of `src/values.ts`, `VIEW_LIMITS`. The plumbing of `state.ts`, `claims.ts` and `outcome.ts` is written in both, as every package has it.
- *Tables.* `view`, and a `derived_file` of its own, for the bytes in its own space of `kernel/store`'s `derived`. Nothing is installed, so no rows move.
- *Work.* `file-view` goes, and keeps its name; in file safety the copies get `file-copy`; `view-clear` is new, and `file-clear` clears copies alone.
- *What is new in it.* `markAltered` is no longer called from a view: `judgeBytes` is, with the instant the reading began, in the look that met other bytes and in the making of a view. Where it answers `under_way` to a making, `file-view` asks again with the same instant, which the view's row keeps until the answer; then the row is as if nobody asked, or stands while the file is held, or, where the storage gave nothing to judge, is a making that failed, with its tries (the table at the head). A look at cells or characters keeps nothing, and is refused with `files_unavailable` where its file isn't judged altered or under way. A made view is counted by `viewMade` in the transaction that keeps it. The bytes and the media type come from `fileToView`, asked before a reading and after each wait; whether the session is the member's own, this package asks itself.
- *Depends on* `fleet/file-scanner`; `found/formats`, `formats-container`, `images`, `runtime-limits`; `intake/fetch` (a type), `file-safety`, `withholding`; `kernel/authority`, `grammar`, `ops`, `scheduler`, `store`. No record, no items, no secrets. File safety no longer depends on `found/images`.
- *The root* (`app/plane`): `startSafeViews` after `startFileSafety` and before `startInbox`, given `viewedFiles(safety)`, `derivedOf(SAFE_VIEWS_PACKAGE)` and `fleet.scanner`; `SAFE_VIEWS_PACKAGE` in `forgetters`, which `startWithholding` is given; `forgetWaiting` and `registerWaitingFiles` with the new handle; the handle among what the door is given, for `safe_view` and `waiting_view` of `src/door.ts`; the package and its readings in the lists of `src/own.ts`.
- `edge/words`: a second file of codes, for `ViewShown` (`view`, `why`) and `NoView`; the refusals and words of the four ops; `WaitingFilesRegistered` and the second `RegistrationRefused` in `test/unmet-types.ts`; the owners of `item_unknown`, `item_standing` and what else is shared in `test/read.ts`. It adds codes to a contract, so its tests are run once.
- `ui/intake`: `src/ops.ts`, `src/file.ts`, `src/inbox.ts`, and the list of contracts in `test/intake.test.ts`.
- *Tests.* `views.cases.ts` goes whole. The few lines on views in `use.cases.ts`, `bytes.cases.ts` and `copies.cases.ts` go with it, or are dropped where one of its cases shows the same. `declared.test.ts` is divided, its number of ops with it.
- **Worth writing first:** a view of altered bytes withdraws the file through `judgeBytes`, over the real `intake/file-safety`: a small file at once, and a large one once `file-scan` has read it. It is one with the case that walks the table of a view's states (BUILDERS.md, rule 13).

### `claude/fs-file-tools`, second: `intake/file-tools`, `intake/file-safety`, `app/plane`, `edge/words`, `ui/settings`

Built: [`fs-file-tools.md`](fs-file-tools.md) says what was done otherwise.

- *Files.* `src/tools.ts` and `src/tool-rows.ts` whole. Of `src/lists.ts` all but `mirrorDue` and `askIfNone`, which become `file-signatures`, and `ownFigures`, which becomes `figuresOf`. Of `src/items.ts` the two kinds about tools with their producers; the kinds keep their names. Of `src/declare.ts` and `src/start.ts` the five ops, which keep theirs. `src/keys.ts` in both: this package's own is what the keys are sealed under, and file safety's is unread. `MONTHLY_BUDGET` of `src/values.ts`.
- *Tables.* `tool`, `spent`, `used`, `left_copy`. `count` stays.
- *Work.* `file-lists` and `file-forward` go, and keep their names.
- *Who calls what today, and by what it calls then:*

  | Today | In | Then |
  |---|---|---|
  | `toolsOn`, `isOn`, `toolRows` | `addresses.ts`, `asked.ts`, `copy.ts`, `judge.ts`, `scan.ts` | `on(kind)`, `on(null)` |
  | `isSpent`, `isOutsideCompany`, `maxBytes`, `everyFile` | `asked.ts`, `copy.ts`, `scan.ts` | the fields of `OutsideTool` |
  | `sendTo` | `lookOne` of `addresses.ts`; `rebuild` and `scanCopy` of `copy.ts`; `scanBy` and `submit` of `deeper.ts` | `send`; `sends: "address"` for the first |
  | `callFor` | `askSandbox` of `deeper.ts` | `resultOf` |
  | `callFor` | `keepLists`, `sendHour` | goes with them |
  | `keepLeft` | `toolNotes` of `deeper.ts` | `left`, where it stands: at once, in a transaction that writes nothing else, whatever becomes of the note |
  | `turnedOn`'s write to `file` | `testTool` | `lookUpAgain`, in the transaction that turns the tool on; `armFileSafety` once it has committed, beside this package's own `arm` |

- *The door asks file safety whether the document is held,* by the `isHeld` it is given, which is today's `isHeld` over file safety's own rows, and never the record by the call's sight. It asks the record whether the document is limited (`wholeRestriction`, which applies no sight), after that, since what limited an expunged one went with it.
- *What is new:* the mend of the first point of `n3dq9nmbv`, in `everyFileTools` and `scanCopy`: `not_ready` is noted as `not_scanned` with `service-unreachable`, of the file or of its copy. The landing closes the notice.
- *Depends on* `fleet/file-scanner`; `intake/fetch` (a type), `file-safety`, `withholding`; `kernel/authority`, `credentials`, `grammar`, `notice`, `ops`, `record`, `scheduler`, `store`.
- *The root:* `startFileTools` after `startFileSafety`, given the hold on the secrets bound with its own `TOOL_KEY`, `attemptFigures(credentials.root)`, a record hold of no bundle type and the items hold with `FILE_TOOLS_ITEMS`; `FILE_TOOLS_PACKAGE` in `forgetters`; the package and its readings in `src/own.ts`. File safety is given neither `secrets` nor `figures` from then.
- `edge/words`: a file of codes for `SecurityTool` (`state`); the words of the five ops, of `ToolNotAdded`, `SecretsUnready` and `ToolUnknown`, and of the two kinds of item; `NotSent` and `OutsideToolsRegistered` of file safety, `OtherFigure` and the third `RegistrationRefused` in `test/unmet-types.ts`; the owners in `test/read.ts`. Its tests are run once.
- `ui/settings`: `src/ops.ts`, `src/tools.ts`, and the list of contracts in `test/settings.test.ts`.
- *Tests.* Of `tools.cases.ts` the cases of the catalog, of adding, testing, removing and judging a tool, of its use, of a list and of a log tool go; the two about signatures and the one with nothing to do stay, and what the scanner's figures count. Of `telling.cases.ts` the tool in trouble and the copy left behind go. `deeper.cases.ts`, `copies.cases.ts`, `telling.cases.ts` and `use.cases.ts` add their tools by the ops that leave: they get a stand-in for the slot, in `support.ts`, which answers the tools a case sets and calls the case's scanner. It keeps no rule of the door, so no case over it shows one.
- **Worth writing first.** In `intake/file-safety`: with the slot empty nothing is sent, asks are refused with `no_tool_on`, and the threat grade counts no list. In `intake/file-tools`, over the real `intake/file-safety`: a tool turned off, spent or barred while a file is on its way gets nothing; this and the case that walks the table of a tool's states are where the door's promise is shown.

## The plan of the splits, for the coordinator

Changed with this unit: the head, the sizes and the order in `splits/file-safety.md`, the row and "What is near the limit" in `splits/README.md`, and "Beside wave 5" in `splits/ORDER.md`. What they say of the measuring before the cut stays as it was. For whoever starts the jobs:

- `claude/fs-safe-views` first, then `claude/fs-file-tools`, not side by side, since each changes `file-safety`, `app/plane` and `edge/words`.
- `intake/file-safety` is 99,640 until the first landing, 91 (thousand, bound) between the two and some 86 after.

## For the canon

Folded on 25 December 2026 (`ctr2svfaj`, items 762 and 775). No rule changes.

- New, in `ywmjnp`, after `jz11mv`: a package, title "`intake/safe-views`: the inert view in which a file is looked at". Body: "The safe view of a document's file, held or in use, and of a file that waits in the inbox: page images, a picture drawn again, cached cell values or plain characters. It says nothing of whether a file may be used, and shows what `intake/file-safety` answers beside it. That package gives it the files as they are, and no other package has them so." Why: "What anyone may look at before a verdict stands apart from what says the verdict."
- New, in `ywmjnp`, after that: a package, title "`intake/file-tools`: the outside security tools a team chooses". Body: "The catalog a team chooses its file safety tools from; adding, testing and removing one, with its keys, its budget and what was used of it; the lists by which web addresses are looked up; and the hourly figures for log tools. It is the one door by which anything reaches an outside tool, and asks as a file is about to go whether the tool is on, has budget and may have it. What a tool answers is judged by `intake/file-safety`." Why: "One door that asks everything once more before it sends is the only way to be sure that nothing leaves the team for a tool that was turned off."
- `jz11mv`, body: "Whether a captured file may be used: its scans, its verdict notes, its threat grade, scan holds and their release, deeper checks, safe copies and the opening of the original; and who may have a file sent to which outside tool. It alone states that a file is released for use, computed when asked and never stored, since a later scan may withdraw it. The view in which a file is looked at is `intake/safe-views`', and the tools a team chooses are `intake/file-tools`'." Title and why hold.
- The keys that the three implement, divided by script from which paper cites each entry (none of today's citations is lost):
  - `intake/file-safety`: `d9hd76`, `fp0r7m`, `5mwm51`, `1a42tc`; of `3evf5q` the groups `dmjn3b`, `rz2dje`, `1am40g` and `sg8dbs` whole; of `2vs03c`, `f36f29`, `nwtrhw`, `3yfz11`, `2ssvay`, `dzsrsj`, `8rneb5`, `tn6g84`, `a6888d`, `7e07pa` and `2g5qmf`; of `gg7971`, `b9ywkf` and `zwx918` alone, and with the tools `qqk2mf`, `n3yhs6`, `yp7jeh`, `nnpd3w`, `a13q0z` and `yb6yrq`.
  - `intake/safe-views`: `mmht2j` and `cvskqv` alone; with file safety `2ssvay`, `nwtrhw`, `3yfz11`, `dzsrsj`, `8rneb5`, `81qzj2` and `1s31s9`; and `5mwm51`.
  - `intake/file-tools`: `51abrn`, `vzbf9v`, `h9bgvs` and `4w69tv` alone; the six of `gg7971` named above; `f36f29`, `tn6g84`, `dzsrsj` and `2g5qmf` of `2vs03c`; and `5mwm51`.
  - The drawing gave `2ssvay` to the views alone. File safety keeps it too, by `fileToView`, which answers for a held file.

## Must act

- `intake/file-safety` * -> none: no contract on `main` changes; the papers are documents.
