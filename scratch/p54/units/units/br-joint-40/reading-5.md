# Joint 40, fifth reading (31 December 2026): five packages by a table, and aa241b081, 4dcbd7caf, 0d567e1dd, 3be0e0fd6
No test was run, `once` neither. tsc -b of test and test/workers of the five packages and biome pass.

Callers: ALL = may be told all of the AI's words; PART = is told some word (a member's in it, or their own reason); NONE. "Hold" below = confidential, a hold elsewhere or unknown, none near. Same for all five:
- Near hold, or unknown for the near one: everything confidential refused, for every caller; nothing written.
- No hold, or ended: all goes at once. What an earlier hold kept goes in citing with the next removal on the question, in steps with the next on the step, in action-dates and following by the same act or follow again; in case-drafts by its id by ALL. Nothing does it by itself (left.md, "Not built").
- The other three grounds: the whole team is asked where an AI's words are among what goes, all goes, and the placers are told (`over` null).
- A run beneath expunged (the forgetter): whole team asked; confidential refused under any hold; else the AI's words and every reason go, a member's stay; what was left by a hold goes whole (in case-drafts a flag without words stays listed to ALL).
- ALL under a hold: refused before anything is written, by id and by what lies on top, where they are listed it; silent keeping where nobody is told that the row is there.

## Under a hold, PART or NONE
| Package, removed by | State | Goes | Stays | Answer | What readers then see |
|---|---|---|---|---|---|
| citing, proposal's id | open | - | all | NONE: nothing_there | unchanged |
| | taken in part (row open or aside) | the member's words, own reason | AI's notes, another's reason (`isLeft`) | accepted | PART: gone; ALL: reads it (aside list); **history: own "set aside" line was hidden (mended)** |
| | taken whole | not nameable by id (taken): by its version | | nothing_there | |
| citing, version | aside, then taken, edited | version, the member's words | AI's notes, reason | accepted | as above; **own reason stayed (mended)** |
| | taken as proposed, another's reason | all but the reason | reason | accepted | PART: gone |
| | row kept only for `said_against` | the member's | AI's notes | accepted, for ALL too, in silence | in no list; an owner's case may list it without a claim |
| citing, a note | on the leg of a row kept | the live note | row marked left | accepted | PART: gone, as with no hold |
| citing, all else of the question | left before | own reason | rest | accepted | unchanged |
| action-dates, id | open/aside, own reason | own reason | rest (`is_left`) | accepted, again too | PART: gone, own line; ALL: reads the rest and the line |
| | no word told | - | all | nothing_there | |
| | aside by another, taken | the member's | AI's, reason | accepted | the other: gone, no line |
| action-dates, act or entry | open on the entry | - | all, left | accepted | PART: gone; ALL reads it |
| | aside, taken | act's words, the member's in the row | AI's, reason | accepted | as above; **own reason stayed (mended)** |
| action-dates, things gone | any | - | - | nothing_there but for ALL | |
| case-drafts, id | open sentences | - | all | nothing_there | |
| | flag aside, own reason | own reason | why (`closed` + aside) | gone | PART: gone; ALL: reads it |
| | taken, left as it was, another's reason | sentences | reason, listed to nobody | gone | gone for everybody |
| case-drafts, account | open flags | account | flag, closed, place 0 | gone | gone for everybody |
| | flag aside | account | flag, left | gone | PART: gone; **own reason stayed (mended)** |
| | flag closed since | account | flag | gone, for ALL too | listed to nobody before and after |
| following, id | own reason | reason | why | accepted | PART: row without words; **where the AI had given no why the row went, so the two were told apart (mended)** |
| following, follow | taken | versions, reasons, the member's words, own reason | AI's | accepted, or nothing_to_expunge where no word is told | the same, and the same mend |
| steps, id | any told | - | all | hold_in_place, for every caller and a member's own proposal alike, as its contract says of every proposal | unchanged, so it tells nothing of these words |
| steps, act on the step | aside, taken, work kept | step's words, work | AI's why, another's reason (`gone`) | accepted | listed to nobody; **own reason stayed (mended)** |
| | taken, work changed | step's words | proposal, untouched | accepted | ALL as before |

## Found and mended
1. **citing, action-dates, case-drafts, steps: words that should go stayed.** The member's own reason for setting a proposal aside, where they removed what lies on top of it and not the proposal itself, was kept, and ALL went on reading it (in steps nobody did). Following had this mend already (3be0e0fd6), sweeps and determinations always.
2. **citing: something was given away.** Whoever had set an account aside read that line of their own in the question's history after a removal with no hold, and lost it where a hold kept the rest. Reading 3 had this as doubtful. Now `suggestionGone` is said of both.
3. **following: something was given away, hold or none.** After a removal the row stayed, without words, where the AI had given a why that PART isn't told, and went where it had given none; so too of another's reason. Now it stays in each (`restFor`, `isAsRun`).
Nothing was found where a hold's words are destroyed.

## The four commits
aa241b081 right but for 1 and 2 above; 4dcbd7caf right; 0d567e1dd right but for 1; 3be0e0fd6 right but for 3 (older than it).
Migration of action-dates: step 3 adds a column with no default to a table that is on main with steps 1 and 2; old rows read NULL, that is not left, as they were; the row put back names it; the forgetter's `rows.put` carries it. citing's `isLeft` and case-drafts' `closed` with `aside` are found in no old row.

## Cases changed, read line by line against the worlds, not run
citing: one new case at the end (own reason, own line). action-dates (last case), case-drafts (last), following (last), steps (last): one proposal more or a reason more in each.

## docket-inbox's doubtful point: no fault
A name that is the AI's own stays listed aside to ALL alone, who may be told it; for PART and NONE it is as gone either way. The contract's "there for nobody" speaks of a caller who isn't told all; it goes by itself once the hold ends. The member's own reason is held with it till then, shown as it was; left so, since that path has no call by which to judge who is told all.

## One shared judge
Worth making, later. The faults come of each package writing for itself "what is left of a proposal that a member removes": citing `ofTheAi` + `withoutOwn`, action-dates `withoutTheirs` + `takeWords`, case-drafts `lessOf`, following `restFor`, steps `restOf`, sweeps free-words, docket-inbox `beneathOf`. One pure function in kernel/work beside `withoutFreeWords` (told.ts): given the free words, the proposal with its aside, how it was taken up, the caller and whether they are told all, it answers what goes and what stays, own reason included. About 30 lines with 15 of contract, and it takes some 60 to 80 lines out of seven packages. What it can't do is the mark of what is left and who sees it, which stands in each package's rows. Cost: kernel/work is beneath almost everything, so its change makes nearly every suite due once. So not in this joint; with the next change of kernel/work that is due anyway.

## Doubtful, as before
- case-drafts: a left flag whose run's reading is expunged stays listed to ALL without words, for good.
- action-dates: another who had set aside a proposal that a hold keeps finds it gone and no line of it; with no hold there is a line without why.
- citing: an account kept for `said_against` alone, left without its claim, may count in an owner's case with an empty claim.
