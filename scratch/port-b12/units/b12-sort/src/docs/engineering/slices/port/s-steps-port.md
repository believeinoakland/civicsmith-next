# `slice/steps`: report on the code

23 December 2026, branch `claude/s-steps`. Written to the contract as merged, over the real packages below it. How it is built is in the package's `CLAUDE.md`; the choices of the contract are in `../contracts/steps.md` and aren't repeated.

**Done.** Every item of the contract is bound: 35 ops, the handle's reads, the readers and slots, four kinds of item, three consumers. Nothing in it waits for another package but its slots: until `slice/action` fills `registerActionReader`, no step can wait for an action. The contract's note that `slice/inquiry`'s code blocked it is out of date.

## Contract changes

`slice/projects`, `slice/assistant`, `slice/action` and `slice/understanding` import this contract; all four still type-check, and none uses an item below.

| Item | Change | Why |
|---|---|---|
| `StepsStart` | `fence`, `demandKinds` new | a project kept from the assistant is not named to it (`hjk254`); the kinds of lawful demand the profiles list (`9vk4q9`) |
| `expungeFromStep`, `expungeStepProposal` | refuse `demand_kind_unlisted` too | a demand of a kind no profile lists is no ground; every other package has the code |
| `startSteps` | the detail is `{ package, packageCode }` | `code` met the refusal's own |
| `stepsExpungedUnderHold` | `step` is `null` for a proposal's words | a proposal is part of no step, and the hold's placer is still to be told |
| `STEPS_ITEMS` | comment: `endStep` is offered of a step under way alone | on a planned one it would be refused |
| `restingReader` | new | limiting a document afterward (`registerRestingReader`) |

## Tests

**86 here:** 82 cases in workerd over the real packages, 3 in plain Node, 1 on the shapes a model is told. All pass; `biome check` is clean and no citation is stale.

*Old tests:* 48, triaged by title, none copied, since they call the old door and fixtures. *Dropped (14):* the two of the fixtures, steps waiting on an arrival (nobody asks), bounds with `truncated` and reads of an older store, a look's date beside a find, counts of acceptance and of members, the project's bar, what was learned as a text of its own, and that no step holds another, which the types say. *Changed (4),* as the contract rules: the machine proposes a step and never plans one; a waiting step starts (`981gac`), and one set aside leaves a wait stuck; a member too weighs a like step first; whom to tell is asked for one reader. *The other 30* are proved anew.

*Not tested:* `not_a_session` at an op, since the door refuses first; a purge of the whole store; a real copy put back (its never-exported tables are emptied by hand instead); more than some 50 steps.

## Notices taken

All 15, to close with the pull request: `nk4d4dftx` `nscvhm0nm` `n97qc5aad` `nqg9wfecq` `nwmdabk7d` `nes3agqng` `nrp59864e` `ntwttc26r` `ntypx9zzt` `ngj6e3apd` `n72sjwap6` `ntw0k23gz` `n6q08agz4` `n2e0t66bg` `ndx0ra99r`. The contract had met each requirement among them already.

## Decided here, each with its tradeoff

1. **A wait for a document is met by one the source served since the wait was set.** An archive's copy says when the archive took it, and not when it came here, so an older one leaves the wait `undetermined`. *Against:* a member then has to say that it came.
2. **That what was awaited came is kept only for a document.** Said of a step, an action or a day, the wait is taken off instead, so that a member's word never makes dropped work read as met (`psdvea`). *Against:* the wait is then only in the history.
3. **A circle of waits is refused through any wait not ended,** also one on a step that has ended, since that may be started again.
4. **A shared cost that stopped standing never comes back.** A project that stops sharing or is hidden, even for an hour, ends it, and the owners are told anew within a day, without the earlier messages. *Against:* a conversation is lost.
5. **An owner who comes later is not shown what the others wrote before.** *Against:* they may ask what was said.
6. **Expunging a step's words takes the same words from every act on that step,** and from the proposal it came from, with its reasons. *Against:* more goes than was named.
7. **Only a tie a member made by hand rests on a document** when it is to be limited; one an act made says where it came from. *Against:* limiting it takes a product from the step for those outside.
8. **An address in a wait or a look is no words,** so nothing here expunges it.
9. **A page's position is the order of its last thing, sealed under a secret of this copy's own,** so it holds once that thing is gone. *Against:* one given before a copy was put back is refused after.
10. **The history is not an append-only table,** since a step nobody worked on leaves nothing; the code changes no row of it. *Against:* the store does not hold it so.
11. **No `OwnerRebuild`:** no table is made from another. In a copy put back, who follows, reminders, the project each step was taken in and proposals are gone, as their export class says; costs are told anew; and a step that was in a run stays under way until a member takes it over.
12. **A run over a project does a step on questions only where the step is not limited to other projects.**
13. **A cost is at most 40 characters, its currency three capitals.**

## Questions

None is Bob's, and none was raised. On items 399 and 400: this package takes nothing from a source and has no field for a phone or an address of a person; what members write in words is theirs to expunge.

## Left for others, for `OWED.md`

- **`substrate/entities`** (looked at on landing, and left: it isn't small, since every package that asks `heldAndVisible` of a document or a question would then be answered of an entity)**:** register its ids with the record as a kind of row. `heldAndVisible` knows none, so the log withholds from everybody a look that names an entity, and here such a look is refused (`subject_refused`). It works with no change here once they are registered.
- **The composition root:** `fence`, `demandKinds`; `restingReader` to capture's `registerRestingReader`, and this package's name among `CaptureStart.resting`; `stepTimeline` to time as `steps`; `registerStepOrder`; `STEP_WORK`, `STEPS_ITEMS`, `STEPS_READINGS`. `startSteps` fills the log's authority `step` itself.
- **`slice/network`:** count weeks of work kept as rows (`stepsChangedAfter`), as `OWED.md` says.
- **`slice/action`:** the slot. Starting a step inside its commit is still not offered, and blocks nothing.
- **Whoever keeps the holds:** `stepsExpungedUnderHold` may name no step.

## Fixes

23 December 2026, after `s-steps-verify.md` (17 findings). Every one was real; 17 fixed, none rejected.

| Finding | | Why, and what was done |
|---|---|---|
| V1 | fixed | A look that waits for the log is shown, told of in the history and expunged only by who may see all it names, its result included, as the log judges. |
| V2 | fixed | An expunging keeps which acts it took words from, and is told only to who may see each; one of an owner's message is in no history. |
| V3 | fixed | Each project must have shared the step since the telling, or the message, without a break. `slice/inquiry` says since when a project draws on a question. |
| V4 | fixed | An extent is held to the log's own bound, which `slice/looks` now exports. |
| V5 | fixed | Why a proposal's words were expunged is no longer kept, since no read shows it. |
| V6 | fixed | Every look of the step that was offered to the log is settled with it before any words go, and again as they go. |
| V7 | fixed | The project and the questions a row of the feed names stand in rows of their own, each cleared by its own purge. |
| V8 | fixed | A question that refers to the step already is answered before it is judged; `proposeStep` answers `step_held` for one likewise. |
| V9 | fixed | The question is asked of `slice/inquiry`, not of the record. |
| V10 | fixed | A position holds the order of the last thing, sealed, in all six lists and the queue. |
| V11 | fixed | A proposal goes with any question or hidden project it stood on, and one to refer to a step goes with the step. |
| V12 | fixed | A message nobody can read again is cleared within a day, but not under a litigation hold; its writer may expunge it at any time. |
| V13 | fixed | The log answers a look again with a find that somebody may see who may not see those before; each member is told of the first they may see. |
| V14 | fixed | `recordRunLook` throws for a member who is away, and both contracts say so. |
| V15 | fixed | Saying again that a document came writes nothing. |
| V16 | fixed | A case for each promise named. The case of the stop now puts the look in the log under the step's own message. |
| V17 | fixed | The order is read by `subjectsLooked`, which answers the look recorded last. |

**Contract changes.** Each package that uses a changed item is this one alone; the ops and types of this contract are as they were, but for what the comments say.

| Contract | Item | Change | Why |
|---|---|---|---|
| `slice/inquiry` | `projectsDrawing` | answers `since` too | V3: nobody else hears that a project stopped and drew again |
| `slice/looks` | `LOOK_DEPTH_MAX` | new | V4: one figure, in one place |
| `slice/looks` | `answeredAfter`, `AnsweredLook` | a look may be answered again | V13 |
| `slice/steps` | `expungeFromStep` | a message the caller wrote may be named too; a reason given with a message is not kept | V12, V2 |
| `slice/steps` | `expungeStepProposal` | the reason is not kept | V5 |
| `slice/steps` | `stepHistory`, `SharedCost`, `steps-orphans`, `stepsChangedAfter`, `recordRunLook`, `recordProduct` | comments only | V2, V3, V7, V11, V12, V14 |

**Decided here, each with its tradeoff**

1. **An expunging of words from several acts is told only to who sees all of them.** *Against:* who sees some reads that words are gone, and not by whom.
2. **A member who expunges a proposal's words, or a message's, is asked why, and it is not kept.** The tombstone says who, when and on what ground. *Against:* a member may think that it is.
3. **A project that moves from one question of a step to another reads as having shared since the later.** *Against:* where it never stopped, its owners are told once more, without the messages.
4. **What the owners wrote is deleted with no tombstone,** as other things cleared on a schedule are.
5. **The log judges who sees a find by what it names,** not by who is limited, so it may answer a look once more than anybody needs; no member is told twice of a look by it.
6. **A look on a lead is still answered once,** since whoever reads the lead reads its looks, but for a find in a limited document.

**Possible questions for Bob:** none, and none was raised. Point 2 was looked at again on landing: `9vk4q9` asks for a named member, one of four grounds and, where that is an order or a demand, which one, and all of these are kept. No rule asks that a free reason be kept, and one that nobody can read or expunge is worse than none. The screen says that it isn't kept (`OWED.md`).

*Tests:* 8 cases new in `slice/steps` (90 in workerd now), 1 in `slice/looks`, and more asked of 11 cases that stood. One expectation of `slice/looks` now names two more answers, as V13 has it; none was loosened. `slice/looks`, `slice/inquiry` and `slice/steps` were each run whole, and pass; the four packages that import this contract type-check.

## What others can now rely on

- **Everybody above:** `stepOf` and `readStep` answer a step under the call's own sight, and `step_unknown` alike for one that isn't there and one the call may not see. `stepReader` says who sees a step, for whoever keeps something under one.
- **`slice/understanding`:** `toldOfFinds` says whether the member whose call it is is told of finds on a question, their own choice included. It gives no list of who follows, on purpose: ask it for one member at a time.
- **`slice/projects`:** `planStep` for what an interview answer leads to; `stepOf` and `stepsChangedAfter` for a milestone, by a step's state: only one that ended is done, and one set aside is not (`psdvea`). `stepsChangedAfter` applies no sight and names hidden projects. `workLeft` says whether anything is still open or awaited, of what the call may see. A project's own steps are seen by whoever sees its thinking. A purge of the project takes the steps placed in it; one on questions goes once its last question is purged.
- **`slice/action`:** `registerActionReader` takes its `actionReader`; until then no step can wait for an action, and every step's day is its own to report. `recordProduct` ties what came back to the step it was started for, and may be called again with the same thing. A step is started by its own act, not inside action's commit. `stepsExpungedUnderHold` gives `registerRemovedUnderHold` what went, with no step named where it was a proposal's words.
- **`slice/assistant`:** `handToRun`, `recordRunLook`, `runLeft` and `proposeStep`. `recordRunLook` throws for a member who is away.

## Landing

23 December 2026. `main` was merged in, with a conflict in `OWED.md` alone; no package was changed on both sides, so no test was run again here, and `ci` runs them all. The whole tree type-checks. Its first `ci` run failed in one case of `slice/inquiry`, the one that fills a question to its bounds: its hundred or so acts ran on as one storage operation, past the 30 seconds the platform allows, on a busy machine. The case now lets the store commit between acts, as separate requests do, and no assertion changed; given a third of a processor it takes 89 seconds and passes. No other change to another package was made: the only one asked for is that of `substrate/entities`, above.

## Text for harvest map §6

Recorded as item 411.

> **Steps, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-steps-port.md`, which holds every other point with its tradeoff). (a) *A shared cost that stopped standing never comes back;* the owners are told anew, without what was written before, and an owner who comes later isn't shown it either. *Tradeoff:* a conversation is lost. (b) *Expunging words of a step takes the same words from every act on it, and from the proposal it came from.* *Tradeoff:* more goes than was named. (c) *Why a proposal's words, or an owner's message, were expunged is asked and not kept;* who, when and on what ground are, which is all `9vk4q9` asks. *Tradeoff:* the member may think that it is, so the screen, not yet built, is to say so. (d) *Read by the session:* a member's word that something awaited came is kept for a document alone; any other wait is taken off, so that dropped work never reads as met (`psdvea`). *Tradeoff:* that wait is then only in the history. (e) *Read by the session, from `72kdx3`:* a document a member tied by hand to a step that others see can't be limited to projects until it is untied; one that an act brought can be. *Tradeoff:* limiting that one takes it from the step for those outside. (f) *An earlier look is answered again when a later find may be seen by somebody who couldn't see the first.* *Tradeoff:* the log answers more often than some need; no member is told twice of a look.
