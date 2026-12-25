# `w9-registers-pieces`: what changed in the papers of `slice/registers` and `slice/register-imports` as they became contracts

The two are their packages' contracts now, with every item bound to `later` of `src/later.ts` but the declarations, the readings, the two id kinds and the bounds. They came from the papers word for word, but for what follows. It holds over [`w9-registers-contracts.md`](w9-registers-contracts.md) and [`fg-registers-papers.md`](fg-registers-papers.md).

## Changed from the papers

Taken out, since nothing removes a whole import (item [716](../../../../harvest/rulings/716.md); `qbvwmqbbs` still stands open, and Bob's answer governs):

- `slice/register-imports`: `import` of `RegisterWordsItem`; what `expungeRegisterWords` and `NothingToExpunge` said of one, and the refusal `not_joined`; the row "expunged" at `RegisterImport`, which says now that an import is stopped and what stays; what `ImportReading` said of a reading that goes with its import. `registerWordsExpungedUnderHold` has no `project` and no `over`: a register is of no project, and any hold in the team covers it.
- `slice/registers`: what `FileOrder` and `RowStanding` said of an expunged import. `AskedOfFile` never answers `null`, since a reading is never lost; where it throws, a file speaks only of the rows something was written of (`registerImportsSeen`).

Said otherwise, for whoever writes the code:

- `slice/registers`, `WhyLesser`: which of two files is the better, as item [776](../../../../harvest/rulings/776.md) has it for documents: a final or amended one beside a partial or preliminary one, whatever their dates; any other two by their order. It is judged by the files every member may know. `slice/register-imports`, `PlanFile.better`, goes by it, and names a file only to a call that sees it.
- `slice/registers`, `arrivingRow`: takes the handle and the register as it is read, and of the file only what it told. A file opened (`RegisterFileOpened`) doesn't say what its columns hold, which are kept or in what view an address is read, so the paper's promise couldn't be kept.
- `slice/registers`, `keepRows`: a version has the register as `describedNow` tells it in the commit that keeps it, and not as the reading began by it. A name put right moves no stamp, so a reading under way would bring back words expunged meanwhile. `expungeRegisterWords` takes them from what readings keep too.
- `slice/registers`, `keepRows`: the reason of `WhyLesser` is kept here, since `admitRegisterPart` takes none.
- `slice/registers`, `forgetNamedWords`: the hold's check is asked of the whole store (`5qbxm3`), as `expungeRegisterWords` says that any hold covers a register's words.
- `slice/registers`, `settleFile`, and `slice/register-imports`, `importRegister`, `readImportAgain` and `declineForRegisters`: a reason that begins with a web address is refused, since nothing cuts it later (`pv4be6` as item 790 words it; `nxpap4jfs`).
- `slice/register-imports`, `ImportReading`: what a file was met by is noted as it is opened, by `noteFileMet`, which the paper of `slice/register-list` didn't have (`p454x5`).

Looked up on `main` and in `slice/register-list`, and as the papers have them: `CivilPeriod`, `comparePeriods` and `compare`; `FigureStanding`; every item of `found/register-files`; `admitRegisterPart`; `madeFrom`, `Arrived.from`, `transportOf`, `recordSourceStatus`; `giveWayToCopy` and the forgetters; `StandingActs` and `fetchingPause`; `newRequestId`; the log of looks; `RefusalFact`; `RowPlaces`; and `InterestSource`, `registerInterestSource` and `InterestTurns` of `slice/follow-readings` on claude/w8-follow-pieces.

A case left: where the better file is one that only a hidden project's reading found as it was, a member who sees it is asked for the reason before the lesser one comes in, but if none is given the file says `none_needed` to them as to everybody. To say otherwise would need an answer for each call, and tell nothing that the list of files doesn't show them.

## Owed by others

- `slice/register-list`, claude/w9-registers: the comment of `forgetStatedWords` says that the hold's check was asked "of that register", and [`w9-register-list.md`](w9-register-list.md) that it is asked over the register's own id. It is asked of the whole store, which its code takes as it is. Only the words change.
- `slice/register-imports`, claude/w9-register-imports: hands `reason` to `FileToPlace` only of a file beside a better one that the call sees, so no reason stands on a file it wasn't given for.
- `slice/register-imports`, claude/w9-register-imports: `openRegisterProposals` refuses `position_malformed` also where `after` names a proposal that the call may not see (`ncfd20abg`). No word of the contract changes.
- `slice/register-imports`, claude/w9-register-imports: keeps by what filter each file was asked whose first rows were marked, also where the reading then began that file anew, since `AskedOfFile` is asked of it for as long as the file is held.
- `slice/registers`, claude/w9-registers, and `slice/register-imports`, claude/w9-register-imports: whatever `w9-registers-contracts.md` says under "Met" of an import that is expunged, of its plans, or of `forgetLookWords`, is not written.
- `slice/action`, then `slice/litigation-holds`: a line of `registerWordsExpungedUnderHold` names neither a project nor what the hold was asked of: whoever placed any hold in the team is told.
- `edge/words`, in the landing: `expunge_register_words` is worded for a register alone, and its item has no `import`.
- `intake/gathering`, by claude/rs-listed: once `admitRegisterPart` takes a reason, it is kept by `keepReasonBroughtIn` of `intake/review`, and `slice/registers` gives it. Nothing waits for it.

## Must act

- `slice/registers` * -> none: the packages that use the two are brought into step as the family lands.
- `slice/register-imports` * -> none: its users too are brought into step as the family lands.
