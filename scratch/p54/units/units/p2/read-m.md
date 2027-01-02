# P2, unit m: read, mended, and the members' stop built (claude/br-p2-m)
**No test was run.** One finding of weight 1, not of unit m's commits but under them; the rest weight 3 and 4. The tables were drawn from code and contract before account-m.md was opened. What the joint's reader had written of knocks I had not read then.

## Found
| Weight | What | Done |
|---|---|---|
| **1** (a feature dead, nothing disclosed) | ui/action asked for `open_takings` and `takings_of`; the program's names are `locked_copies_under_way` and `locked_copies_taken`. So no page of a hold, of a request or of all holds could show a request for locked copies: nobody could have agreed, downloaded or stopped one on the screen. Since d5225c384b (unit A). **In claude/br-p2-joint too, until this branch is merged there.** ui/action action.test ("each op is asked for by its own name") would have said so at its first run. All other names of ui/*/src looked for by a search: each exists | 28a4dc2e4d |
| 3 | Whoever placed the hold, left and was brought back yesterday by the same stolen password counted as somebody who would notice: `memberSince` is the first joining. Now `memberThen`, 30 days before the asking | 661efd2b5e |
| 3 | `administratorSinceReader` gave the day of joining where the record holds no event, as in a team's copy put back without its administrators' signature. Now `null` but for the founder, and nobody is counted | 661efd2b5e |
| 4 | Words: the agreement and the page said "nobody who has been one of them for 30 days"; the rule is fewer than two. The item said "is being made" and "can be downloaded from ... to ...", untrue once it was suspended or released | 661efd2b5e |

## Table 1: who notices
| Who else there is | Counts | So |
|---|---|---|
| an administrator for 30 days before the asking | yes | the steps are told to them; the others nothing |
| one made later, before or after the asking | no | every member is told, from the agreement on |
| one voted out, stepped down or gone, then made one again | from the last time on | as made later |
| whoever placed the hold, a member 30 days before, not seeing it any more | yes | as the first |
| the same, gone now | no | every member |
| the same, gone and brought back since | no (was yes) | every member |
| the founder | since the claim; a team under 30 days old tells every member always | |
| the only one counted, and neither of the two | fewer than two | every member |
Asking: nobody beside those with a part. Agreement, the 24 hours: every member, at each look. A download: not told, but it makes the telling stay. A stop: told. The end: nothing new.
**Still unseen:** two accounts both administrators for 30 days. And where whoever placed the hold, or the third administrator, is locked out: an administrator can send any member who doesn't administer a link for a new password, which opens anywhere. That member then counts and can't look; but they notice that they can't sign in, and a third account has to ask, which is refused while the one who placed the hold sees it. Left as it is.

## Table 2: what went, by a member's history
`rowFor` asks `wasThere` before any kind is looked at, so the kinds don't differ: joined before, or back before it went: as they may see it; joined or back at the instant or after, away as it went, leaving and return at one instant, nothing recorded: nothing in the item, the file, a refusal or a count. Holds for all twelve tables of `TELLS`.
An expunged reason writes an event anew with its instant kept: both readers still right. kernel/members has no import of members. Invited as an administrator: both events are written at once.

## Built: efa53b2f57 (Arch's yes, with one stop for each member)
- slice/held-copies `toldFiles` (`told_lawyers_files`) and `stopToldFile` (`stop_told_lawyers_file`), src/team-told.ts; the items read the same `toldTo`, so whoever is told can stop, and nobody else.
- **The count** is one row: a `stopped` by that member on that hold, whatever part they had then. Nothing more is kept.
- The id is the agreement's own (`held-copies.` and 32 characters). It names no taking; `stop_locked_copies` refuses such a member as before.
- Refused: `told_file_unknown` (also to who has a part), `taking_over`, `stopped_once`. The last, and a stop that isn't offered, tell that the two files are for one dispute, and no more; the words speak of "this", and name no dispute.
- Their name goes to those who have a part (`copies_stopped`); the other members read only that it was stopped.
- A release of the hold, or one of the two gone, isn't told them: until its time is over it reads as it did, and can be stopped.
- ui/action src/hold-team-told.ts: a section of its own on Litigation hold, and by itself where the item leads. Nothing in it needs the hold to be seen.
- Words also changed: `not_yours_to_stop`, `stop_locked_copies`, `take-gone`.

## The cases, by hand
| Act | Refusals read | Why it passes |
|---|---|---|
| team-told 1, all acts | `askRun`, `askRefused`, `agreeRun`, `stopRun`, `lawyersFile` | as account-m.md has it. ann, eve, fay are there since 2000 in the made-up world; cy began now, and is no member 30 days before. bo's item has the agreement's id, in no secret of the list |
| cleared-knock 3 | `discardItems`, `expungeDocument`, `makeRun`, `myLawyersFile` | bo and cy began after the first two things went; bo is in TIPS and has the later; cy isn't. dee has the knock |
| two-members 1, fay | | three count, one of them neither of the two: bo is told nothing |
| team-told 2: `askForLockedCopies` by ann, twice | `askRefused`; `taking_under_way` | she placed it, eve administers; the first is stopped by then |
| `agreeToLockedCopies` by eve | `agreeRun` | asked, not by her, a drawn lock, password by `done` |
| `stopToldFile` by bo with the taking's id | `stopToldRun` | no file told has that id: `told_file_unknown` |
| by eve | `toldTo` leaves out who has a part | `told_file_unknown`, and an empty list |
| by bo | told, `agreed`, no stop of theirs | written; `for_team` 1, so it stays told |
| by cy, the first | `stopped` | `taking_over`, before the count is asked |
| by bo, the second | `stopped_once`; by cy | no stop of cy's on that hold: written |
| ui/action own-file 2 | `toldFiles` given empty, else "nothing here" would wait for it | |

## Checked
Types: kernel/members, slice/held-copies, edge/words, ui/action, ui/home, every package that names kernel/members, what names slice/held-copies or ui/action, and dist/bundler: 71, none failed (tc-m2.out), at the code of efa53b2f57. Biome, Node's reader. Key lists: right but for found/ai-gate and found/register-files, which aren't of this landing (left-a.md). origin/main isn't taken in.

## Sessions' readings that Bob may overturn (body.md 5a, 9)
The 30 days; that who came into the project later may have the thing (9); one stop for each member. Several members can hold a file up one after another, each once.

## Left
1. A fresh reader for the three commits with code: 28a4dc2e4d, 661efd2b5e, efa53b2f57.
2. This branch into the joint.
3. Papers brought up: body.md (5a and the line under the table), folds.md (`yeq2a5`, `7vkb7r`), owed-p2.md with its page, never-run.md.
