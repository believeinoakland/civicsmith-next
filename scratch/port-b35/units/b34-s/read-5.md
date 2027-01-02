# Part 5 of S, read by its first reader (2 January 2027)

Branch claude/sm-b34-fence, read at 8d0a1dccfc; one mend. **SOUND.** My table was made by the code before pr-5.md and left-5.md were opened.

## The table, by the code
"Bare" = the proposal with its words empty, and nothing where the words are the proposal. Whole = as held.

| What its run had read | Its own member | Teammate who sees all | Doesn't see one paper | Saw all but what was purged | Scheduler | Another AI |
|---|---|---|---|---|---|---|
| all held | whole | whole | nothing | – | whole | by its own sight, and noted as read |
| paper expunged | bare | bare | nothing | – | bare | bare to who could see it, not noted |
| letter's file gave way | bare | bare | nothing | – | bare | bare |
| paper purged, step or row gone | bare | – | nothing | nothing | bare | nothing, its member's next run too |
| question it was over, gone | bare | nothing | nothing | nothing | bare | nothing |
| run unknown | nothing | nothing | nothing | nothing | bare | nothing |

- **Taken up:** stays for everybody; words that are still the AI's go where not all is seen. As proposed: whole for all.
- **Set aside by the caller:** stays, bare, with their own reason. **By another:** as an open one.
- **An act, a position, a count, a search, a citation:** where the table says nothing, the same answer as for one that never was (`proposal_unknown`, `position_malformed`, `suggestion_unknown`; ties hunchOf and openProposalsRun, review answerRun).
- **The run itself:** whole, or bare once its AI may not have something any more.
- **A run's page** (`counted`): one taken up is left out too where its run's reads are kept. It says that something was left out, as it did before.

## Findings
1. **(weighs, mended) ties `keepMemberNote`.** Live rows were judged and the mark that replaces them wasn't. So whoever had been told of no hunch got "something placed of this letter went from this theme" once the row was taken, and not a moment before: the jump itself told them. The builder left it since the note's form is kernel/passages'. That form holds it: `seenBy` is judged by ties' own `sees`. The mark now names who proposed and when, and `sees` asks `proposalsTold`. The row and the mark go by this one judge. Only a machine's rejected hunch is touched.
   - Cost: whoever rejected a hunch, and from whom something its run had read is kept since, isn't told that it went. To keep that would need their name in the mark.
   - Marks made before this name no run and stay as they are.
2. **(light, for part 4's builder) project-stances `thingsSeen`**: see below.
3. **(light, older than this part, described) Turns of a conversation.** Ann has a run over a question that still stands in an AI's words, then carries the conversation on in a run over the record. The second run keeps that question among what it read (`rowsOf`, carried.ts), and it is judged by the record alone. Unless a look of the first run asked for the question, nothing says what the run that raised it had read. So a teammate who isn't told of the question may be told what the second run proposes. Found by reading; no case shows it. The way: `rowsOf` adds what the raising run had read (`PROPOSAL.held_id` is the question). Not done here: it would also take such turns from the AI (`tellable`), and it must not count once a member took the question up. For T, which opens these files.
4. **(light, accepted) A run told a bare proposal of another's isn't noted as told** (F4). To note it would put a paper that is gone among what the run read, and its step would begin anew for ever (`mayHaveTold`).
5. **(untrue sentence, corrected)** pr-5.md, ruling 4: not "everybody", and not for every run that read the question.

## What the builder left open
1. `keepMemberNote`: mended, finding 1.
2. **`thingsSeen`, for part 4's builder (not changed by me).** The builder is right. A question leaves the record whole in two ways: a purge, already "untold"; and `goesWhole` (question-keeping raised.ts:221), by which it stood in an AI's words that went. So every "gone" answered of a question is answered by limits that never said who was told of it, against the contract's own "the call could see it as it went".
   - Weight: light. Whoever is concerned was told before that something is left out there, and now learns its id and that it is gone; no words. Most things that cite a question keep it from going whole (`isRestedOn`, `isKeptAbove`).
   - **The mend, in seen.ts `thingsSeen`:** `if (isUntold(record, thing) || parseId(INQUIRY_ID, thing).ok) return "untold";`, with a sentence at `untold` in the contract.
   - Cost: whoever could see the question reads "something is left out" in place of "gone", in a journal's milestone for one. Before building, read the callers that tell "gone" from "untold": project-journal milestones.ts:55, flags.ts:70; project-stances flag-events.ts:132 and :143, words.ts:137.
3. **The departure from F4: agreed.** Nothing smaller is as true:
   - *Purged:* the record answers `null` for its limit as it does for an open paper (`wholeRestriction`), and `arfayn` withholds from every member what names it. To keep who could see it is to keep what the purge forgets.
   - *A row or a step:* its owner keeps nothing of it.
   - *A question:* limits are untrue for a run over it. One could find the run that raised it (`PROPOSAL.held_id`) and judge by that one's reads, with a guard against going round. That is true, but not small, and gives back only proposals without words. Not advised.
   - The cost stands as pr-5.md tells it.

## Ran
ties `test/fenced.test.ts`, once, green (2 cases, one new). Types of ties green. No needless run. The suites stand in left-5.md, unchanged. ties' contract didn't change.
