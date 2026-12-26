# `fl22-j`: once a document is expunged, what five dimensions read out of it goes

The flaw notices `nnkv475yw` (`substrate/entities`), `nh6ngtmtb` (`substrate/people`), `nr991nqsq` (`substrate/organisations`), `nyf25jxyw` (`substrate/ties`) and `nbpt7z43f` (`substrate/money`), met whole but for what "Owed by others" names. Each package has a consumer that `whenExpunged` of `kernel/passages` makes. `n3bnaecag` (`substrate/organisations`, `officeActsMark`) is not in it: it is mended on `claude/sm-22-b`.

## Met

- `substrate/people`, `substrate/organisations`, `substrate/ties`, `substrate/money`, `substrate/entities`, in [`fl22-f.md`](fl22-f.md), "Owed by others": what each keeps of an expunged document.

## Decided

- The phases, each lower than that of every package beneath: `substrate/entities` 37, `substrate/time` 35 as before, `substrate/ties` 34, `substrate/money` 33, `substrate/organisations` 32, `substrate/people` 31. A dimension above these takes a lower one; `substrate/calendar` has 30.
- `substrate/entities`: an identifier read from the document goes, value and all. No read answers it from when the document is marked, though a hold keeps it. *Tradeoff:* an identifier given again on another basis isn't kept twice, so it goes with the first basis, and a member gives it anew.
- `substrate/entities`, `substrate/people`, `substrate/money`: none is given a scheduler at its start, so each has one more item that registers its consumer (`registerEntitiesExpunged`, `registerPeopleExpunged`, `registerMoneyExpunged`), and the many tests that start them stay as they are.
- `substrate/ties`: a connection between two entities that cites the document stays for what points at it, and is seen by nobody; one derived with the document goes. The strongest connection of a derivation as made goes by the whole store's hold, so ties has a feed of what went on under one (`tiesExpungedUnderHold`), which `kernel/passages` asks of every package that removes so. *Tradeoff:* any hold in the team keeps that one id from a removal as confidential; it is told to nobody meanwhile.
- `substrate/money`: no fact goes whole, since the packages above that name it can't be asked. *Tradeoff:* a row with an id, its codes, who recorded it and when stays for each fact.
- `substrate/money`: the feed of facts tells of none that went, as its contract says; `moneyMoved` moves, so that the patterns over facts are looked for again.
- `substrate/money`: a proposal to take a fact of the document into a trail counts as citing the document.
- `substrate/organisations`, `substrate/people`: a line, a person fact or a contact of the document goes as one that a member expunges, and is told of alike. The hold asked is the document's, and what went on under it is told with the document alone.
- `substrate/organisations`: `lineSeenBy` says of a line that went with its document that nobody sees it, so an identity claim that only this line hid stays hidden.
- `substrate/people`: an identity claim that cites the document loses its dates too, which are the documents' own.
- `substrate/entities`, `substrate/people`, `substrate/organisations`: a purge of a document takes the identifiers, person facts and lines read from it as well.

## Owed by others

- `app/plane`: register the three consumers at startup, before the scheduler starts, each with its package's own hold on the scheduler (`registerEntitiesExpunged` takes entities' hold on the record too). Until then these three packages remove nothing. And `tiesExpungedUnderHold` to `registerRemovedUnderHold`, once `slice/litigation-holds` has its code on `main`.
- `substrate/datasets`: call `expungeTableFacts` for each binding of a table whose document is expunged, with `null` as it marks the document and with what `whenExpunged` gives as it removes it. Until then the facts written from the table stay, seen by nobody.
- `substrate/organisations` (NOTICE): a proposal that two people may be one keeps values read from documents that it doesn't name.

## Must act

- `substrate/entities` `registerEntitiesExpunged` -> `app/plane`: call it once at startup with entities' holds on the scheduler and the record.
- `substrate/people` `registerPeopleExpunged` -> `app/plane`: call it once at startup with people's hold on the scheduler.
- `substrate/money` `registerMoneyExpunged` -> `app/plane`: call it once at startup with money's hold on the scheduler.
- `substrate/money` `expungeTableFacts` -> `substrate/datasets`: call it for each binding of an expunged document's table, as the document is marked and as it is removed.
- `substrate/entities` `resolutionsChangedAfter` -> none: it tells of more entities, and each reader derives again as for any other.
- `substrate/money` `moneyMoved` -> none: it moves once more, and another run is due as for any other move.
- `substrate/organisations` `LineSeenBy`, `startOrganisations` -> none: `substrate/people`, which alone reads the first, needs no change; the second registers one consumer more and is given what it was given.
- `substrate/ties` `DerivationMade`, `startTies`, `TiesUnderHoldPosition`, `TiesExpungedDespiteHold`, `tiesExpungedUnderHold` -> none: a derivation may name no strongest connection, as before; `startTies` is given what it was given; the rest are new, and wait for `slice/litigation-holds`.
