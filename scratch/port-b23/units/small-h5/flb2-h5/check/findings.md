# Blind check of flb2-h5 (before the account was read)

V1 (defect) packages/slice/determinations/contract.ts:1474-1476 (`DeterminationsChanged.restsOnUnpublished`)
The contract says of the field "as its `rests` reads" and "whoever answers a member by it judges first whether they may see the determination". That isn't enough. A member may see a determination and not one of its findings: `restsShown` (src/reading.ts:52-63) then leaves the finding out and the answer says only `withheld`, "never what or how many" (src/eyes.ts, `Showing`). `tell` (src/feed.ts:32-33) works the field out over every pin by the whole record's sight, so it is `true` for a hidden held finding too. A package that follows the contract's words tells that member that what is withheld is a finding of a case checked and held, not yet published. The sight to be judged is that of the findings too (what `determinationOf` gives the call in `rests` and `withheld`).
Breaks: contract head "A thing hidden from the caller ... nothing tells of it"; canon yw3b6b, m3nb22; the task ("judges sight first").

V2 (standard) packages/slice/determinations/src/effects.ts:1 with src/determining.ts:153 and :252
effects.ts says "What each act sets off. The writer of an act reads it here, and no act tells by itself", and CLAUDE.md "What each act sets off is one table too: `EFFECTS`". `supersede` and `reevaluate` now also tell `republished`, by a direct call of `takeEditions`, which the table doesn't say. Comment and table are no longer true.
Breaks: 253mer (a comment says how the code is), the package's own CLAUDE.md.

V3 (standard) packages/slice/determinations/src/feed.ts:39-41
"A look and a superseding ask it before they are written, since nothing tells afterwards that the case was out by then" is untrue of a superseding: the consumer's round goes over superseded determinations and `takeEditions` now tells them too (feed.ts:62), as the change's own case shows. The reason holds for a look alone.
Breaks: 253mer.

V4 (standard) packages/slice/determinations/contract.ts (90,457 -> 90,915 bytes)
The package's CLAUDE.md: "Nothing is added to `contract.ts` without as much taken out, or a cut first" (line of 90,000). 458 bytes are added and nothing is taken out. Under the canon's 100,000 (pg6v0z).
Breaks: packages/slice/determinations/CLAUDE.md.

No fault found in: made, looked at twice, superseded, unsettled and settled by itself, republished, consequence, cures, expunged: each row equals what `rests` reads by the whole record's sight in that transaction; rows from before (null); pages; retry; Workers safety.
