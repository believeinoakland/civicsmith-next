# F2, read (head cb010ee1b8; the builder's head was dae3ddb37e)

SOUND with two commits of mine. No second reader is needed for F2; the coordinator reads the two commits.
(The papers were open beside the code as I read, not after it: the prompt named them. So this is no blind reading.)

## Found
1. **MENDED, 869378e32d. An objective could still read "met", or an instance fall out unseen, by a DAY that wasn't found.** `summable` leaves out a figure whose typed year lies outside the days asked for, and `amountJudged` looked only at those counted. So with $150 found in 2026 and $70 typed to 2019, a year its words don't have, "at most 200 in 2026" read "met" with no word; with a least amount the instance fell out. Standing alone the same figure read undetermined. The paper told this as a tradeoff; it goes against ruling 1, so it is mended: such an instance is `undetermined`, no total, `period_undetermined` ("because when one of its amounts falls can't be told"): an old code and old words. amounts.ts, one new case.
2. **The other paths hold, by reading.** Share: an undetermined instance counts in what matched and not in what meets, so "met" is never reached by one. Gaps, "none is held", the dashboard, a report, the items and a closing all read the same `conditionRead`. The kept reading (`READING`) is worked out anew within a day and answers no progress.
3. **Left, told.** (a) What a project closed BEFORE this landing kept stays as kept: it may say "met" by such an amount, as of its closing. (b) An instance that lacks a stage AND has an amount not found reads `short`, as the contract's table has it for every amount that can't be told. So a need may read "not met" by one whose amount, read rightly, would put it outside. That it lacks the stage is true. Not changed. (c) F1's line on figures beneath is still to come.
4. **"Acts set beside a rule".** To whom: the op gates by project and lists only what the call sees; a hidden rule isn't named and the row says that something is withheld; no count; `next` is the op's own.
   - Undetermined now: the row says nothing of a rule's outcome, so it isn't untrue. Nothing added.
   - **The act's event was withdrawn: weight 4, NOT mended.** The row still names an office's act beside a rule, with the day it was set there, though the record took the act back as recorded by mistake; only the act's own page says so. What the members did is true, but a reader takes the office to have done the act. `DeterminationListed` doesn't tell it (`ActShown.withdrawn` is on the whole read alone), and that package is Port's. Text for a notice, not raised:
     > On slice/determinations `DeterminationListed`, kind flaw. Weight 4, of a government. A list of determinations doesn't tell that an act's event was withdrawn, as `ActShown.withdrawn` does on the act's own page. So the project's page (ui/projects src/project-beside-rules.ts) lists it as an act of that office. Should: `act.withdrawn` in the list too, by `isActWithdrawn` for the call; ui/projects then says `screen.matter.event-withdrawn` in the row.
   - Tiny: past 500 rules asked for, an act with some names known shows those alone and doesn't say there are more. Its page has all.
5. **Closing.** True as built. An action or plan that the owner can't see is not told of, and nothing says "none is open", so nothing untrue is said. "Can't be told" comes with a next page, a page turned, a refusal, a milestone withheld or undetermined.
6. **Old cases of ui/projects against the two new ops.** test/drawn.ts answers "waiting" for what a case doesn't name, so no made-up answer is missing and none has a wrong shape; those of milestones have `items`. projects.test.ts holds each op to its owner's and has both. No list of a page's ops stands in another package (searched).

## rest.md line 31: events DO come into `read_from`, so it is built, cb010ee1b8
instances.ts `judged`: `from` has every `stage.placed`, and an event may be placed in a stage; progress.ts `flowJudged` passes it on; gaps.ts:137 keeps it. readers.ts now asks besides, for an `EVT-` id, `knownBy(id, when it was measured)`.
It took more than two lines, since this package had no handle of time: `ProjectsStart.time`, given in app/plane compose.ts and in the made-up worlds of slice/projects and slice/case-signing. **A new dependency, for the coordinator:** `substrate-time` goes from devDependencies to dependencies of slice/projects; the lock moves that one link.
One new case: event-joined.test.ts. By rest.md, not by a run, it would fail without the line.

## Run
Types of slice/projects, slice/case-signing, app/plane: passed. unfound.test.ts and event-joined.test.ts: passed, once each. biome ci 0 errors, package-keys right, merged --dry-run: no contract notice. No needless run. Contract 93,683 bytes.
**To run, the whole suites:** slice/projects, ui/projects, edge/words, slice/case-signing (its made-up world); app/plane in ci.
