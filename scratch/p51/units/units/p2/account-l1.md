# P2, unit L1, `slice/held-copies`: what was built, by the table first
Worktree /home/user/br-p2-l1, claude/br-p2-l1, from 2aae70d2d1. One commit, b75569c9de, pushed; read by nobody but its writer. **No test was run, the new cases neither.**

## Drawn before the code: who asks, who is told what, who may stop, what each other can notice
| Member | At the asking, the agreement, a stop, each download | Reads | May |
|---|---|---|---|
| whoever placed the hold | told of each (Status), also where they see the hold no more: then not which hold | the takings of the hold while they see it; `openTakings` always | ask; stop |
| an administrator who sees the hold | told of each, and a To-do to agree unless they asked | the same | agree, unless they asked; stop |
| an administrator who doesn't | the same, as "a litigation hold": by whom, the reason (the asker is warned), never the hold's id, what it is on or its project | `openTakings`, `hold: null`; `takingsOf` refuses as of no hold | the same |
| whoever asked | told of each, their own act too | both | download; stop |
| whoever else sees the hold | no item | who asked, when, why, who agreed, each download, who stopped | nothing (`not_yours_to_stop`, `not_yours_to_download`) |
| anybody else | nothing | `hold_not_found`, `taking_unknown`, `[]`, each as for what never was; of an agreement `not_an_administrator`, said before anything of the id | nothing |
| an AI | nothing: every op is for a member's own session | | |

Nobody is told how much is locked or that anything stayed out: with nothing locked at all every answer is the same and a file is made. An open project's holds are seen as `litigationHoldOf` says, and nothing is narrower here.

## The states
`asked` (14 days), `agreed` (24 hours), `open` (7 days), `stopped`, `over`. Read off the rows and the clock; no consumer. Over too: the hold released; the asker inactive or seeing the hold no more; whoever agreed no active **administrator** any more (the design: no active member); another asked for since; the lock gone, as in a copy put back.

## Where it differs from the design
| The design | Built | Why |
|---|---|---|
| told at the first download | at each | item 1424, and the task |
| "No change of a type" in litigation holds | none, but the root gives `holdFor(member, hold)` | `litigationHoldOf` by the scheduler's context doesn't find a hold on a case that is only prepared (`preparedCaseSeen` asks whether the caller joined). So the hold is asked by the asker's own sight, which the rule wants anyway |
| over is for good | it goes on again if what ended it is undone in time (a member brought back within the 7 days) | nothing watches; a stop is for good, and a new asking ends the earlier one |
| the placer first, then who was told, then who sees it | the same, each counted only if active, seeing the hold, and with another administrator left | else a hold whose told members can't see it could never be asked for |
| arrival tables: six | also `brought_in` of `intake/review` (why somebody brought it) and `answers_handed` of `slice/norm-answers` (who handed it over) | they tell how a paper came |
| tables of class `never` that are read: four known | 33, by going through each declared one of that class (`src/reads.ts`, with what is left out and why) | |
| counts | `stayedOut`, `giverUnknown`, `unread`, as `found/lawyer-file` has them | agreed with L2's contract as it stood at 00:30 UTC |
| a row with `null` values | so is one holding bytes that are no text | no id can be looked for in it |
| files named by the removal | also the document's own file, where another document still has the same bytes | else the lawyer gets the row and no file |
| a copy put back | copies only from then on, told as `about.from` | none of the earlier ones came along |
| contract 15,000 bytes with L3 | 22,800 | the tables of the rules |

**`about.making`:** nothing may be kept of a file, so if something is destroyed between two downloads, things move from a later part to an earlier one, and one could be missed. All parts of one making have one text; the lawyer's page has to show it (left-l1.md, 2).

## The acts and their refusals
acts.ts: ask 64-87; agree 124-142; stop 158-162; reads 172-180. giving.ts: 148-176. States: states.ts `standsNow`.

**The cases' acts, each held against its op** (test/workers):
| Act | Refusals read | Why it passes |
|---|---|---|
| `placeHold` on a project | litigation-holds acts.ts:64-85 | ann owns `MINE`, `TIPS`, `DUES`, bo joined `TIPS`: `gate` reads `part`; no pressure; words within bounds; those told are active |
| `releaseLitigationHold` | acts.ts:109-113 | ann sees it, it stands; the world gives the password |
| `askForLockedCopies` | as above | another administrator, eve; the asker is the first who can |
| `agreeToLockedCopies` | as above | eve administers and didn't ask; the lock is `PartLocks.drawn()` |
| `recordGiver` by `givenBySomeone` | sources givers.ts:53-72 | ann brought the document, which came as given; used the same in case-evidence |
| `expungeDocument`, confidential | withholding removing.ts:196-217 | ann sees each; `w.here.hold` is false, and the real judge answers `locked`: the documents are of no project, the hold is on `TIPS` |
| `destroyLockedCopy` | destroying.ts:20-32 | ann contributes; unlawful; an `INFO` id isn't too wide |
| `askHoldOf` over the whole store | litigation-holds judge: loose, so `locked` | |

**Ids:** `LTAKE-2026-0000000000000000` and `INBX-2026-0123456789abcdef` are well formed (opaque, sixteen characters); every other is one that the world made.
**Read, not run:** a captured document's arrivals go in the commit of its removal (withholding removing.ts:75, capture's `forgetCaptured`), on which `giverUnknown` 1 rests in goes-in, second case. `stayedOut` there is asked only to be 1 or more.

## Checked
`tsc -b` of the package, its tests and its cases, of `edge/words` and its tests: no error. biome clean. `package-keys --check`: in line. Node's reader takes all files. Every table of `HELD_COPIES_READS` is a declared one of class `never`. Dump of all such tables: n/never.txt.

**Lockfile:** `pnpm install --lockfile-only` in this worktree: 259 lines added, none changed or taken: the new importer, and one link in `edge/words`, which has every package as a dependency (its own test asks it). No third-party package is new.

**The three lists:** no branded type in a kernel contract. Codes: `words/codes/slice-held-copies.ts`, `test/read.ts`, `test/unmet-types.ts`. No screen asks an op yet (A). Words of the acts, refusals and items stand in a file of their own, `words/locked-copies.ts`, with one line each in `acts.ts`, `items.ts` and `refusals.ts`, since those three can't compile or pass without them; A may reword them there. `test/say.test.ts` has the two kinds.

**After the reading (09f7b88db3, read-l1.md):** the state `suspended`; `about.until` is gone; a file that falls into the next part is named there; the making is held to at the end of a part. Where this file says otherwise, that holds.
