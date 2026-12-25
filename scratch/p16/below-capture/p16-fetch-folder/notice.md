`keepIndexRows` promises that what is read of an address later is kept with the document too, and leaves in an export with it. In a team's copy put back, that fails for every document held before: the table that knows which addresses a document is held from (`held_address`, `src/tables.ts`) is never exported, while the rows kept with the document (`held_index_row`) are.

What goes wrong, in a copy put back: rows read later of such an address aren't kept with its document, so the next export lacks them (d06ah1); and `archiveFolder` refuses the scheduler's order under no act for it (`fetch_not_callers`), so the folder of a document that a member captured in their own call, unread when the copy was taken, is never read (0jk819).

How sure: seen by reading the table's declaration and the contracts; not run. Nothing found fills the table again: `oweAttestations` of `intake/attestations` alone calls `keepIndexRows`, as a capture is recorded.

Recommended: `held_address` leaves as `held_index_row` does, in the class the two kinds of a team's copy give that table. The document's receipt tells the address already (`kernel/provenance`). `test/declared.test.ts` and `CLAUDE.md` of the package, which list what leaves, change with it.

Found by the unit p16-fetch-folder, which left it because it widens what an export carries.
