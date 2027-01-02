# P2: the last mends, from Arch #48's open.md
**7ba194d91b** on claude/br-p2-joint, pushed, one commit on 4aec47ac25. **Read by nobody but its writer. No test was run.** Checked: types of kernel/members, slice/held-copies, edge/words, app/plane (tests and workers too), one at a time; biome; 69 key lists; Node's reader over the src of two packages. Not type-checked: ui/action, ui/home, dist/bundler, which use none of what changed by name.

## Done
| | What | Where |
|---|---|---|
| 1a | A source named in somebody's own words isn't found and may be named in the file: lawyer's page, before asking and agreeing, the yes itself | lawyer-page `counts.stayed_out`, `take-may-leave`, `agree_to_locked_copies`; the contract's head, and "names" is "the id stands in" for a member's own file |
| 1b | Nothing built | source-in-words.md |
| 2 | That the two are never told was untrue: where one member administers, all know who agreed; in a team of three, who asked too | the yes, `take-told`, the contract (two rules) |
| 3 | A deactivation in the wait ends it | below |
| 4 | "else only while it is so" is gone: once told it stays so; after its time it is told on only where an act recorded it, as `toldTo` has it. The words now say "administrators now", had been for 30 days at the asking, and that it is looked at again | contract, the yes, `take-told` |
| 5 | body.md: every untrue line and missing point; 5b is new; Bob's words without the key. The owed page: three points, one reader; owed-p2.md is its copy. The page before is body.before-five.md | |

## 3, settled
**The rule:** if anybody at all is deactivated from the agreement on and before the 24 hours have ended, the taking is `over` for good and is asked for anew. `endedAt`, src/states.ts, asked at every look in `standsByTime`. One reader more in kernel/members, `departureWithinReader`: when anybody was first deactivated within a stretch. No feed, no row written.

**Wider than the task's words ("a member who was told"), on purpose.** An administrator who can't see the hold has a part in every taking. If only a told member's going ended it, they could deactivate one and read by what happens whether that one placed the hold. That is confidential. So it ends by anybody, and nothing can be gathered. It is also shorter, as nothing has to say who was told at that moment. Cost: an honest leaving on that one day, also in a team where others would notice. **For Arch: is that right?**

**Why not `lastDepartureReader`, which stood:** it has the latest alone. Deactivated in the wait, brought back, and deactivated again after it, the first is hidden and the file would be open again.

| Who | Judged |
|---|---|
| told as any member | ends it |
| who placed the hold | ends it from the agreement on. Deactivated between asking and agreement it doesn't: who notices is judged at the agreement, and nothing can go for a day after |
| an administrator | can't be deactivated; voted out or stepped down first. That alone ends nothing, but may turn `isTeamTold`. Deactivated after it, in the wait, they end it |
| who asked, who agreed | the same as anybody; before, it read `suspended` and went on when they were back |
| leaves by themselves | there is no such act: an administrator or the operator deactivates. The same |
| brought back in the wait | it stays ended; the event stays in the record |
| after the 24 hours, or before the agreement | ends nothing |
| a reduced copy put back | the events are gone, and so is the lock: `over` already |

**Told:** `copies_ended`, a Status with the two days alone, to whoever has a part and, where every member is told, to them: that a member was deactivated, not who. Active members are listed by handle to all, so that is nothing new to anybody. Who wasn't told of the file reads nothing. Who sees the hold without a part reads `over`, and not why.
**If members began to be told only after the agreement,** nothing recorded it: they read of the end as long as the file could have been downloaded, as with any such telling. It can then happen that they hear of a file for the first time together with its end, where the last other administrator goes after it ended.

**What weighs against it: it is easily got round.** Whoever is behind both acts can (1) deactivate everybody before agreeing, when nobody is told yet, or (2) keep each plain member out by a link for a new password, which ends their sessions. Neither is caught. To begin at the asking wouldn't help, as they'd do it before that. It stops only the one who didn't think of it first. Built as asked; body.md, 5b, and the owed page say so.

**Added beside, one sentence:** `deactivate_member` says each time that a file in its 24 hours ends by it, whether or not there is one, so that an honest administrator knows. Easily taken out (edge/words acts.ts).

## Cases, by hand
**New: slice/held-copies left-in-wait** (two cases; in lists.md and never-run.md). `left(w, name)` of world.ts makes a member inactive and notes when.
| Act | Refusals read | Why it passes |
|---|---|---|
| `placed(w, MINE)` by ann; ask by ann | `askRefused`, acts.ts | she placed it, sees it, eve administers |
| agree by eve | `agreeRun` | an administrator, not the asker, `asked`, a lock drawn; password by `done`. Every member is told: ann and eve alone count |
| dee goes, is back; bo reads | `toldFilesRun` | `for_team` 1 by the agreement; `over`, no stop |
| bo's and eve's stops | `stopToldRun`, `stopRun` | `taking_over`: `mayStop(over)` is false, before `stopped_once` |
| items of bo, eve | items.ts | ended with the two; no To-do, as it was agreed to |
| ann's part after the day | `open`, giving.ts | `over` is neither `asked` nor `agreed`, and not `open`: `taking_over` |
| ask anew | `askRun` | the last isn't under way; cy went an hour before the agreement |
| bo goes as the wait ends, ann's part | `endedAt` | strictly before: counts no more; `open` at that very instant |
| fay administers too; dee goes | `isTeamTold` | fay counts: bo reads nothing; fay reads the end |

**Older:** in world.ts nobody has gone but by `left`, so `departureWithin` is `null` in every one of them, and `standsByTime` and `toldTo` answer as before. Those of two-members, own-file and cleared-knock that make somebody no administrator or inactive do it by `members.set`. The items of steps have the same keys, values and order. app/plane lawyers-file and lawyers-file-given deactivate nobody. ui/action hold-taking and own-file ask for keys, not text; each key stands, none is new. edge/words say: `locked_copies_told` may use `by`, `from`, `until`; the new text was held against its avoided words, British spellings and the pattern for refusals. bound: no op, kind or refusal is new; `copies_ended` is bound by type. kernel/members: a reader more, no case counts them.
**No case for `departureWithinReader` itself,** nor for its two fellows; none was asked for.

## Needs a fresh reader
7ba194d91b whole, above all: the wider rule of 3, `toldTo`'s `isInTime`, the SQL of `departureWithinReader`, and the long text of `agree_to_locked_copies`.

## Left
1. Arch's drafts: `5qbxm3` needs 5b, and ruling 2's words; folds.md isn't changed by me.
2. Due by this beside what was: kernel/members (its contract changed in P2 already), edge/words, app/plane, slice/held-copies.
3. 1b is Bob's or Arch's to settle; nothing waits on it.
