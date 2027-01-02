# `sm-b32-norms`: what a norm says stands in `substrate/norm-forms`, and what the norms and their rules tell

Item 1418, by [`norm-forms.md`](../../splits/norm-forms.md).

## Must act

- `substrate/norms` `NormId`, `FactId`, `NormKind`, `ProposalId`, `HeldState`, `Held`, `Issuer`, `SourceMatch`, `Instrument`, `CopyKind`, `Copy`, `PeriodBound`, `Period`, `VersionBasis`, `PassageStanding`, `PlaceUndetermined`, `NotPublic`, `Comparator`, `Target`, `Withdrawal`, `KnownThrough`, `Force`, `ProvisionForce`, `HeldPortion`, `Relation`, `Override`, `InForceReason`, `InForceAnswer` -> none: passed on from `substrate/norm-forms` under their names, word for word.
- `substrate/norm-forms` * -> none: the types came from `substrate/norms`, and whoever uses them takes them from there.
- `substrate/norms` `Norm` -> `substrate/analysis`: `targetInText` is new and may be missing. Where a figure is held against a norm's target and it is `false`, that limit was typed and not found in the passage cited for it, and counts among what the result says wasn't found (`nkxdyawpv`).
- `substrate/norms` `DetailPart`, `registerLimitReader`, `LimitReader` -> none: new. `substrate/policies` and `substrate/standards` name their target, and `app/plane` fills the slot, all here.
- `substrate/norms` `normEvents` -> `substrate/analysis`, `substrate/obligations`: new. Of the ids it gives, those that `eventKnownAs` answers as the event the call reads are asked of `knownBy`, in place of every id told as that one (`nqc1my2ee`).
- `substrate/organisations` `readLine` -> none: its comment alone. A bound of a line set by an event that was lost to the call has an empty `event` and no `at`, as the form allowed already; whoever reads lines was looked through, and none takes it for an id.
- `substrate/organisations` `expunge` -> none: its comment alone, brought up to what the code does (`nd472nkfm`).
- `substrate/people` `expungeOfPerson` -> none: its comment alone (`nqpvcpgcg`).
- `substrate/obligation-forms` `Occurrence` -> none: its comment alone (`n47q82fds`, `nbgpdm772`).
- `substrate/datasets` `countedLost`, `SeenThrough`, `countedThrough` -> none: the first is new, and `SeenThrough` says when (`at`) a table, a set or a draw was made; `substrate/analysis` alone goes by either, in this change, and `app/plane` reads the ways as before.
- `substrate/datasets` * -> none: comments.
- `substrate/obligation-forms` `MeasuredEvidence` -> none: `withheld` is given by `substrate/analysis` and read by `substrate/obligations`, both in this change, and no occurrence has it; nor does one name an event in `withdrawn` that another was joined into for the reader.
- `substrate/obligation-forms` `UndeterminedReason` -> none: `kept_untold` is new. A time that a prohibition gives never reads pending, met, met late or overdue now, but undetermined with this reason, or discharged. Where a phase of a plan were made to wait on one, "met", "met late" and "overdue" would never come, so `ui/matter` offers a phase duties alone to wait for (`nbgpdm772`).
- `substrate/obligations` `everyDutyMet`, `liveDeadlines`, `overdueNoticed` -> none: their comments alone. A prohibition is never met, is no live deadline and is never noticed as overdue.
- `slice/understanding` `NoticedCode` -> none: its comment alone. Nothing is told of a prohibition as overdue.
- `substrate/norms` `inForceAt` -> none: it answers `InForceTold`, whose `undone` is new and may be missing. `slice/bias` and `ui/subjects` ask it, and go on as they did.
- `substrate/norms` `InForceTold`, `InForceUndone`, `undoneOn` -> `substrate/obligations`, `ui/subjects`: new. A duty's `sourceInForce` and its page hand on an in-force answer that doesn't say which later vote counts no more; they ask `undoneOn` beside it (`nz1gv0k33`).
- `substrate/norms` `inForce` -> none: its comment alone.
- `substrate/law` `ProvisionReading` -> none: `undone` and `relatedUndone` are new and may be missing.
- `substrate/norm-binding` `bindsAt`, `BindsAtTold` -> none: `undone` is new and may be missing.
- `substrate/norm-forms` `PeriodBound`, `Relation`, `Override` -> none: a bound that isn't stated may say `withdrawn`, a temporal relation may have no `effective`, and an override may be until `withdrawn`, each of an event that was lost to the call (`eventLost` of `substrate/time`). `substrate/norms` answers them, and `substrate/obligations` and `ui/subjects` read them, all here. Everybody else reads such a bound as not stated, and by `inForce` that it can't be told.
- `substrate/norms` `OverrideHeld` -> none: its comment alone; of an override until `withdrawn`, `ends` names the overriding norm, `undetermined`.
- `substrate/norm-binding` `Adoption`, `Reliance` -> none: an adoption's act or start may be `withdrawn`, and a reliance's `decision` `null`, the same way. `substrate/analysis` and `ui/subjects`, which alone read those, are brought up here.
