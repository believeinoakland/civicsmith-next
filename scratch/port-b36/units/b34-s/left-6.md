# S, part 6: what is left

**What a `null` does, package by package (walked by hand; "case" where the new case proves it)**
| | A count or list | A To-do or notice | An act on it | Who took it up |
|---|---|---|---|---|
| contradiction | gone from `recommended`, `setAside`, `recommendationsOpen`, the history, what was removed, `differences.recommended` (case, but the last two) | contradiction-acts' items go by the candidate, which stays | taking from it: refused as unknown by contradiction-acts; expunging its words: `nothing_there` | all go on seeing it, without words (case) |
| withholding | gone from `candidates`, `passed`, `tells` (case) | none rests on a flag | passing over: not counted (case); covering the place ends it too | – |
| time | gone from both lists, and as a position (case) | none | `proposal_unknown` (case) | everybody is told (case) |
| bias | the same (case) | none: its debts go by sets | the same (case) | the same (case) |
| gathering | gone from the list (case) | none: items are of members' own requests | withdrawing: `request_unknown` (case) | – |

**Where this meets claude/br-p1-u7 (Port), slice/contradiction**
- That branch changes contract.ts, disclosing.ts, expunge.ts and shown.ts. This one changes sight.ts, candidate.ts, free-words.ts, recommendations.ts, CLAUDE.md, and lines 20-21 of contract.ts.
- They meet in contract.ts's head alone: Port's line is 23, one unchanged line apart. `git merge-tree` of both heads finds no conflict anywhere, and contract.ts has 99,988 bytes merged. No function is changed by both. `SideShown`'s and `expunge`'s lines don't touch recommendations.
- contract.ts is 7 bytes shorter here; the limit is 100,000.

**To know**
- withholding numbers a paper's flags in order, and a member is told the number. Where one is hidden the numbers have a gap. A gap already stood wherever a flag was dealt with, which is told to nobody either, so it says at most "one was flagged once, and dealt with or kept from you". Not mended: the numbers are the table's key and the act's argument.
- withholding `flagged` tells a run less than it sent where a member dealt with a hidden flag on that place (F12's ruling).
- gathering `cutGathered` still goes by who may see the run, as before: an address cut back is cut in the requests of whoever can't be told apart from the member.
- substrate/time's contract wasn't opened. Its sentences on `proposeToTime` ("told only to a call that sees the project its run is over") and `openTimeProposals` stay true and say less than the code does; the full rule stands at `proposalsTold`. To be said there once that contract is split.

**Ran:** five new files `test/fenced.test.ts` (contradiction, withholding, time, bias, gathering), each once and green. No needless run. Types of the five, of app/plane and of all between: green by types.sh.
- Types of the five and of all that stands above them: 232 tasks, 0 failed, by types.sh. biome ci --changed and package-keys green.
- `canon merged --dry-run`: none of this part's packages is unstated. Two others on this branch are: substrate/datasets and substrate/obligation-forms ("who must act is not stated"); neither was touched here.
- First reader: read-6.md, one mend (c4998f1eb); withholding's fenced.test.ts ran once again, green; types of withholding green.

**To run** (the last reader, once, at the joint): the suites of the five; intake/review (its world gives the hold); app/plane; and what rests on tools/world-capture, as `pnpm check` says.
- Changed and not run: the old cases named in pr-6.md.
