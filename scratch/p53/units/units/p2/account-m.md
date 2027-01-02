# P2, unit m: the mends asked by Arch's reader (open.md), and the sixth, from the joint's
On claude/br-p2-m, from the joint debce138d0. **Read by nobody but its writer. No test was run.** origin/main (7 commits ahead) isn't taken in.

| Commit | What |
|---|---|
| 667f9ae01f | words alone: 1 `counts.unread` (can't be read **or** never given out, and not which), 2 `screen.send.exhibits-unread` (nothing looks for lists by race and the like; now protected; a comment says when the sentence goes), 3 `own.what` and `make_my_lawyers_file` (one constant sentence) |
| 805903421c | 4: every member is told where nobody else would be. slice/held-copies, a reader in kernel/members (`administratorSinceReader`), words, app/plane, ui/home (a noun) |
| b87dfe9698 | 6: nothing that went is theirs who wasn't a member just before. slice/held-copies, `memberThenReader` in kernel/members, the owed page |

Checked: types of found/lawyer-file through edge/words, edge/words, kernel/members, slice/held-copies, ui/home, app/plane (the last after all code but comments); biome; 89 key lists; Node's reader. **Not type-checked:** ui/action, dist/bundler, and the other users of kernel/members, whose contract only gained two readers. Contracts: kernel/members 95.9 KB of 100, slice/held-copies 43.3.
Size of 4: about 125 lines added in src, comments and wiring among them, some 20 over the hundred; slice/held-copies alone has about 95. Built all the same.

## 4, settled
| | Decided | Why |
|---|---|---|
| Who counts as told | whoever placed the hold (active, a member for 30 days before the asking), each administrator (since last made one, 30 days before the asking) | `isTeamTold`, src/states.ts |
| When every member is told | fewer than two count, or none but the asker and the agreer | with one alone counted and two fresh accounts acting, that one may be behind both |
| At which step | from the agreement on, at each look, until the 7 days end; not at the asking | who agrees and when it opens aren't known, and a day remains |
| Somebody joins, before or after | changes nothing | their time begins too late |
| Somebody leaves before or after the 24 hours | every member is told from then on | asked anew at each look. They may have less than a day. The item bears the time of the agreement, so it can look older than its telling |
| They come back | told no more, unless an agreement, a download or a stop was written while it was so (`deed.for_team`) | no write on a read. An administrator who comes back is a fresh one (a reactivation takes it away); this is for whoever placed the hold |
| Steps after | a stop is told; a download isn't | the number of parts tells how much is locked |
| Who asked or agreed | in no value, id or case of the item, for who sees the hold too; its subject has the id of the agreement's row, which no op knows | |
| Who has a part | reads the steps, and not this beside | |

**What still shows:** whoever knows the rule learns from the telling that no other administrator of long standing is there; the members' list mostly tells who the administrators are.
**What still gets round it:** two accounts of one person made administrators over 30 days ahead; or an old ordinary account that placed the hold.

## 6, settled
Asked in one place, `rowFor` (src/for-member.ts), of **every** kind, not of the knock alone: by my look the same was true of the others.
| Kind | Was it so? |
|---|---|
| a discarded knock | yes |
| a document that the whole team saw, its text, its arrival, a giver's note, words on what shows it genuine | yes: who may see it last is asked of the member as they are now |
| an item of the inbox that isn't a knock | yes, where its remains are everybody's |
| a source's detail, a consent's evidence, a link to a person | no: their readers are named one by one. Held to the same all the same |
Joined at the very instant, away as it went, two changes at one instant, or nothing recorded: not told. One who left and came back before it went is told. Tradeoff: a named reader who was away that day can't hand it over.
**Left as it was ruled** (body, 9; told-later): a member of the team then, who came into the project only after the thing went, is told and has it.
What mend 4 tells is apart, and tells of no knock.

## The cases, by hand
| Act | Refusals read | Why it passes |
|---|---|---|
| **team-told**: `placed(w, MINE)` by ann | as in two-members | the same call |
| ask by ann | `askRefused`, acts.ts | she placed it, sees it, others administer |
| agree by eve | `agreeRun` | an administrator, not the asker, a lock drawn, password given by `done` |
| items of bo | `toTeam` | fay counts: none. Fay gone: ann and eve alone count, cy began now: told |
| `openTakings`, `stopLockedCopies` by bo | `takingFor` | no part and no sight of MINE: an empty list, `taking_unknown` |
| `partFor` ann after a day | `open`, giving.ts | `open`, eve still administers; the row is written with `for_team` 1; so fay's return turns nothing |
| stop by eve | `stopRun` | has a part, `open`; its own `for_team` is 0, the download's stands |
| **cleared-knock, third**: `cleared`, `given`, `expunged`, `downloaded`, `made` | account-l3-3.md | the same calls. bo and cy began at the clock's now, which is no earlier than the removals: `memberThen` is false, strictly before |
| the later document | | went an hour after they began: bo's (TIPS), not cy's |
| **two-members, first** | | fay administers too, else bo would now be told. No other older case holds a whole list of a partless member's items after an agreement (two-members' others ask before it or of eve; `toldOwn` filters) |

Neither new reader of kernel/members has a case; none was asked for. The world of slice/held-copies gives made-up ones.

## For Arch
1. Where every member is told, nobody but the two (and an administrator made since) can stop it. Should any member be able to then? Else they can only speak up, or release the hold where they may.
2. Are 30 days right? 
3. May a member who came into the project only after a source's thing went have it (ruling 9), now that one who joined the team later may not?
4. 1430.md (Arch's draft) needs the same as body.md: a ruling 5a, and a line in 9 and 12.

Papers brought up: body.md (Bob's table, the line under the first table, 5a, 9, 10, "In no file at all", 26 to 28, technical), folds.md (†), owed-p2.md with docs/engineering/slices/port/owed/p2-letters-holds.md, never-run.md.
