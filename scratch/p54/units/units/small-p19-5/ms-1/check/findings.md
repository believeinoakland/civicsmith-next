V1 (defect) packages/intake/capture/src/facts.ts:153-157 (with slice/operations/src/judging.ts:355-356, 381-389)
A second real change to the same version flags nobody where the source's return in between was found but not written.
Probe check/ops (run on ms-1 and cs-1): two projects' watches of one address. d0 v2 told by watch A (1 event). d1 the
source serves the document again (another copy that says the same); watch B's look waits for its scan. d2 v2 again, A
settles at once. B's look then settles `unchanged`, overtaken, so `unchanged` is written nowhere. d3 B finds v2:
isDocumentTold sees the return and calls recordSourceStatus(modified, v2) as a new change; capture compares it with
source_told and flags nobody. B's look says flagged: true. Events: cs-1 2, ms-1 1.
Breaks j2vacr; the task's "each call still flags as claude/cs-1 has it, whether or not it names a version told before";
Look's promise that a document is told again after its source was found to serve it again.

V2 (gap) packages/intake/capture/src/facts.ts:152-157
A `flag` call (older than how the source stands) replaces or clears `source_told`, against the code's own comment
("which therefore ends nothing"). Probe check/cap: modified v2; removed/flag; modified v2 -> flagged again. modified v3;
modified v2/flag; modified v3 -> flagged again, though v3 stands and was told. One change told by two is flagged twice.
Breaks j2vacr / nsqcq09ne second flaw.

V3 (gap) packages/slice/following/src/settling.ts:46
slice/following on main names no version. Follow first, watch after: `since` moves to the watch's day and what cites the
document is flagged twice (probe check/cap "follow-then-watch"). It is the very case of nsqcq09ne.

From the account:
A1 (defect) facts.ts:156-157: decision 2. A version told as undetermined and then judged changed flags nobody anew, against
Look ("One flagged so and then judged `changed` is flagged as that") and nek537473 ("Not meant ...").
A2 (standard) capture/src/tables.ts:45, entities/src/tables.ts:156: two migrations not tested against the earlier shape (h6t7f0).
A3 (gap) facts.ts:156: one removal confirmed by a follow and a watch flags twice; reported on ndjebgje8, which 791 closes.
