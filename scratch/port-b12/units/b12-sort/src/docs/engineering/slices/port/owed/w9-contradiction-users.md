# `w9-contradiction-users`: `slice/contradiction-acts` is started, and tests start contradiction's family by one starter

`slice/contradiction-acts` has its declaration, its readings, which name no table yet, its start and its handle, which is `slice/contradiction`'s own until the code lands; the rest of its contract is passed on as before. A world starts both by `startContradictionFamily` of `tools/world-contradiction`.

## Met

From [`w9-contradiction-contracts.md`](w9-contradiction-contracts.md), the first job under "In what order":

- `slice/contradiction-acts`: passes on the nine items that move up, `RespectUnknown`, `CandidateClosed`, `CandidateTakenUp`, `SideNotHeld`, `NotStanding`, `RecommendationUnknown`, `PAIRING_KEYS`, `EvidenceAsked` and `CONTRADICTION_REBUILD`.
- `app/plane`: starts it after `slice/contradiction`, has it in its lists of packages and of readings, and takes `CONTRADICTION_REBUILD` from it.
- `tools/world`: `contradictionsOf` and `contradictionActsOf`, both made of the starter. `tools/template`: its README names both.
- `slice/docket`: its tests' world starts the family by the starter, and names it by the starter's lists.

What it left to the landing of the two is done ([`w9-contradiction-acts.md`](w9-contradiction-acts.md)).

## Must act

- `slice/contradiction-acts` * -> none: its declaration, its readings and its start are new, and `app/plane` starts it here; `ContradictionActs` is the type it was, and the nine items more are passed on as they are.
