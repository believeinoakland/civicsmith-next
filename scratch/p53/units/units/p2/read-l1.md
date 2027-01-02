# P2, unit L1: a fresh reading (claude/br-p2-l1 up to 09f7b88db3, 2 January 2027)
**No test was run, the new and changed cases neither.** Type checks of slice/held-copies and edge/words, biome, the key lists and Node's reader pass. Not blind: I loaded the writer's account and the design in the same step as the rulings, and so before my own table. The table below was drawn from the rulings and the types, but I can't say it owes nothing to theirs.

**Found: two of weight 2, three of weight 3, all mended in 09f7b88db3, which nobody but me has read.** b75569c9de is now read by its writer and me.

## My table
| Step | Who may | Told (1424) | What anybody else can notice |
|---|---|---|---|
| asking | the placer; else who was told of the dispute; else who sees the hold, not one let in by a published case; with another administrator left | placer, every administrator, the asker | who sees the hold: that it was asked, by whom, why. Nobody else anything |
| agreeing | an administrator, not the asker, with the password | the same | the same |
| the 24 hours | nobody can shorten them: counted from the agreement's row, and that is written once | | |
| a stop | placer, administrators, asker, at any time | the same | the same |
| the making, each download | the asker, in a session of their own; each part of it a row | the same, before the first byte | the same |
| the end | the clock; the release; another asking | nobody: 1424 names steps, not the end | |

| Who | Notices |
|---|---|
| a member who can't see the hold | nothing: one answer for what is hidden and what never was, `not_an_administrator` before anything of an id |
| one from whom a source is hidden | that a file "may leave out" such things, in every file alike |
| one whose own paper is in it | nothing but the constant sentence at every removal; as Bob was told (1363, tradeoff) |
| an administrator who can't see the hold | who asks, the reason, that it is for a legal dispute; through the item's addressees who placed it, which `litigationHolds` `unseen` tells administrators already |
| an AI | nothing now (c) |

In goes every locked copy of the time, whatever dispute it was locked for; what names a source, the inbox or what a person gave stays out, counted only in the sealed last page.

## Found
| | Weight | What | |
|---|---|---|---|
| a | 2 | **The day could pass unstoppably.** A taking read `over`, and every stop was refused, while whoever agreed was no administrator or the asker saw the hold no more; but it "went on again" when they were back. So 24 hours could run while it seemed dead and nobody could stop it, and it was open at once after | a new reading `suspended`: nothing goes on, it stays in `openTakings`, and all who have a part can stop it. The case is there |
| b | 2 | **A file that fell into the part after its row could be reached in no part.** The page shows files by the copies of its own part; the next part had the bytes and no copy naming them. It would have met nearly every file of more than one part | a copy that names the file alone goes ahead of it. New case |
| c | 3 | An AI whose member sees the hold found a taking by its id through the record's row kind | `takingFor` answers it `null`. No case: nothing in this package's world asks the record of a row |
| d | 3 | `making` was worked out before the first byte and never held against what was then given: something destroyed during a long download gave a part with the mark of another making | compared before the last entry; it breaks off. In a case |
| e | 3 | A stop broke off between entries, not within a file of up to 200 MB; and the asker's sight was, after the first byte, only the one that the call came with | looked at before each piece of 4 MiB; before the last entry, without which nothing opens, the sight is asked anew |

**The rest of the wait holds:** a retry or a second asking needs both acts anew and ends the earlier one; `agreed` is written once; a clock set back only lengthens; a new administrator during the day sees every step and may stop; a stop is final and is judged in the transaction that writes. The agreement asks the password. The download asks none: 0ww3af doesn't name it, and the file is sealed.
**Logs, index, feed:** no consumer, no full text, no log line; errors name nothing. The reason and the acts travel in a team's copy, as a hold's own words do; the lock never.

## 3. Where it meets L2: l1-l2.md
`until` is gone from L1's `about` (it was `agreed.on` twice). Damaged files are the page's to tell, and L1's contract says so.

## 4. `holdFor`
**It is so:** a hold on a case goes through `casesOf` (app/plane holds.ts:18), which for one only prepared asks `preparedCaseSeen`, whose `positionIn` takes `joined` or `owner` alone; to the scheduler authority answers `uninvited` (`positionReader`). **There is no simpler way, and none is needed:** the rule asks whether the asker still sees the hold, which the scheduler's context couldn't answer either. It is four lines in J with what the root has (`admitCaller(ops, away(member))`, then `litigationHoldOf`), as `mayBeAskedReader` does; `gate` and `positionReader` answer a member away as in their session. J answers `null` only where the member isn't admitted or the hold isn't found, and lets anything else throw. The comment of `awayCredentials` names its users "and no other", so J adds this one.

## 5. The cases
Traced, each act against its refusals as they stand now: acts.ts 64-96 (ask), 127-151 (agree), 157-168 (stop); giving.ts from `lawyersFile` on; litigation-holds acts.ts `placeRun`, `standing`, destroying.ts:20-32; withholding removing.ts `expungeRun`; the ids as in account-l1.md. Changed expectations: bo's taking reads `suspended` (two-members, second case); the third case has a fourth taking, and ends `over, stopped, over, over`. New: a stop while eve is no administrator; a part broken off by a destruction; two files said to have 150 MB each (`saysSize`, no byte of them is read).
Least sure, as both rest on the capture family and I followed them by reading alone: that `fetched` has one locked arrival with `given` 0, and that no third file is let go in the removals of the new case.

## 6. Design, account, left, folds: what was missing
- **account-l1.md:** "it goes on again if what ended it is undone" is (a). **left-l1.md, "a Worker may ask its storage some thousands of times":** the plane allows 50,000 (app/plane configuration.ts:9), so several thousand files can be given out. What stays is time: every part asks each file's size. Not measured.
- **design.md, L1:** "over" for either of the two being gone is `suspended` now; "told at the first download" is each.
- **folds-l1.md:** `7vkb7r` gets besides: while whoever asked can't see the hold, or whoever agreed is no administrator, it is suspended, and can be stopped.
- Nobody is told that a taking goes on again after a suspension. It is seen where it stands, and the stop was there all the while. Weight 4, left.
- Until L3 the members who may see a source aren't told that a file was made, which 1366 asks. **So J must not open the door before L3 is in.**
