# fl22-f: account (commit 987631849 on claude/sm-22-f, not pushed; base origin/main at #867)

Done: `ntw3924qd` is mended. Once a document is expunged, time removes what it read out of it and tells once of each event whose date that moved. Only `substrate/time` changed.
`pnpm check packages/substrate/time` passed (22 tasks, 0 failed) and biome is clean; nothing was changed after. The page is /home/user/sm-22-f/docs/engineering/slices/port/owed/fl22-f.md, the design /tmp/claude-0/s/176718746820/scratchpad/p19/small-p22-f/fl22-f/design.md.

## How it works
- src/expunged.ts, new consumer `when-expunged` (phase 39, before `when-rebuild`): reads `cascadesSetOff` of the corpus, cause `gated_deletion`, from its own place (`deletions_read`), from the start on the first run. A document time holds anything of is marked (`gone_document`), and `settlePurged` tells what moved, in that same transaction.
- Then, each document in its own `askHold`: expunges DATED_FACT, EARNED, STALE, DRAWN_FOR and PASSAGE_ON with tombstones, on the ground and by the member in `bundleHistory(...).expunged`. Confidential under a hold, a hold that can't be told, or no ground told yet: again a day later.
- src/moved.ts `settleFirst`: an act asks the record of that event's own documents only, marks one that is gone, and tells first. `takenByPurge` and `datedInOrder` count a marked document as purged.
- An attestation keeps only the document's id of its passage: without it, it would be seen again through its fact in another document.

## Contract
- `startTime`: comment only (the second consumer, what it removes, the hold). 90,209 bytes. Must act: none; the dry run of the merge raises no contract notice.
- Two new tables, each with its first migration: `gone_document` (exported), `deletions_read` (never exported). No old table changes shape.

## Notices
- Taken: `ntw3924qd`, to be closed by whoever lands it (`notices-done`).
- Raised, one for each dimension that keeps what it read. Kept, shown to nobody: people nh6ngtmtb, organisations nr991nqsq, ties nyf25jxyw, norm-binding nm0cjpkhb, money nbpt7z43f, money-sums n8zddmx2v, obligations npgyc4c6c, datasets n3j4w5ps3 (whole tables, the most content), analysis n0yvv2abf.
- Part still shown: entities nnkv475yw (an identifier's value), norms nk29qkpb8 (citation, issuer, period, detail), judgments n6x6sw42v (number, description), calendar na311530b (an overdue stage raised before, to whoever could see the document), contracts (the contract's other parts).
- The contracts one was joined by the canon to an open notice on the same item, nmk948zbq, which now asks two things. money-sums, calendar and contracts were not in the task's list. policies and standards keep no table; what they read stands in norms.
- These come from reading tables and sight, not from trials.
- `canon notices --below substrate/time` names, besides ntw3924qd: kernel/store n2qfkhbnv, ntzaj0qr3; kernel/record-forms ne47fm3ct, nfgc61zfm (all older, not read by me); and nnkv475yw, raised here. This unit does not mend them: whoever lands judges them by item 533.

## Decisions (technical), with tradeoffs
1. The record's feed, no slot: app/plane and tools/world stay as they are. A wake has no context to read the feed by, so the consumer is due at every firing: one bounded read each. That a firing follows an expunging at once rests on the promise of `documentsGone`; no test here arms the alarm by a real expunging.
2. A consumer apart from `when-rebuild`, since tests hold that one to run only when something is stale.
3. Telling before removing, so a hold never delays the telling. Cost: the mark's table.
4. Beyond the task's list: the place and the vote stated in the document's words are blanked; proposals not decided that cite it are deleted; decided ones keep who, when and how. These go without a tombstone of their own (their tables have no document column). Kinds, statuses, participants and concerns stay, on an attestation nobody sees.
5. The place in the feed is not exported: a copy put back reads the feed once from the start. A copy taken before the telling tells for itself; I tried this and a second copy in a scratch case, which passed and is not kept, since the task names one case.
6. The like, mended: `seenOrGone` asks the record whom the document was limited to even after its rows are gone; without it this removal would have shown more than before.

## Tests
One case in purge.cases.ts, with `expungeDocument` and `holds` in support.ts: the fact's document (limited, unlawful) and another's passage document (confidential, under a hold), an act in between, told once, rows and words gone, tombstones, the retry a day later. No migration test: both tables are new.

## Questions for Bob
None. Whether an identifier's value in entities goes with the document is left to that notice.
