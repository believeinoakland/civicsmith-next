# `substrate/norm-forms`

What a norm says. The contract is `contract.ts`; it is this package's only export, and it holds types alone: no function, no table, no handle on the store, so no `src/` and no tests, since the compiler tells a form that is missing. Why it is parted from `substrate/norms` is in `docs/engineering/slices/splits/norm-forms.md`.

## The contract

A norm as every read tells it (`Norm`, `NormId`, `NormKind`), with what its parts say: its held state (`HeldState`, `Held`), `Issuer`, `SourceMatch`, `Instrument`, its copy (`CopyKind`, `Copy`), its period and basis (`PeriodBound`, `Period`, `VersionBasis`), its passages as read now (`PassageStanding`, `PlaceUndetermined`) and `NotPublic`. The target that a detail may carry (`Target`, `Comparator`). What is held beside a norm (`FactId`): a portion (`HeldPortion`), a force (`Force`, `ProvisionForce`), a relation, an override, a known-through record (`KnownThrough`), each with its `Withdrawal`. Whether it was in force (`InForceAnswer`, `InForceReason`). And `ProposalId`, which several of them name. `substrate/norms` passes them all on, and other packages take them from there.

Rules a change must keep:

1. What a norm, its portion, force, relation, override or in-force answer says of itself stands here. What an act takes and answers, what one read alone tells, what a layer registers, every refusal, and every function and value, `NORM_ID`, `FACT_ID` and `PASSAGES_MAX` among them, stand in `substrate/norms`.
2. Whether a norm is held, may be seen or was in force is judged in `substrate/norms` alone. Nothing here does anything.
3. A new item is passed on by `substrate/norms`' contract. A new code has its words in `packages/edge/words`, in the file of `substrate/norms`.
4. Some comments tell how a norm is held, told or seen, as those of `Norm`. It is told here and nowhere else, and changes in the pull request that changes the behavior.
5. `InForceAnswer` is kept and compared by packages above (`slice/determinations` among them), so what only tells of it, and isn't part of the judgment, goes into no field of it.

## Dependencies

`found/calc`, `found/civil-time`, `found/jurisdictions`, `found/passages`, `kernel/dimension`, `kernel/grammar`, `kernel/passages`, `kernel/store`, `kernel/work`, `substrate/entities` and `substrate/event-forms`, for types alone. No third-party dependency at run time.
