# `w7-sweeps`: `slice/sweeps` holds its own code, and `slice/operations` keeps watches and named requests

`slice/sweeps` keeps a sweep's runs, what each read, fetched and filed, the proposals and the slate, in tables of its own, and registers the kind `sweep` with `slice/standing-acts`. It asks an address, and takes up a proposal of a watch or a request, through `slice/operations`. Contracts, in bytes: `slice/sweeps` 38,073; `slice/operations` 73,545.

## Met

- `slice/sweeps`, `slice/operations`: the third step of "In what order" of [`w7-operations-contracts.md`](w7-operations-contracts.md), with `app/plane`, `edge/words` and `tools/world-standing-acts`, whose starter answers `sweeping` too.
- `slice/operations`, the flaw notice `nhdkf31v4`, both parts: `acceptStanding` refuses another project than the proposal's (`other_project`), and a watch that stood already keeps in its history how a proposal of it was taken up. The first part was left to the next landing, but `standAsked` promises it, and `standAsked` lands here.
- `slice/operations`: `provenance` and `work` are gone from its start, since what used them went with sweeps ([`w7-standing-acts.md`](w7-standing-acts.md), "Owes").
- `slice/sweeps`, a flaw met as its code moved, with its test: a page or a link that is gone counts as gone since the first run that said so, though a run between could not reach it; before, any other answer between began the day anew (`9jg1bq`).
- `slice/sweeps`, another: in a copy put back, a run asks again for a page or a link whose capture was under way, as `sweepsRebuild` promises; before, it let each go for that run.
- `slice/sweeps`, flaws that stood in the code as it was moved, each with its test in `test/workers/enduring.cases.ts` or, the last, `proposing.cases.ts`:
  - a run cut short while the answer to something it had asked for wasn't noted yet takes that up as it ends. Before, a document it had filed stood in none of its runs, and never counted towards the ceiling (`4r17eb`, `p5p0rd`);
  - a listing page that a run cut short never came to is told so (`found` is `null`), and is not said to be out of reach;
  - a file refused by the formats that a sweep named before it was changed is asked for again, though the refusal came after the change;
  - the id of a proposal that a call may not see is no position in the list of proposals, as one that names nothing is none (`yw3b6b`).
- `slice/sweeps`: item 716. Nothing in it removes a whole sweep, and `forget` of its kind has nothing to take out.

## Owes

- `slice/sweeps`, by the job after the landing of `slice/operations`: `readSweep`, and the project of `dueSlate`. Both alone stay in [`slice-sweeps.ts`](../../splits/contracts/slice-sweeps.ts).
- `slice/operations`, its landing: `readWatch` and `readNamedRequest`; that a source went back, where an archive alone shows it (`njh20b4hs`). Its paper stays whole until then, with the two items changed below.
- `slice/sweeps`: what item 715 rules for a sweep (a link whose data is held in a more final state) isn't built, as [`rulings-figures.md`](rulings-figures.md) has it.

## Changed against the papers

- `judgeStanding` answers an outcome, not a code alone, so that a refusal passes on which field is wrong, or which address is closed.
- `captureCame` takes how the copy came, as `requestsEnded` told it, and is never `refused`: else an archive's copy of what is held already would be read as the publisher's.

## Must act

- `slice/sweeps` `acceptStanding` -> none: it refuses another project than the proposal's, `other_project`, and never `project_unknown`. `edge/words` has its words; `ui/intake`, the only other user of this contract, takes up no proposal.
- `slice/sweeps` `ListingRead` -> none: its `found` is `null` where a run ended before it came to the page. `ui/intake`, the one user of `sweepRuns`, shows nothing of a page's `found`.
- `slice/sweeps` `Sweeps`, `takeOutOfForce` -> none: the handle is this package's own. Nobody holds it yet but the composition root and the tests' starter.
- `slice/sweeps` * -> none: each item is declared here in the words it had, and everybody took it from this name already.
- `slice/operations` `OperationsStart`, `startOperations`, `OPERATIONS_ITEMS`, `OPERATIONS_PACKAGE`, `OperationsConsumer` -> none: the composition root, `edge/words` and the tests' starter are in step.
- `slice/operations` * -> none: the items removed are `slice/sweeps`', whence everybody takes them; the comments of the others name where a sweep's stand now.
