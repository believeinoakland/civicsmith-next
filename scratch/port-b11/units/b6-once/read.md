# Blind reading of #1042 (before pr.md, for-port-26.md, owed/b6-once.md)

Sound, checked:
- Sight: an answer sits in a WeakMap by context; each admission makes its own Call. The one derived context (the assistant's judged copy) has the same sight and class. Away members: a context each. Scheduler: none. No path hands an answer from one context to another.
- Count: every statement of the store goes through the counted engine (the state holds no other). Tried in workerd: insert/returning, fts5 insert/update/delete/rebuild/delete-all/optimize, drop/rename/add column, without rowid, cascade, drop table: all counted; reads with sort, group, window, recursive, materialized: none. The one gap is two statements in one text (only the last's rows are counted): the store never runs such a text (judgeText refuses it; its own are single).
- Undoing: transactionSync catch counts, nested too. DO reset takes the memory with it. One openStore per object in app/plane; no other raw SQL on that storage.
- Work is synchronous, promise throws; no interleaving inside; every ask compares the count. Error halfway keeps nothing, and a caught write inside is found by the outer ask.
- End: finally at the door, on throw also; late work after it keeps nothing. Contexts not from the door: with the context (WeakMap).

Findings:
1. (middle) Contract of onceInCall names two answers only, "what is so" and "what this call may see". Work may read in another context's sight (away member, whole): the key must say in whose. Contract to be tightened; can't be seen by construction, since work is a closure.
2. (small/middle) The bound is per call, not per object: whoever holds many contexts at once (intake/source-parts making.ts holds one for every active member) could keep 8 MiB for each, against 128 MB. What is stale is also held until asked again.
3. (small) Accessors and symbol keys pass `weigh`: a getter would answer anew each time, a symbol's value stays unfrozen, though the contract says anything else throws.
4. (cosmetic) writesSoFar's comment has a line over the width.
Tests: each has its own reason.
