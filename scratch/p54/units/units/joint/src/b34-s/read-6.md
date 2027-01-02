# Part 6 of S, read by its first reader (2 January 2027)

Branch claude/sm-b34-fence2, read at ac4904678f; one mend, c4998f1eb (intake/withholding). **SOUND with that mend.** My view was made by the code before pr-6.md and left-6.md were opened.

## The table, by the code
What one member reads of a thing that an AI's run proposed. "Before" = before this part, "after" = with it. It makes no difference whether the thing was made before or after the change: each is judged as it is read, from the rows by, machine and at, which all five tables had already.

| The member | Recommendation | Flag | Date, statement | A run's request |
|---|---|---|---|---|
| sees all | whole -> same | whole -> same | whole -> same | told -> same |
| something is kept | respects without the reason -> **nothing** | place without the reason -> **nothing** | whole (!) -> **nothing** | told, if the run is seen -> **nothing** |
| something is gone, none kept | without the reason -> same | same | whole -> same (no words of the AI's own) | told -> same |
| kept, and set it aside themself | told, without the AI's reason -> same | – | told -> same | – |
| kept, a member took it up | told, without the AI's reason -> same | ended, as for all | told -> same | – |
| nothing known of the run | without the reason -> **nothing, for every member** | the same | whole -> **nothing** | the run's own row is asked first; where it is there and its reads aren't: told -> **nothing** |
| the system | all, in each case, before and after (`told.ts`, ctx.class scheduler; contradiction's `whole` is the scheduler's own context, compose.ts:3390) | | | |
| the run itself | its own, always (carried.ts `isOwn`) | | | |

Lists, positions, counts, history and acts give the same answer for a hidden one as for an id that names nothing. Checked: time and bias both lists, the position, taking up, setting aside; contradiction `heldOn`, `respectsOf`, `actsSeen`, `removedSeen`, `recommendationsOpen`, `expunge`, `candidateToActOn`; withholding `candidates`, `passed`, `tells`; gathering list and withdrawing.

## Findings
1. **(3, mended, c4998f1eb) withholding `flagRun`: what a member or another run found could still be shown to nobody who covers the paper.** As built, a flag that the finder could see stopped theirs. So: run 1 read a limited paper and flags a place on an open one; Ann, who sees all, flags that place herself, or a second run that read nothing else finds it. Both got `flagged: 0`, and Bo, who covers the paper, was told of neither. Before this part Bo saw the place. Now an AI's open flag stops its own run alone; a member's flag stops everybody; one dealt with stops every machine, as before. The list shows each place once and `endAt` ends all flags on it, so nothing else changes.
   - Cost: several rows for one place; a later run counts such a place as its own proposal; where the first flag has no reason and a later one has, the first one's (none) is shown.
   - New lines in withholding's fenced case (a second run added to its world). Old case redacting.cases.ts: dee's flag is 1 (was 0), a later number 4 (was 3): traced by hand, **not run** (due at the joint).
2. **(3, accepted by Arch's answer 3; nothing to do) The one check whose silence may be read as clean is the flag.** Who decides, and isn't told:
   - whoever covers: `flagged` shows nothing where the list is empty, ui/document keeping.ts:760; covering, :919 -> `redactRun`, redacting.ts;
   - whoever approves the copy: keeping.ts:870 -> `approveRun`, redacting.ts:492. It never asked for flags standing, before this change either, and the page lists what was covered, not what was flagged;
   - whoever opens a limited paper to the team: keeping.ts:525 (`openToTeam`).
   No page says "nothing was flagged". slice/docket judge.ts:244 reads redactions alone, not flags. No other check, notice or gate reads a flag, a recommendation, a proposed date or a request. pr-6.md now says so.
3. **(2, open, for the coordinator) A sentence that became untrue:** contradiction-acts items.ts:129 tells "Machine work: no member has looked at it yet." (edge/words items.ts:458, 472) wherever `touched` is false. A teammate is now told it also where another member set aside a recommendation hidden from them. (A conflict acted on through a hidden question had the same fault before.) The way: "Machine work: no decision of a member on it is shown to you." would tell that something may be hidden, so rather **"Machine work: it waits for a member."** Not done: edge/words is shared, and contradiction-acts is Port's.
4. **(2, open, with Port's contradiction-acts) `recommendRespects`' contract says "The same respects recommended again for one candidate are held once; where a member … has decided on them, the assistant is answered `null`".** That holds now only for what the asking run is told of. A run that isn't told of a recommendation, or that it was set aside, holds the same respects again, and whoever sees both sees two. Add: "of those that the call is told of". Not done: Port's package.
   - The other way round, a run that is told of the first isn't held beside it, so somebody who isn't told of the first is told of neither. For a recommendation that costs nothing (they can name the respect themself), so finding 1's mend isn't carried over.
5. **(1, accepted) A run's member whose own sight shrank** (a paper limited since) can't withdraw that run's waiting request any more, nor can anybody else. It ends by its own expiry. Arch's rule, and the new case holds to it.
6. **(1, accepted) Numbers of flags have gaps.** left-6.md says it, rightly: a gap also stands where one was dealt with.
7. **(1, accepted) Why somebody set a date or statement aside stays told** to whoever isn't told of all, once it was taken up: `proposalsTold` empties that reason only where an AI's own words stand, and these have none. As before the change.
8. **(1) The log of looks** tells an address that a run tried, to whoever may see the run (`registerAuthority`, "run"), as the paper's receipt does. The same ruling (6); added to pr-6.md.
9. **(1, left) time's contract** says less than the code (`openTimeProposals`). It has 373 bytes left, and opening it would bring back what stands on it. Agreed with the builder.

## The five questions
1. The table above. 2. **Firmer about a government: no.** The candidate isn't fenced; setting aside a recommendation moves neither weight nor state (ways.ts:43, `decides` and `makesDuty` false); nothing in time counts before it is taken up, so nothing turns from undetermined to overdue. 3. Finding 2. 4. **Cut off: nobody needed,** but for finding 5. The run reads its own, the forgetters go over the raw rows, gathering's work on requests never asks `askersSeen`. 5. Findings 3 and 4; withholding's own CLAUDE.md mended.

## The builder's claims, checked
- F5 needs nothing: **true.** `keepDrawnFor` has one caller with a proposal, proposals.ts:375, within the taking up.
- Port's lines on claude/br-p1-u7: not touched by my commit (withholding alone).
- "Another run … finds the place again, and that flag is told": untrue in the case of finding 1, true now. Ruling 2 corrected.

## Ran
withholding: types (green), `test/fenced.test.ts` once (green); biome ci --changed green. No needless run. No suite.
**To run** stays as left-6.md has it; withholding's redacting cases are among its suite.

## Another reader
Not needed for the part. My commit (src: six lines of `flagRun`) is for the coordinator to read.
