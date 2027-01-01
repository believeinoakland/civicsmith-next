# b28-event: what is left (head 88e9db263, pushed)
The contracts of substrate/money and money-sums stand since c5051914a; no contract line changed after it. 99,595 and 54,595 bytes.
Built: the act, its readers, the screen, cases, the page docs/engineering/slices/port/owed/b28-event.md, pr.md, ids.txt.

## To run, once, after the reader
packages/substrate/money, substrate/money-sums, slice/projects, ui/subjects, edge/words (`pnpm check`). Passed already by `pnpm once`: money tying, money-sums authority, projects tied, subjects money-tying. Types of everything that uses money or money-sums are green.

## Open: joined events in money (arch-answers.md, 1), a commit of its own
`knownBy` of substrate/time is on another branch: join that first. The joint also has substrate/event-forms since my branch began.

**What stands (packages/substrate/money/src):**
- facts.ts `tiesHeld(state, fact)`: the last act for each id as held, the latest first. `concernsOf`: raw ids as held, standing ties first, then `CONCERN` of which no tie speaks; no sight, no translation. `factsNamed(state, targets)`: the other way round, by raw id.
- facts.ts `concernsTold(state, ctx, fact)`: the ONE place where ids are told: `seen`, `events` (the Events read, for the lane), `isDayWithdrawn`. `concernsSeen`, `factView`, the lane, search (find.ts) and figures.ts (whether two figures name other events) all go through it. Translate here: push `event.value.id` in place of `id`, each once; today X and the K it was joined into can both stand in `seen`.
- `tiesOf` already groups two ids of one event; it answers `event` as the id held: answer `event.value.id` there with it, so that it meets `concerns`.
- `concernsWithdrawn` (together.ts) works on raw ids: `event` should be `eventWithdrawn(..)[0].event`, and `before` the ids as told, since money-sums `dueOf` and obligations `factDate` compare `before` with `concerns`.
- tying.ts compares by `eventOf(..).value.id` already. Keep writing the id as held.

**When something was kept by an id**, which `knownBy` asks: for an id of `CONCERN` the fact's `made_at`; for a tie, that row's `made_at` (select it: `tiesHeld` has it). `concernsOf` answers ids alone, so it must give the instant beside each. `removed.ts`, `resting.ts` and `tying.ts` use the ids only. An id that `knownBy` doesn't tell is to be left out of `concernsTold` and `tiesOf` as if it weren't there, and in `tieToEventRun` too (`held`, `first`): else a refusal tells of it. An event never joined is told as today, by `knownBy`'s own word.

**Finding by K what names X:** `factsNamed` is asked in handle.ts `laneRows`, together.ts `standingFactsOn` and `factsWent`, resting.ts `factsConcerning` and `factsResting`. Widen the targets by the ids that `eventOf(time, ctx, id)` answers (its own and the EVT- ones of `aliases`, which that read gives whole to packages), or the id alone where it isn't answered. To see to: `factsConcerning` takes no call (contract), and its callers are slice/projects amounts.ts:91 and readers.ts:127 and substrate/organisations resting.ts:95; `laneRows` is given no ctx yet; `factsResting` already takes every held event one by one and needs none.
What is found so and not told to the call by `knownBy` must not be counted either: filter by `concernsTold` after, in `given` and the lane, and don't set `unseen` for it.

**Old case that changes:** money tying.cases.ts "an event joined into another is that one" asserts ids after a taking back alone, so it holds; add the two cases that arch-answers.md asks, and one of "committed" in money-sums.
pr.md needs a section for it; its contract has 405 bytes left for a line on `concerns`.
