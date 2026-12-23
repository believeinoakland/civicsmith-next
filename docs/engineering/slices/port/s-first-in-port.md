# Who gets in first in a copy put back: the founder, or another with a reason

23 December 2026, branch `claude/s-first-in`, over `main` at `9a8c0bce`. It carries out harvest map §6 item 381 (canon `9w0rm1` as reworded), in `kernel/credentials`, `slice/restore` and `tool/team-copy`. The three packages type-check, and their tests were run once and pass (143, 44, 17). Biome is clean.

## What was done
- **Any present administrator may be named.** `founder_first`, which refused every other while the founder still administers, is gone. Still refused: one who does not administer (`administrator_absent`), and anyone once an administrator has a password (`already_entered`).
- **The founder is offered first and apart.** `firstInChoices` answers `{ founder, others }`. The program's `put-back` prints the founder by a word of their own (`program.founder_first`), then each other administrator (`program.may_enter`).
- **Every administrator is told, the founder included.** `letInNotices` already told who, when, by whom and why to any administrator's session, so its code is unchanged; it is now shown for a founder who was passed over.
- One at most holds a way in, as before: naming another ends the founder's open link, and the reverse.

## Tests
The old program had none of this: kept 0, dropped 0. **Added 1, changed 7:**
- credentials, added: Ann is named over Fay, Fay's earlier link ends, Ann gets in and makes Fay's link, and Fay signs in. Changed: the three existing cases read the new shape; the assertion that Ann is refused went with the rule.
- restore, `whole.cases.ts`: over the real packages, Ann gets in, makes Fay's link, and Fay reads who was let in and why. It let the founder in before; credentials' first case and team-copy's still show that path. `let-in.cases.ts` reads the new shape.
- team-copy: the founder is printed first and apart, and each of the two may be named.

## Contract changes

| Item | Change | Used by |
|---|---|---|
| `kernel/credentials` `FounderFirst` | removed: nothing refuses with it | `slice/restore`, `tool/team-copy` (both changed here) |
| `kernel/credentials` `FirstEntryChoices` | added | `slice/restore` |
| `kernel/credentials` `FirstEntry` | `choices` answers `FirstEntryChoices`, not a list; `letIn` no longer refuses `founder_first` | `slice/restore`; the composition root, which only hands it over |
| `slice/restore` `firstInChoices` | answers `{ founder, others }`, not `{ administrators }` | `tool/team-copy` |
| `slice/restore` `letFirstIn` | no longer refuses `founder_first`; promise reworded | `tool/team-copy` |
| `slice/restore` `letInNotices` | promise only | the edge |
| `tool/team-copy` `ToldRefusal`, `TeamCopyWordKey` | `refused.founder_first` removed, `program.founder_first` added | the edge |

No table changed, so no migration.

## Notices taken
Read against the code of each package. None needed a change here:
- `kernel/credentials`: `naqsb31dq` (a run over the record alone: already opened and read here), `n9bv41xak` (`RefusedWhy`: this package states none), `n11cn12zj` and `nwfm2jm15` (it holds no file).
- `slice/restore`: `n8c59yv32` and `nqjh19vke` (imported files are given, held, judged and removed already), `n8wec4kmc` and `nz1xxf4jy` (promises only; the counts and the key travel as rows, which it writes as they came).
- `tool/team-copy`: `ncyjdgt87` and `njq7yaq62` (it takes its stores from `EXPORTED_FILES`).

## Decisions (technical), with tradeoffs
1. **Naming the founder still takes a reason.** `9w0rm1` asks one for another administrator, and `bw2r6f` asks one of any act with no rung. *Cost:* one more thing to type in the plain case.
2. **Passing over the founder is not refused once and then confirmed.** The program says who the founder is before anyone is named, and the reason is always asked. *Cost:* someone who runs `let-in` without having read what `put-back` printed isn't told that they pass over the founder; the notice tells the administrators whom they named.
3. **The founder is a field of their own, not the first of a list,** so that no reader has to know what the order means. *Cost:* a changed answer, which nothing in use reads yet.

## What `s-restore-owners-port.md` leaves
Nothing else in it falls to these three packages. Still owed:
- **`intake/capture`:** its rebuild, without which no copy can be put back (`OWED.md`, item 4).
- **The composition root:** `firstEntry` to `slice/restore` alone, the rebuilds, the two inputs of export and restore, and no other call while `restorationUnderway`.
- **The edge:** the words. `program.founder_first` says to name the founder where they can be reached; `program.may_enter`, that another may be named instead, with a reason every administrator is told, the founder included; there is no `refused.founder_first`. And `letInNotices` in every administrator's queue.
- **`dist/installer`:** a copy meant to be put back may have its claim installed.
- **Folded since, as `cpv4aygtb`, with `54qf6s` too:** `implements` links from `a2h1hd` (`kernel/credentials`) and `rv86d1` (`slice/restore`) to `9w0rm1`, then `canon package-keys` on both. I recommend `54qf6s` (`tool/team-copy`) too, which prints the one-time password.

## Questions
None for Bob, and none technical left open.

## Fixes
After the blind verification (`s-first-in-verify.md`): five fixed, none rejected. The three packages type-check, and their tests pass (142, 44, 17).

- **V1, fixed.** The program's cases can now say who may be named. One shows that no founder is printed where none may be named, and one that nobody is printed once an administrator has got in.
- **V2, fixed.** `others` must be a list of texts (a new kind, `texts`, in the program's check of answers), or the program ends as `unreachable`. Both probes are now cases.
- **V3, fixed.** `whole.cases.ts` and credentials' `first-entry.cases.ts` set up administrators through `endorseAdministrator` and `stepDown`, before the copy is taken. No raw SQL on authority's table is left.
- **V4, fixed.** The stand-in works out all three answers from who administers and who got in: Fay, Ann and Bo administer, so Bo may be named, and Bo stepping down is really a change there. The reason is now "The founder can't be reached." The refusals `already_entered` and `administrator_absent` follow from that state, not from a code set by hand.
- **V5, fixed.** The older case is dropped. `entered` being `null` for the one passed over is now in the case where Ann is named over Fay, and two others offered with no founder in the case where the founder has stepped down.

No contract changed, and there is no question for Bob.

## The landing (23 December 2026)

- `main` had not moved since the branch was cut, so nothing was merged in and no test was run again. The whole tree type-checks.
- **Item 368** speaks of how members are credited in a case; no word here is about credit, so the two agree.
- The links from the three packages to `9w0rm1` were folded afterward (`cpv4aygtb`). The rest under "What `s-restore-owners-port.md` leaves" stays owed by the packages named there.

## Text for harvest map §6

Recorded as item 389.

**How a team's copy put back asks who gets in first** (23 December 2026; `../engineering/slices/port/s-first-in-port.md`; decided by the session under Bob's delegation, items 208 and 243, to carry out item 381). (a) *Naming the founder takes a reason too,* as `bw2r6f` asks of any act with no rung. *Tradeoff:* one more thing to type in the plain case. (b) *Passing over the founder is not stopped and confirmed:* the program prints the founder first and apart, and the reason is always asked. *Tradeoff:* whoever runs `let-in` without reading what `put-back` printed isn't told that they pass over the founder; the administrators learn it from the notice. (c) *The founder is a field apart in the answer, not the first of a list,* so that no reader must know what the order means; `founder_first` is no longer a refusal. *Tradeoff:* a changed contract, which only `tool/team-copy` reads yet.
