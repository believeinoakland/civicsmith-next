# rulings-716-718: what contracts and code owe to Bob's three answers of 25 December

Items [716](../../../../harvest/rulings/716.md), [717](../../../../harvest/rulings/717.md) and [718](../../../../harvest/rulings/718.md), folded in the canon (`cc5x6fber`, `cm2v4td8e`, `cmsw9n2vy`). No contract has changed. "Paper" is `docs/engineering/slices/splits/contracts/`; the lines are those of `main` at 18939dcc7. On `main` no act removes a whole follow, watch, request or sweep: that is on paper alone. Two things in code go beyond the ruling, and both are named below.

## To take out: removing a whole standing act (716, `jarf3z`, `5d3t3q`)

What stays everywhere: the older words, reasons, proposals, pauses, declinings and notes on flags, with their tombstones, the ground and the hold's check; the log of looks as it is.

**On paper, before their code is written (waves 7 and 8):**

- `slice/following` (`slice-following.ts`): `{ whole }` of `FollowWordsItem` (`:549`, `:553`) and its paragraph at `expungeFollowWords` (`:572-581`); the state `expunged` (`:311`, `:320-333`, `:372`, `:852-856`); `what` of `words_expunged` (`:511`, `:523`), which then always means what came before; `followHistory` and `followSeen` of one expunged whole (`:536`, `:869`); `FollowReliers.forget` (`:822-841`), with the rule that the act throws until the slot is filled.
- `slice/follow-readings` (`slice-follow-readings.ts`): `forgetReadings` (`:1127-1149`), its mention at `:217`, and "expunged whole" in the slot (`:477-482`).
- `slice/watches` (`slice-watches.ts`): what is said of a whole follow (`:507`, `:541`), and its filling of `FollowReliers.forget`. `expungeSecondLookNotes` stays.
- `slice/standing-acts` (`slice-standing-acts.ts`): `{ whole }` of `StandingWordsItem` (`:931`, `:938`) and its paragraph (`:964-973`); the state `expunged` (`:442`, `:453`); `what` of `words_expunged` (`:884`, `:901`) and of `ActKindSpec.forget` (`:527`, `:536-543`, `:562-569`), which then takes reasons alone; `:762`, `:768`, `:912`.
- `slice/operations` (`slice-operations.ts`): the digest kept of an address whose watch was expunged whole, in `StoppedByMember` (`:907-908`); `:1123`. A watch stopped by a member is known by the watch itself.
- `slice/sweeps`: its filling of `forget`, for reasons alone. Its contract names nothing else of it.
- `slice/register-imports` (`slice-register-imports.ts`): `{ import }` of `RegisterWordsItem` (`:821`), what `expungeRegisterWords` says of an import (`:829-841`), and the row "expunged" of the table (`:639`). An import is stopped by `stopReading` (`:742`) and `setWatched`. The contract is written anew for item 713 in any case. *A session's reading:* a filter is what was asked of a public register, as an address is; Bob may overturn it, and a filter that names a person then keeps its act.
- The pages that ask for it, no longer to be followed: `port/owed/w7-operations-contracts.md:26`, `:36`, `:59-60`, `:66`, `:82-83`; `w8-following-contracts.md:19`, `:80`, `:99`; `w9-registers-contracts.md:49`; `splits/following.md:47`; `contracts/following-build.md:46` and its point A (`:113-153`). The orders to call `armCapture` after `forgetRequestsUnder` fall with it (`w4-capture-family.md:64`, `w4-capture-contracts.md:49`, `w4-capture-users-watch.md:20`).

**In code on `main`:**

- `slice/registers`: `expungeRegisterWords` removes a whole import (`contract.ts:1553`, `:1559-1568`; `forgetImport`, `src/removing.ts:89-120`; `test/workers/standing.cases.ts:295-335`). It goes with the package's writing anew (wave 9), and isn't worth a change before; the register's older words stay (`{ register }`).
- `intake/gathering`: `forgetRequestsUnder` (`contract.ts:815-838`, `:765`; `src/asking.ts:402`; `test/workers/requests.cases.ts:573`; `CLAUDE.md:29`) serves the removing of a whole act alone, and nobody calls it. It goes when the package is next opened.
- `edge/words`: `expunge_register_words` (`src/words/acts.ts:1096-1099`) says "or asked for" and "the rows stay"; it is worded for a register alone when the act changes. `whole` of `words_expunged` isn't added.
- `ui/intake`, `ui/subjects`: nothing. No screen offers any of it, and none is to be drawn. That an act's documents are shown before it is expunged whole falls too.
- **Notices** that ask for the removing, no flaws any longer: `n115fsra4` (`slice/following`) and `n5ae0wmy8` (`slice/operations`). The porting session closes them, naming item 716. In `port/faults-now.md`: row 7 (`:43`), row 16 (`:52`) and `:275`; row 15 stands, for a register's words.

## A judgment whose rule didn't apply (717, `e2accy`)

No code. The paper of `slice/determinations` has it as recommended, and what waits is one part of it.

- `slice/determinations` (paper): the rule "how a determination stands" (`slice-determinations.ts:49-60`) and `norm_moved` of `Unsettled` (`:688-697`) hold for an act found **noncompliant**. For one found compliant they hold too, and so does "though it was put back" (`:51-54`): `qngg4eeww` is answered "As recommended." (item 763 (a)).
- `slice/determinations` (`packages/slice/determinations/contract.ts`): the code on `main` is a contract alone and says none of it; it is replaced by the paper.
- `port/owed/six-determinations-contracts.md:93`, `:106`: `q6nvarze9` is answered as the paper has it, and so is `qngg4eeww`.
- The title of `e2accy` changed with the answer to `qngg4eeww` (`c0ab0cdy6`). A line that cites it is brought into step when its package is next opened.

## When a plan's phase starts (718, `ztvdcy`)

No code, and nothing to change on paper: `slice/plans` has it as recommended (`slice-plans.ts:51-63`, `start` and `after`).

- *Kept from the paper, beside his words:* a phase starts on the later of the day it was laid out and the day it hangs on; and one after a phase with neither checkpoint nor option starts the day that one did (`:52`, `:60`).
- `packages/slice/plans/contract.ts:764-768`: the contract on `main` doesn't say on which day a phase starts; it is replaced by the paper.
- `port/owed/six-plans-contracts.md:99`, `:113`: answered and folded; no act that starts a scenario or a phase is added, and no cut is needed for one.
