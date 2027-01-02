# What b33-held/mend.md asked for, mended (claude/sm-b32-joint, head 6b25b31ad, pushed; main of 1 January 2027, e8ab92ecd, taken in; 1399 isn't)

## 1. A duty met by an event withdrawn for Bo (292a124fb, 263e56807, 0d6726128)
**Cause.** Once A is joined into B with B's id kept, B's id opens A to Bo. `knownBy` rightly lists nothing for what was kept by B before, but so it does for what he never knew. Nothing told the two apart.
**Mend.** `eventLost(time, ctx, id, at)` of substrate/time: "withdrawn", "gone" or `null` (src/ids-seen.ts `lostOf`; contract 99,627 of 100,000 bytes). It answers inside, and names no event.
- obligations: `matchSeen`, `matchDate`, `asStands` (`isLost` in src/event-keys.ts), `standsOn`, and taking a match back (`nothing_matched`). The match isn't told (`null`): the door would turn B into A, and so say that A was withdrawn.
- money: `eventTold` (src/facts.ts) tells it as withdrawn again, so a payment's day is unknown as before.
- calendar: a stage that B stood in is `item_withdrawn` still, and the scan raises nothing.

### The walk (read; the rows marked * have a case)
Bo's answer is for a duty past its day. "Before" is before the joining.
| What happened | Before | Was, at c2ed6d424 | Now |
|---|---|---|---|
| B withdrawn, A joined into B (B kept) * | undetermined | **overdue** | undetermined, the match not told |
| B withdrawn, B joined into A (A kept) | undetermined, B named | the same | the same |
| B's paper gone, B kept | overdue (a match whose event he can't see counts for nothing), the removal told where a file gave way | overdue | overdue |
| Three in a row: A into B, then B into C * (time's answer) | undetermined | overdue | undetermined |
| Parted again | | as before the joining | the same |
| B brought back * | | met | met |
| Matched by B after the joining | | of the one event, by A's day | the same |
| Matched before he knew B | as `knownBy` has it: nothing, or withdrawn where he came to know B before any joining | nothing | as before the joining |
| An earlier match beneath the one by B (`governingOf`, `rowsFor`) | the one by B governs | the earlier one did | the one by B governs |
| Paid at B * | undetermined | dated by its accounting period, so late | undetermined |
| The duty is set off by B itself | he has no such occurrence | A sets it off, its own matches stand | the same |
| The whole team's reading and the overdue scan | asked by sight alike (`matchSeen`, `matchCame`) | would note "overdue" anew | nothing new is noted |
| **The duty's law starts, ends or is adopted at B** | undetermined | **overdue** | **overdue: open** |
| **Met by a calculation that rests on B** | undetermined | **overdue** | **overdue: open** |

**The last two are open, weight 5,** in b33-raised/lost-rests.md. Norms need a bound that is stated with no event: `seesEvent` answering yes would have B's day read as A's, and B named as A. That is a change of norms' contract, and more than this mend. Nobody meets it before a screen joins events. Arch decides whether the landing waits for it.

### Every package that judges by what was kept by an event's id
"Turns" means from "withdrawn" or "undetermined" to "as though it weren't there", where B is the one kept.
| Package | Where | Turns? |
|---|---|---|
| calendar | src/progressions.ts `instanceOf`, src/placed.ts `isOpenPlacing` | did; mended |
| money | src/facts.ts `eventTold` | did; mended |
| money-sums | src/contract-money.ts:224, by `concernsWithdrawn` | did; met by money's mend |
| norms | src/state.ts:185 `seesEvent` | **yes, open** |
| norm-binding | src/state.ts:142 `seesEvent` | **yes, open** |
| analysis | src/stated.ts `restSeen`, src/withdrawn.ts | **yes, open** |
| datasets | src/stated.ts `restSeen` | **yes, open** |
| organisations | src/validity.ts `resolveValidity` | **yes, open** |
| office-acts | src/reading.ts `knew` | what an office said is withheld; it judges nothing by it |
| people | src/sight.ts `eventSeen` | no: one withdrawn counted as unseen before the joining too |
| Port's (told, not walked) | norm-answers, determinations, success-records, breach-effects, filing-facts, action-dates, counsel-packets | `eventLost` is the answer asked for in port-lost-kept.md, §4 point 4 |

**kept-since.md isn't served.** It needs an id to ask by, and a line in seven packages, for weight 3; time's contract has 373 bytes left. It stays a notice.

## 2. slice/understanding: not mended, b33-raised/found-since.md
It takes a slot, app/plane's line, four made-up worlds and a new dependency, so it isn't a few lines. `since` of an overdue duty is worked out from its due day, so that isn't a second cause.

## 3. The description
landing.md: all eight differences of open.md but two. Number 5 (ruling 27's "two sentences") wasn't held by me; number 6 is a notice's text. New: rulings 44 and 45, five lines under "Not built", `hwv8dh` in the folds, and what `0sqc31` and `gkb9v6` promise beyond what is built. Arch's fold-joined.json needs the added sentence of `8vc2p7`, and its `owes` change: obligations is met for matches, and norms, norm-binding, analysis, datasets and organisations come in.
Notices written: lost-rests, found-since, same-day, unasked-limit.

## 4. What is due
`node $S/p18/runs/due.mjs /home/user/sm-b32-joint` (23 seconds, runs no test). Now 75 packages in 8 groups: b33-held/due.txt. New against g1 to g8: substrate/calendar, slice/projects, slice/aspirations, slice/project-journal. g1 to g8 weren't rewritten. Run it again once 1399 is in.

## Runs
Three, each by `pnpm once`, all green the first time: time `lost` (2 cases), obligations `met-lost` (2), calendar `placed-lost` (1). Needless: none. No suite. Types of time, money, calendar and obligations (src and tests), biome over the branch, and package-keys are clean. Types above these four weren't run: the one new export is an addition, and no other signature of a contract changed.
Not run: `canon merged --dry-run`.
