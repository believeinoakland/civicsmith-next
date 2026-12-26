# `fl22-k`: what norms, judgments and contracts read from an expunged document goes with it, and the record lets it

The flaw notices `nk29qkpb8` (`substrate/norms`), `n6x6sw42v` (`substrate/judgments`), the second half of `nmk948zbq` (`substrate/contracts`), and `ng4zddcz1` (`kernel/record`), met whole.

## Met

- `substrate/norms`, `substrate/judgments`, `substrate/contracts`, in [`fl22-f.md`](fl22-f.md), "Owed by others".
- `kernel/record` (`ng4zddcz1`), in [`fl22-i.md`](fl22-i.md), "Owed by others": `wholeExpunging` tells the act that expunged the whole of a bundle's history, after a purge too.

## Decided

- `substrate/norms`, `substrate/contracts`: wherever a passage of the document stood, its id alone stays, without extent, mark or date. Every read judges sight by that id, so each answers what it has answered since the document was deleted: a portion is unknown, never one that requires nothing; a bound is not stated or withheld; a part of a detail is withheld. Nobody's answer moves, so nobody is told.
- `kernel/record`: `HistoryExpunging` takes either the ground or `follows`, the document whose expunging this one follows. The ground and the member are then read from the tombstone of that document's whole history; where none stands, or the call is neither a member's own nor the scheduler's, it is `expunging_unauthored`.
- `kernel/record`: the scheduler could write no version of a member's bundle: an authored one is `correction_unauthored`, and a mechanical one may change no file. `Revising` takes `follows` too: a mechanical write that names a document so expunged may change files, and beyond that only its operation's fields. So the version is written by the operation `take_expunged` of its package, in the scheduler's name, and reads as no member's. A revision sets off no cascade, so nothing is flagged. *Tradeoff:* the record holds the write to a document that was expunged, and leaves to the owner that it takes out only what was read from it.
- `kernel/record`: `bundleHistory` still refuses a purged bundle, to a call with no member too, since `slice/question-keeping`, `slice/question-reading` and `slice/understanding` take that refusal for "never held, or purged".
- `substrate/norms`, `substrate/judgments`: a row of an append-only table goes by the hold's answer for the whole store and is added again. That gives it a new write order, by which norms, forces, relations and proceedings are listed, so each such row keeps the place it had in a new column, `place`. *Tradeoff:* any hold in the team keeps these from a removal as confidential (`5qbxm3`).
- `substrate/norms`: the day a relation takes effect and the day a norm is known in force through go with the passage they were read from. Nobody was shown them.
- `substrate/contracts`: of a contract's earlier versions only those that held a passage of the document go, told by the digests of its files; where that can't be told, a version goes. Who held a clause is first written with it, where only the history told that.
- `substrate/judgments`: the number and the description stay. *Tradeoff:* a description in the document's own words stays until a member writes another.
- `substrate/norms`, `substrate/judgments`, `substrate/contracts`: none is given a scheduler at its start, so each registers its consumer by an item of its own, and each gives the feed that `whenExpunged` asks for of what goes by another hold than the document's.
- `substrate/norms`: the contract comes to 96,434 bytes, where 95,300 was aimed at: the two items were not foreseen, and to cut other items' words would raise notices for them.

## Read of others

A portion that lost its text is `portion_unknown` to every caller, as it has been since its document was deleted, so none of these answers otherwise than before.

- `slice/determinations`: `normThen` passes the refusal on when a determination is made or superseded, and one made before reads undetermined (`untold`); `normText` leaves out the passages, so a new row can't be cited from them.
- `slice/case-evidence`: it reads no portion; `normDocuments` leaves the document out.
- `slice/case-checks` (`claude/w13-case-checks`): `portionWords` answers `undefined`, "can't be read", and no words are quoted.

## Owed by others

- `app/plane` (unit M): call `normsFollowExpunged`, `judgmentsFollowExpunged` (with a hold on the record that owns no bundle type) and `contractsFollowExpunged` once at startup, before the scheduler starts, each with its package's hold on the scheduler. Until then the three keep what they read, shown to nobody.
- `app/plane`: `normsExpungedUnderHold`, `judgmentsExpungedUnderHold` and `contractsExpungedUnderHold` to `registerRemovedUnderHold`, once `slice/litigation-holds` has its code on `main`.

## For the canon

- `ja743p`: "A mechanical write names a registered operation and changes only that operation's declared fields" gains "; one that takes out of a bundle what it read from a document since expunged may change the bundle's files too".

## Must act

- `kernel/record` `wholeExpunging` -> `kernel/passages`: read the act from it in `whenExpunged` (`actOf` in `src/expunged.ts`), where `bundleHistory` tells nothing once the document was purged.
- `kernel/record-forms` `HistoryExpunging`, `ExpungingUnauthored`, `Revising` -> none: every caller there is gives a ground and no `follows`, and is answered as before.
- `kernel/record` * -> none: it passes the three on.
- `substrate/norms` `normsFollowExpunged`, `NormsUnderHold`, `normsExpungedUnderHold` -> `app/plane`: call the first at startup and give the last to the package that keeps the holds, as above.
- `substrate/judgments` `judgmentsFollowExpunged`, `JudgmentsUnderHold`, `judgmentsExpungedUnderHold` -> `app/plane`: the same.
- `substrate/contracts` `contractsFollowExpunged`, `ContractsUnderHold`, `contractsExpungedUnderHold` -> `app/plane`: the same.
- `substrate/norms` `NORM_BUNDLE` -> none: a norm gets a version only when an expunged document's words are taken out of it.
- `substrate/judgments` `RegistrationRefused`, `JUDGMENTS_PACKAGE` -> none: the words name the scheduler's refusal and the further tables.
