# What flb2-y1 builds in substrate/time

Checked against the code. Differences from the design page:
1. The instant can't be read from the record's feed: `cascadesSetOff` refuses a call that doesn't see every project, and
   time's cascades run under a member's. Time keeps its own clock before and after `cascade`; the root gives both one clock.
2. The limits `movedSince` tells readers apart by are sets of projects as they are now. What is kept is documents, so that a
   release or a later limit counts, and an open document counts too. Only worked out where a cascade is set off.
3. A purge is told by the record only until a copy is put back. So the documents kept stand in a table under the document
   (its bundle column): a purge takes the row, and a reader who had to see it is nobody from then on.

Tables: `moved_for` (one row a source of a cascade and kind of reader: source, since, until, how many documents must be seen),
`moved_for_document` (reader, document, whether seen or not). Both exported; not among `under` of the expunging, as they hold
no word of it. No row for a kind that must see a purged document.
Asking: a document is seen if live and visible, or gone (deleted, expunged) and last limited to projects that let the call in.
`Moved` carries the readers; `setOff` keeps them. Participant: the documents of its attestation. New src/moves-seen.ts.
Contract: `ChangesSeen`, `eventMovesSeen`; `TimeStart` says which clock.
Test: one case in sight.cases.ts, Ann and Bo.
