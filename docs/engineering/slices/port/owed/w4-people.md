# w4-people

`substrate/people` has its own code, moved up out of `substrate/organisations`: identity claims, person facts, a person as of a date, and the link from a source to a person. It has a handle, a declaration, a dimension and tables of its own. `substrate/organisations` gives it `lineSeenBy`, and passes on `PassageAsked`.

## Met

- `substrate/people`, from `w4-organisations-contracts.md` and `w4-people-users.md`: everything under "Owes" that names it. The paper is taken out of `splits/contracts/`.
- `substrate/organisations`, from the same page: `lineSeenBy` with the tables `line_removed` and `line_removed_document`, and the types `RemovedForGood`, `UnderHoldPosition` and `ExpungedDespiteHold`; claims, facts and source links are gone from it, with their cases.
- `app/plane`, `edge/words`, `tools/world`, `slice/export`, `slice/restore`, `ui/subjects`, `ui/find`, from the same page: people's part. `ui/intake` needed no line. `slice/inquiry`'s `persons.ts` and `origins.ts` need no claim: the one looks for lines that give a public role, the other for `part_of` and `acts_for`.
- `substrate/analysis`, `substrate/obligations`: their tests' worlds no longer fill `registerBindingReader`, since no case there reads through it. Obligations takes nothing of `substrate/people`, in its tests either.
- Notices `n6tqctckp`, and `nqqnswfyb` of `w4-interest-checks.md`. Of `n210vpge2` people's half: `peopleExpungedUnderHold`.

## Owed by others

- `ui/subjects`: the person's page shows `removedOfPerson`, beside `linesRemovedOf` once that is there, in place of saying that it can't (`w4-organisations-contracts.md`).
- `slice/action`, once it has code: `registerRemovedUnderHold` is given `peopleExpungedUnderHold`. In a copy put back, each act made before reads `unknown`, since the store's tombstones travel without the hold's answer.
- `substrate/people`, notice `n2jwbxa3a`: `kernel/store` has the class `leaves_locked` since pull request 565. `source_link` and `source_link_replaced` take it, and are offered by an `OwnerLocked`, with the job that builds `intake/source-parts`, where the root registers what an owner offers ([`w5-sources-contracts.md`](w5-sources-contracts.md)). Until then both stay `never`: no complete copy can be made, so either class keeps every row in.
- `substrate/people`, once `kernel/ops` passes on what a refusal names (`nhn74j751`): the names promised by its refusals, which came from `substrate/organisations` without reaching the caller.

## Owes

- `substrate/organisations`: `linesRemovedOf`, `linesExpungedUnderHold` (the other half of `n210vpge2`), offices, `TIE_ITEMS`, the rest of the `Asked` types, and `n3vszsy56`: the family's last unit. `line_removed` holds already whom a line led from. A document it was seen by stands apart, in `line_removed_document`, which a purge of the document clears: a line that `lineSeenBy` calls `purged` is told of to nobody (`arfayn`). `purgedBundle` alone can't tell it in a copy put back. As in `src/under-hold.ts` of `substrate/people`, a tombstone of a confidential line that reads as not told is from before a copy was put back, and is no act under a hold.

## Must act

- `substrate/organisations` * -> none: who used what moved takes it from `substrate/people` already, and the other items promise what they did.
- `substrate/people` * -> none: its users are in this pull request, or use items whose promise is the same.
