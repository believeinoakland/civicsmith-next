Weight 3. Read in the code of item 1395 (src/events.ts, `keepLimits`, `limitsKept`), not run. Nobody reaches it today: no code outside the tests calls `purge`. To be mended before any does.

Once a paper is purged, the record tells no more whom it was limited to. Since 1395 each attestation keeps that, as it stood when its event last had a paper added or was joined. A paper limited after that, and then purged, is told of again to those whom the limit had shut out; one opened after that, and then purged, is lost to those who saw it (weight 2).

Should: what is kept follows the paper's limits until it is purged (8vc2p7, p80hn5). To do: keep them anew when a document's limits change, by the feed of the record, or as it is purged, by the step that purges.

Beside it, weight 2, older, and not followed to the end: `limitsOnce` of substrate/obligations, asked with `null`, finds no limits of a purged paper.
