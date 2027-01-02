# fl22-k design

Sight decides what stays. Every read in norms and contracts judges a passage by its document's id, so a passage of an expunged document D is
replaced where it stands by `{ document: D }`: no extent, no mark, no quoted words. Each read then answers exactly what it has answered since D
was deleted (portion_unknown, bound not stated, part withheld, file withheld, left out of a search). Nothing is ever seen again, nobody's answer
moves, so nothing is told (4). A date read at such a passage goes with it.

record (d): HistoryExpunging = { bundle, versions, hold } & ({ ground } | { follows: document }). With `follows` the record takes ground and member
from the tombstone of the document's whole history; none there, or a call neither a member's nor the scheduler's: expunging_unauthored.
 WRONG in the task: the record takes no version from the scheduler for a member's bundle (correction_unauthored for an authored write;
 fields_undeclared for a mechanical one that changes a file). So Revising gets `follows?`: a mechanical write that names an expunged document may
 change files too, and nothing else its operation doesn't declare. Version: mechanical, by the scheduler, operation `take_expunged`. It is a
 `revised` change; a revision sets off no cascade, so nothing is flagged.
 ng4zddcz1 (new, open on kernel/record): the same tombstone read as an item of its own; bundleHistory stays as it is, since many packages take its
 refusal of a purged bundle as "never held".

norms: whenExpunged, phase 32 (under time's 35). elsewhere: (whole store) rows expunged and added again under their keys; (each norm's bundle)
 norm.json written without D, older versions expunged. Order of lists is write_order, which adding again moves: column `place` in norm, force,
 relation. No scheduler in NormsStart: a further item, as for contracts.
judgments: the caption moves to a table of its own whose bundle column is the document: goes under the document's hold, by a purge too.
contracts: subcontract.cites in place; bundle as norms. A clause without `by` gets its author before history goes. Phase 32.
Like flaw: expungings over another hold than D's must be told to the keeper of the holds (despiteHold): norms and contracts give a feed.
