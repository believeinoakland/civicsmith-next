# n6bmcr5dn
- New item `officeActsMark(organisations, office: EntityId) => string`, beside `officeReadAs`; a digest, no ctx, no sight.
- One following of corrections: `lastOf` becomes the end of `followed(state, office)`, which gives each office passed with its latest act; the mark digests [office, seq of its latest act or 0] for each. So the mark and `officeReadAs` can't follow differently.
- Never one it was before: `office_act` is only added to, `seq` grows. At the first place where two marks' lists differ the later has the greater seq (a list goes on past an office only by its latest act, which the seq names).
- An act kept only: confirming one confirmed, or correcting to the same, keeps nothing and moves nothing. An act on an office off the chain moves nothing.
- Purge of the whole store: ids are never made again, so none recurs. Copy put back: `seq` is a declared column, kept (`restoreRows`), the class is `exported`: same mark. No table, no migration.
- Against the contract: the head's rule "an office" stands as is; `linesAboveMark` is the pattern (opaque, not told).
- The like (rule 10): sectors move `linesMark`; lines `linesMark`/`linesAboveMark`; ties disclosed `tiesMark`; `officesAsHeld` answers the latest act with its time; an attestation carries its time; `seededOffice` never changes once filled. None other lacks a way to tell.
