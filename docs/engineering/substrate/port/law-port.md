# Port report: `substrate/law` (level 3)

Ported 21 December 2026 on `claude/sub-l3-law`, mode REDESIGN, from the law kinds of `bio-plane/src/standards` and the law side of `bio-plane/src/law-relations`, to the contract and the canon (`bvq9y4`, `whnv0w`). Law owns no table: everything is written and read through `substrate/norms`' contract.

## What was done

- `src/`: declarations, parsers and ops (`declare.ts`), the handle (`state.ts`), start and `lawKinds` (`start.ts`), `relateLaw` (`relate.ts`), `addressesOf`/`addresses` (`addresses.ts`), `ranks` (`ranks.ts`), `readProvision` (`provision.ts`), `laws` (`laws.ts`).
- `startLaw` registers the three kinds (undetermined unbound, may impose, not restrictable, text not kept in team), the temporal roles law to law and the three referential roles law to any kind, and one detail validator: a force is requires, recommends or allows with no detail. No norm, relation or adoption validator, so the core refuses any such detail `detail_not_taken`.
- Owed items (item 292, task): the start refusal detail is `kernelCode`; `writeRelation`'s `{end, layerCode}` is taken (an op's refusal drops the detail); law kinds are not restrictable, so a law on a hidden project's material is refused by the core (`restriction_refused`, tested).

## Tests

- 44 cases in workerd (6 files: start, relate, addresses, ranks, provision, laws). Every contract item and every refusal code is exercised except: `dry_run_mismatch` and `registration_malformed` at start (law declares no dry run and its registration is fixed and well formed), and `detail_refused`/`detail_not_taken` from `relateLaw` (law always writes a null detail and the core has no relation validator of law's). `assistant_fenced` (ops') is asserted.
- Old tests triaged: 49 (law-relations' four files, 26; standards' `t35`, 23, the one holding law's binding default). 6 kept and rewritten against the contract: `reads.test.mjs` R3 R20 (addressesOf) and R19 (its sight part), `relations.test.mjs` R1 R9 (the closed sets, as the roles law claims), R2 R20 (lawRelate's refusals), R14 (no machine relates), `t35.test.mjs` R43 (a law undetermined, never a benchmark). Dropped (43): the depth cut-off and blank-key `STANDARD_NO_ID` of R3 (see D2), "never throws" (a defect throws, `19f91f`), relation ids and check-table rows, and everything of the core (`boundsOn`, `lawRelationsOf`, withdrawal, proposals, neighbours, grades) or of judgments (court links, treatments, `stillStanding`, citation resolver), which norms' and judgments' ports own.
- Shown passing on the old code: `node --import ./test/platform-sqlite.mjs --test test/m/law-relations/reads.test.mjs test/m/law-relations/relations.test.mjs test/m/standards/t35.test.mjs`: 39 pass, the six kept among them. No assertion was weakened.
- Of the 44 cases, 6 port the kept tests and 38 are new: the contract's other items (ranks, readProvision, laws, lawKinds, start and its refusals, the force validator, details refused, kinds not restrictable, impositions) and addresses' versions and cycles.

## Contract changes (each with its users)

1. `startLaw`'s refusal detail `code` renamed `kernelCode`: a detail field named `code` overwrites the refusal's own code, so `registration_refused` could not be answered (as norms' change 3). Users: the composition root (`app/plane`, not built). No `packages/*/*/contract.ts` or `src` uses it.
2. `Rank`'s undetermined adds `"no_profile_active"`: a norm's `SourceMatch` may say no profile was active, and mapping it to another reason would be a default (`g518jn`). Users: none (`grep` of contracts and src: no package reads `Rank`).

## Notices

Open on `bvq9y4` and taken: ntevqrv3h (`3k3wbp` moved to Questions and findings; nothing here cites it), nxb77jn64 (`qmwstj`'s body; nothing here cites it), nppx2j6c6 (`InstrumentKey` gains a series segment; law uses the type only and compares keys as given). Four more were raised by norms' merged contract and taken with them: nma4ptjcs (`NormUnknown`'s doc: a hidden norm absent everywhere; law reads only through norms' reads, which apply it), nvvrq2mcq (`DetailRefused`: `layerCode`; law's ops drop details), nxd8esdaf (`RegistrationMalformed`'s doc; carried as `kernelCode`), nz9jdk22x (`RelationEndsRefused`'s `end`; dropped by `relateLaw`, an op). No code change needed. For the coordinator to close.

## Decisions (technical, under items 208 and 243)

- D1. A move's two ends are the two addresses: from is the new address (whose passage states the move), to the old, as the old code held them; the walk follows renumbers and recodifies both ways. *Tradeoff:* the contract's "from" norm is the enacting one; a member recording a move from a separate enactment names the new address as "from" and cites its text.
- D2. `addressesOf` follows every move to its end with a set of places reached, no depth cut. *Tradeoff:* the contract has no "truncated" answer, so a cut would be silent; a long chain costs reads.
- D3. Versions sharing an instrument key are one address: moves recorded on any version are followed, read by listing law's norms once per walk (`normsOfKinds`). *Tradeoff:* one listing of every law the viewer sees per call, against missing moves recorded on an earlier version.
- D4. A path asked `null` stands for every portion; an end naming a whole norm stands for any of its portions; a portion of an address reached as a whole is not listed again.
- D5. A rank is read afresh from the profiles active now, by the source and issuer the norm matched at declaring; a conflict on that source's level is `profiles_withheld`. *Tradeoff:* a level that changes in the profiles shows at once, against the rank differing from the norm's stored `source.level`.
- D6. `readProvision` reads the provision at the version the in-force read names when it is a law the viewer sees holding the path, else the norm asked (`s6q2d5`); relations at a whole norm count for its provisions; relations are not filtered by date.
- D7. A referential `relateLaw` given an effective date is refused `arguments_malformed` (it bounds no version); `role_not_laws` is judged after the member check, as the old order had it.
- D8. `ranks` takes 2 to 200 laws.

## Questions

- Q1 (technical, `z7mmxa`): "a term the provision uses has no held definition" cannot be judged, since the record does not hold a provision's terms. Followed meanwhile: `no_definition_linked` whenever no definition is linked. Recommend keeping that reading and stating it in the contract's doc.
- Q2 (technical, `z7mmxa`, `jppjc8`): `exception_unseen` cannot arise today: an exception runs from a law, and a law is never restricted nor its text kept in the team, while an exception in a norm the viewer may not see is, by norms' rule, counted nowhere. Implemented as: an exception whose excepting provision or text the viewer cannot read. Recommend keeping the limit for imported or shared law (`veg4v9`), untested until it can arise.
