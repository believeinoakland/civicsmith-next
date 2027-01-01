# How what a norm says is parted from `substrate/norms`

*Built on 1 January 2027 (item 1418). Sizes are those of the contracts as they were parted, without what the same landing added since.*

- **Two packages:** `substrate/norms` **79,762 bytes** (from 99,991, of 100,000), every act, read, refusal, slot and table, and what a layer registers; and beneath it `substrate/norm-forms` **22,652**, what a norm says. Types alone go, 29 of them, word for word with their comments and cites. No code moves, no table, no handle.
- **Nobody who uses norms changes a line,** some 50 packages, for it passes the forms on, as `substrate/time` and `substrate/datasets` do theirs. The lists in the tests of `edge/words` and `app/plane` name the new package.
- **Why now:** nine bytes were left, and four notices wait to add to the contract.
- **Worst cost:** a third contract to look in beside `norms` and `norm-binding`, and an entry in the canon.

**What goes:** `NormId`, `FactId`, `NormKind`, `ProposalId`; `HeldState`, `Held`, `Issuer`, `SourceMatch`, `Instrument`, `CopyKind`, `Copy`, `PeriodBound`, `Period`, `VersionBasis`, `PassageStanding`, `PlaceUndetermined`, `NotPublic`, `Norm`; `Comparator`, `Target`; `Withdrawal`, `KnownThrough`, `Force`, `ProvisionForce`, `HeldPortion`, `Relation`, `Override`; `InForceReason`, `InForceAnswer`. `Norm` and `InForceAnswer` need 20 of them; the other nine are the same sort of thing, and leaving them would make the rule for a new item unclear.

**What stays:** `NORM_ID`, `FACT_ID`, `PASSAGES_MAX`, `BODY_KINDS`, every refusal, what an act takes (`DeclarationGiven`, `RelationWrite`, `InForceAsk`), what one read alone tells, and what a layer registers (`NamedDetail` and its like). Where a new item goes: what a norm, its portion, force, relation, override or in-force answer says of itself goes to the forms; anything else to `norms`.

**Cuts not taken:** the in-force read with its code would leave `norms` at some 87,000 and change some 14 users' imports, and shares its state with the search, the relations and what is told as removed. What a layer registers would leave some 88,000 and change the four layers and every test's world.
