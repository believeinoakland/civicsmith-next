A member who records a reader's acknowledgment of an earlier statement has worked on the draft, and it isn't told. Seen in the code, not run.

Evidence: the comment of `draftsWorkedAfter` promises a draft on which a member worked by "recording what a reader sent". `addReading` in `src/saying.ts` calls `touch` only `if (counts)`, and `noteWork` is called from `touch` and `src/drafting.ts` alone. So where the acknowledgment is of an earlier statement (`counts` is false), no row of `worked` is written, and the week isn't counted (`mdtadz`). That the copy's date doesn't move is right (`tdqc2j`).

Mend, as the papers have it (`docs/engineering/slices/splits/contracts/slice-case-drafts.ts`): `copyJoined` with `nothing` notes the work and moves no date. It comes with the code of the family (`docs/engineering/slices/port/owed/w9-case-drafts-contracts.md`).
