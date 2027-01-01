Two more ways in which a member is never told that a duty came overdue, beside `nsqbx2hye` (a matched event they can't see). Read in the code on 30 December 2026; nothing was run.

1. The day that sets a duty off. The consumer derives with the sight of the whole record, so a recorded change rests on the attestation that governs the event's day there. A member who sees the event by another attestation, and not by that one, is answered none of the changes (`triggerSeen` of `src/rests.ts`), though their page derives the duty by the day that they see, and may say "Overdue".
2. Measured evidence. Where a calculation that a member can't see meets the duty, the change to "met" is kept from them (`restsSeen`), and nothing else is recorded for them, while their page says "Overdue".

What it breaks: `6t0dsw`, `m3nb22`.

What to do: derive by reading (`Rests.told`), as the source and the amounts are and as the mend of `nsqbx2hye` does for a match. For 1 the whole occurrence is derived by reading. For 2 the evidence slot (`OccurrenceEvidence`) must first say whom a calculation is limited to, which `substrate/analysis` would answer.
