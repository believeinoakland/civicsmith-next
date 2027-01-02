# `nrjqw7mwz`, the small way: already on main; build nothing
Read in the code of claude/sm-b20-stale (6e7149b77a) and origin/main (496a1fdd77) on 31 December 2026. Nothing was run. `force.ts`, `ended.ts` and the notice's cases are the same in both.

## 1. What of the notice is still true
**Neither of its two things, as it words them.** Raised 30 December 13:30:54 UTC; mended 13:46 in 79cf56e8e8 (then 5bbf67a202, 42dbc9f541, 4e2171b31e), landed with joint 39. It wasn't Port's `nxy87nzpv`, nor `nb0k0387x` or `npn2recxk`: Port's provisions don't touch `force.ts`.

| The notice | The code now (`packages/substrate/obligations/src/force.ts`) | Case (`test/workers/passed-over.cases.ts`) |
|---|---|---|
| 1. another version, shut out by a bound that a limited paper dates | `takeShutOut`, called where not `withEnd` for each version with the same key: names its start (both captures too), its end, or the act that ended it | "...beside another version that a limited letter dates later..." |
| 2. an act on a part, or on the whole, after the day, whose day a limited paper gives | `howActs` answers "day", then `takeDayOf`: names the event and with it the letters that date it | "...of which a part was amended on a day that a limited letter alone tells..." |

- Both cases hold for `standsOn` and for a recorded change: Ann, who sees the letter, "in_force"; Bo "undetermined"; both "overdue".
- **`b20-flaws/table.md` line 65 is wrong.** It cites line 192, where only `withEnd` adds names; the naming without it stands further down (`takeShutOut`, `howActs`).
- **Why it is open all the same:** Port B's coordinator #38 decided so (30 December 14:07, todo-p38.md; joint 39's description): the names are still a list kept by hand, and 1297 is to take its place. The notice's words were never changed to say that, so it reads as an unmended leak.
- Port's provisions, held against both things: a withdrawn portion of another version reads as that whole version, for whoever sees the withdrawal and whoever doesn't; the papers of a withdrawn portion that the duty names are named (`portionsIn`, `withdrawnPapers`). I found no new gap.

## 2. What is left, beside the notice's words
- **A. A leak, narrow.** Policy V2 (same key) is limited to project A, and so is letter L, which alone dates its start. Whoever doesn't see V2 reads "in force" as Ann does, so `takeBeside` leaves L out on purpose, and V2 too. Later an owner releases V2 to the team (`releaseNorm`) and L stays limited. Bo now sees V2 without its day and reads "undetermined", but the old table or recorded change still tells him firmly "in force". He learns that some paper settles it. The same holds for a revision of a policy that displaces the source.
- **B. Kept for nothing, no leak.** An amendment that is itself limited to A, dated by another letter of A: Bo sees neither and reads "in force" as Ann does, yet the letter is named. So a table that tells it is kept from him. In a recorded change he is given his own reading, which says the same.
- **C. Not of the source, but of 1297:** `standsOn` doesn't name a calculation left out as stale. Whoever doesn't see what makes it stale reads "met", and is still given a table that says "overdue". `n3d4cwks4` changed when a calculation is told as stale, and what is recorded; it didn't change `standsOn`.

## 3. Who sees what
"Version" is V2 or the act; "letter" is what alone gives its day. "Before" is before 79cf56e8e8, "now" is main.

| Reader | Own reading | Table of acts, before | Table, now | Recorded change, before | Recorded change, now |
|---|---|---|---|---|---|
| sees version and letter | in force | in force | the same | in force | the same |
| sees the version, not the letter | undetermined | **in force: the leak** | not shown | **in force: the leak** | undetermined, their own reading |
| sees neither, a limited version shut out by its own bound | in force | in force | the same | in force | the same |
| sees neither, a limited act (B) | in force | in force | not shown, for nothing | in force | in force, their own reading |
| joined A later | in force | in force | shown, since ids are asked live | in force | in force |
| left A, version public | undetermined | **in force** | not shown | **in force** | undetermined |
| sees V2 only since its release (A) | undetermined | **in force** | **in force: left** | **in force** | **in force: left** |

- **What is recorded for good:** the state, the word on the source, and the ids it rests on (`rests.force.by`, `events`). The state is the same for all of these readers, so nobody loses a duty: "a doubt takes no duty away".
- **Notices and deadlines of duties** go by the state and tell nothing of the source's answer. The naming changes no notice, silences none, and makes no sentence firmer. A reader who can't see all is given their own reading, whose doubt is theirs already.
- A later change of sight in the other direction is safe: a public letter limited afterwards was named by its id, and is asked live.

## 4. The smallest change
**For the notice as written: none.** 0 lines, 0 bytes of the contract (99,991 of 100,000 stay), no suite, no landing.

**Can a small way close A surely? No, not for tables.** `on` is a list of ids that must all be seen. To name L for everybody closes A, but keeps every such table from whoever sees neither paper, though they read the same. That undoes 79cf56e8e8, and the notice itself asks that nothing else be kept from anybody. What is needed is "whoever sees V2 must see L", which is the mark ("doesn't see A") of way 3 in 1297's design.

**For recorded changes alone it could.** There whoever can't see all is given their own reading, so naming more costs them nothing. `forceBehind` would answer what `takeBeside` leaves out in a list apart, and `transitions.ts` would add that to `rests.force.by` only. It must stay out of `saidBy` and `Told.on`, or a change that nothing is owed would go with a paper that never said so. `whom.ts` (line 134) reads `by` of old rows alone, so it is untouched. About 25 lines and 60 of cases; suite of obligations. By judgment, not measured. **I don't recommend it:** tables would still tell it, and 1297 takes the same lines out again.

## 5. Old recorded rows
- Rows from before 30 December 13:46 name too little and stay as they are; nothing works them out again. The notice asks for just that ("changes recorded before keep what they have"). By HANDOFF no real team's papers are in yet, so none tells a real person anything.
- Rows since then name both things. No move of data is needed for closing the notice.

## 6. Cases
- **None to add for the notice, none made untrue.** Both of its things have a case, and a third holds that an act which gives its own day keeps nothing from anybody. They passed `ci` with joint 39.
- Without a case, as the readers of 30 December wrote: another version whose start rests on two captures (the test world gives captures no retrieval days). The code names both.
- For 1297, to be written with it, not now: A (release V2, L stays; table and recorded change), B, C.

## 7. Decisions, each with its tradeoff
1. **Nothing is built for the notice.** *Tradeoff:* A stays till 1297. It takes a limited policy with the source's own key, its day in a paper that stays limited, and an owner's release after the table or the change was made.
2. **`nrjqw7mwz` is not left worded as it is.** Two ways, the coordinator's and Arch's to choose:
   - *(a, recommended)* close it as met by 79cf56e8e8, and raise a new one on `standsOn` for 1297 with A, B and C. The record is then true; it costs one new key, and the places that name the old one (HANDOFF, ARCH-HANDOFF, rulings/1292.md) need a line.
   - *(b)* leave it open and add what is met and what is left. No key changes; but whoever reads its title still takes it for the old leak, as `table.md` did.
3. **B stays.** *Tradeoff:* some tables are kept from people who could have read them. The filter that ends B is the one that makes A, so it would trade a row lost for a leak.
4. **1297 keeps its place** (after the walk, before any real team's papers). Its reason is now A and C, and that each new rule beneath can open a gap; no longer the two things of the notice. *Tradeoff:* 1,250 lines in five packages for narrow gaps, so Arch may want to weigh it anew.

## 8. For the coordinator
- Take `nrjqw7mwz` out of LC and LE: it needs no slot, and no reader of a mend.
- `docs/harvest/rulings/1297.md` is neither on main nor in either checkout (only 1290 to 1294 and 1296 are, of the 1290s); I read 1297's design in claude/p40-scratch (`scratch/p40/units/units/br-one-judge/design.md`).
- Text for the new notice (a), ready to use: "What must be seen to be told how a duty stood is a list kept by hand, and three things are left. (A) A limited policy that shares the source's key, dated by a limited paper, isn't named; once the policy is released and the paper isn't, whoever sees the policy alone is still told firmly that the source was in force. (B) A limited act on the source is named by the letter that dates it, so a table is kept from people who see neither and read the same. (C) A calculation left out since it is stale to the caller isn't named. Item 1297's design mends all three."
