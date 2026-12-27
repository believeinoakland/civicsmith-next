V1 defect (stood before this change; `recover`'s choice of rows is untouched by it) packages/slice/registers/src/moving.ts, `const going = here.filter`.
A file that found a row as it stood (its text kept from another file) goes with that row to another period after the other file left, but doesn't come back with it.
X (2024-02-01) and Y (2024-06-01) both have ADA, both of 2024. X corrected to 2023; Y corrected to 2023; Y corrected back to 2024.
Probe (check/probe, first form): after the last step the search finds only `row_e738 Ada Lane 100.00 stands 2023`; no row of 2024, though Y covers 2024 again and has it. Before Y's trip it had `row_f28e ... 2024`. Feed: row_f28e period_corrected twice, nothing for the last step; id row_f28e goes on naming the 2023 row.
Cause: on the way out `!hasOthers(row)` lets it go; on the way back the row in 2023 has X, and the text's file is X, not Y, so it is not `going`, and row_f28e keeps `into_row`.
Breaks: contract.ts RowStanding "Corrected back, each is as it was"; RowId "corrected back, it names again the row it did"; canon kq53rp.

Held up: random sequences (32 seeds: reads, periods, dates, expunging, removals), whenever a place's extract gave another id, standing or laterVersion, the feed had told the id given before. Ids tell the caller nothing hidden.
