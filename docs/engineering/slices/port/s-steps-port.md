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
4. **A shared cost that stopped standing never comes back.** A project hidden for an hour ends it, and the owners are told anew within a day, without the earlier messages. *Against:* a conversation is lost.
5. **An owner who comes later is not shown what the others wrote before.** *Against:* they may ask what was said.
6. **Expunging a step's words takes the same words from every act on that step,** and from the proposal it came from, with its reasons. *Against:* more goes than was named.
7. **Only a tie a member made by hand rests on a document** when it is to be limited; one an act made says where it came from. *Against:* limiting it takes a product from the step for those outside.
8. **An address in a wait or a look is no words,** so nothing here expunges it.
9. **A page's position is the mark of its last thing.** *Against:* where that was deleted between two pages, the next is refused as `position_malformed`, and the list is read again.
10. **The history is not an append-only table,** since a step nobody worked on leaves nothing; the code changes no row of it. *Against:* the store does not hold it so.
11. **No `OwnerRebuild`:** no table is made from another. In a copy put back, who follows, reminders, the project each step was taken in and proposals are gone, as their export class says; costs are told anew; and a step that was in a run stays under way until a member takes it over.
12. **A run over a project does a step on questions only where the step is not limited to other projects.**
13. **A cost is at most 40 characters, its currency three capitals.**

## Questions

None is Bob's, and none was raised. On items 399 and 400: this package takes nothing from a source and has no field for a phone or an address of a person; what members write in words is theirs to expunge.

## Left for others, for `OWED.md`

- **`substrate/entities`:** register its ids with the record as a kind of row. `heldAndVisible` knows none, so the log withholds from everybody a look that names an entity, and here such a look is refused (`subject_refused`). It works with no change here once they are registered.
- **The composition root:** `fence`, `demandKinds`; `restingReader` to capture's `registerRestingReader`, and this package's name among `CaptureStart.resting`; `stepTimeline` to time as `steps`; `registerStepOrder`; `STEP_WORK`, `STEPS_ITEMS`, `STEPS_READINGS`. `startSteps` fills the log's authority `step` itself.
- **`slice/network`:** count weeks of work kept as rows (`stepsChangedAfter`), as `OWED.md` says.
- **`slice/action`:** the slot. Starting a step inside its commit is still not offered, and blocks nothing.
- **Whoever keeps the holds:** `stepsExpungedUnderHold` may name no step.

## Text for harvest map §6

> **Steps, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-steps-port.md`, which holds every point with its tradeoff). (a) *A shared cost that stopped standing never comes back;* the owners are told anew, without what they wrote before. *Tradeoff:* a conversation is lost. (b) *An owner who comes to share later is not shown earlier messages.* (c) *Expunging words of a step takes the same words from every act on it, and from the proposal it came from.* *Tradeoff:* more goes than was named. (d) *A member's word that something awaited came counts for a document alone;* any other wait is taken off. (e) *A document a member tied by hand to a step others see is not limited afterward;* one an act brought is. *Tradeoff:* the step then shows it to fewer.
