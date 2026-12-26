# w7-operations-contracts: account

Done, committed on `claude/w7-operations-contracts` (not pushed): the papers `slice-standing-acts.ts`, `slice-operations.ts`, `slice-sweeps.ts` in docs/engineering/slices/splits/contracts/, and the unit's page docs/engineering/slices/port/owed/w7-operations-contracts.md. Nothing under packages/ changed; no test run, none added.
Source: `main` at 005108284 (`source.ts`; `main` moved to 565 since, which doesn't touch the contract), with 24 lines of `claude/w4-capture-users-watch`, unmerged, taken by script. Made by `make.py` (drawing's list, `plan.py` the edits, `new-*.ts` the new items); it stops if an item stands in no paper or in two. `tsc.py` type-checks the three with the papers of waves 4 to 6 in the place of contracts: no error in the three. The 205 errors elsewhere are in other contracts stripped of their code, and were not looked into; the paper of file-safety holds only its new items, so its contract on `main` was used.

**Sizes** (formatted / bound): standing-acts 75,146 / 78,068 (two checkers); operations 71,852 / 74,345; sweeps 36,669 / 38,343.
**Items:** 170, as the drawing's list; each in one paper (`RegistrationRefused` in all three). 131 unchanged, 39 changed: `make.py -v` prints each with its reason. Moved against the drawing: `RecheckCode`, to standing-acts.

**Changed for more than a name or a handle, with users**
- `StandingWordsItem` `{ whole }`, `ActEntry.words_expunged.what`, `OneWatchReader`, `actHistory`: an act can be expunged whole, as `qny0exanm` decided of a follow. Users: edge/words; ui/intake later; following (`watchReader`).
- `standingWordsExpungedUnderHold.over`: whose hold it was. User: slice/action, by the root.
- `ActEntry.not_run`: also written when a member looks. No user acts.
- `CannotTell`: `capture_stopped` (branch) and `text_missing` (wave 6). User: edge/words.
- `watchInvestigation` refuses `capability_missing`: no watch is made that `makeAct` wouldn't make. User: slice/projects, no code yet.
- `dueSlate` takes a project. User: ui/intake.
- `OPERATIONS_ITEMS` divided: a paused act, one stopped with its document and a look owed are standing-acts' for all three kinds, so nobody is told twice; the kind names the acts offered. operations keeps four, sweeps one.
- New: `registerActKind` with `ActKindSpec`, `ActState` (the table), `makeAct`, `reviseAct`, `setGoing`, `haltAct`, `noteOn`, `noteTurn`, `dueActs`, `closeAddress`, `armActs`, `registerWords`, the reads for the kinds; in operations `readWatch`, `readNamedRequest`, `judgeStanding`, `standAsked`, `askAddress`, `captureCame`, `documentWaits`, `foundCounts`, `archiveDueFrom`; in sweeps `readSweep`; a package, readings, rebuild, start and consumer for each new piece.

**Notices** read, met in the words, to be closed by the code: n59vp8q4c, n3np5ve7y, nb9q994hh; njh20b4hs of capture. None raised. Four flaws of the family are mended in the words (page, "Met").

**Technical decisions, with tradeoffs**
1. standing-acts owns the three bundle types and makes every write: `kernel/record` refuses a type's bundle to any other package. *Tradeoff:* the kinds can't write a bundle themselves.
2. No `openAddress`, though the task and the drawing name it: an address opens by `intake/capture`'s own fact (`broughtByMember`), asked at each use. A call that opens one would be a second holder and a way round the rule. *Tradeoff:* standing-acts takes capture's handle.
3. A hold is given for each kind, and judges session, contribute, project, fields and closed addresses again at every write. *Tradeoff:* some judgments are made twice.
4. The last day stays with operations; standing-acts keeps only when it ends, as the kind last answered. *Tradeoff:* a derived instant on the row, so that lists sort by it.
5. The document an act is judged against is asked through the slot, never copied. *Tradeoff:* a list asks it for each act.
6. `text_missing` flags nothing and reaches no queue: it shows in a watch's last look and its looks. *Tradeoff:* a change in the missing part is seen only by who looks there; `vv9nz7` ("be noisy") pulls the other way, wave 6's page asks for no flag at every look.
7. operations passes nothing on for following: every import is right already, and its old code changes in two source files, its start and its world.

**For the units that move the code** (in full on the page, "Owes"): five pull requests: users with a starter `tools/world-standing-acts` (following, import, registers, app/plane); standing-acts; sweeps; operations; then `readSweep` and the slate's project with ui/intake. New handle `acts`: following, import, registers, and by the root operations and sweeps. Worlds that must start standing-acts: those three and operations' own.
**Waits on others:** `forgetLookWords` of slice/looks (403) must be on `main` before standing-acts' code, else `{ whole }` can't be kept; I didn't open that branch, and know the item by following-build.md alone. That `deleteBundle` and `expungeHistory` go in one transaction was read in their comments, not tried.

**Possible question for Bob** (member-visible; on `1hmeec`; text on the page, ending "Do you agree, Bob?"): may one member remove all of a watch, request or sweep for good, and who is told. Built as for a follow: any contributing member who sees it, nobody sent a notice, its history says so. Not raised by me: whoever lands the unit does.
**Canon:** new words for `1hmeec`, `4ktzmr`, `kg652s` and the divided keys are on the page.
