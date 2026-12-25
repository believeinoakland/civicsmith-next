# w2-passages: kernel/passages has its code (branch claude/w2-passages, commit da00268e; not pushed, no pull request)

Done
- `packages/kernel/passages`: the contract is the paper word for word, each function bound (18,966 bytes). `src/passages.ts`, `newer.ts`, `bounds.ts`, `outside.ts` are moved from kernel/record, changed only in their imports and in the first word of their error texts ("passages:"). `src/outcome.ts` is the two makers of result shapes that packages have a copy of.
- `packages/kernel/record`: the two sections, the four modules and the dependency on found/passages are gone. Its contract equals its paper but for the bindings, formatting and the order of one re-export (89,053 bytes).
- `edge/words`: the eight types moved from kernel/record to kernel/passages in `test/read.ts` and `test/unmet-types.ts`; no wording changed.
- `app/plane`: `test/names.test.ts` alone: kernel/passages is among the libraries. `onlyPassesOn` stays, 28 other names still need it.
- `tools/template/README.md`, point 4, names kernel/passages (owed by w2-record-contracts). Both papers are out of `splits/contracts/`. The unit's page: `docs/engineering/slices/port/owed/w2-passages.md`.
- No other package changed, and no user imports one of the 25 items from kernel/record (searched).

Tests
- `pnpm check` of the four packages: 139 tasks passed, 0 failed. Biome is clean on the four folders. tools/template was not run: only its README changed.
- Moved to kernel/passages (4 case files, 19 cases): all of `newer.cases.ts`; the four passage cases of `held`; the four of `restrict` about standing and resting outside; the passage half of `use`; and what the passage reader is shown of a capture.
- `use.cases.ts` is divided: what `heldAndVisible` answers of use stays with the record.
- The record now asks its own items where it had asked through a passage: `openVersionReader` (capture, expunge), `seenOutside`, `citedOutside`. The part with 10,001 ids and the one with the caller's open transaction moved from `restingOutside` to `citedOutside`, which keeps those promises. In the record, "asks for the live version's files" is now checked by the digests the use reader is given.

Contract changes and users: none beyond the paper. `canon merged --dry-run` would raise four notices, all for comments (no code) that still say `kernel/record`'s: substrate/entities (readPassage), substrate/ties and substrate/analysis (standsOutside), intake/capture (restingOutside). I left those packages alone, as they aren't named in the task.

Faults looked for in the moved code: none found.

Notices, for whoever lands to close with `canon notices-done <id> --by <pr>` (none is closed yet)
- kernel/passages, all 30 (n0918rf33 to nyx2xr6p6, by `canon notices 5x2y68`): the division of the entries; taken by CLAUDE.md's keys, now the canon's four. The canon's fold is in, so the unit doesn't wait for it.
- kernel/record n56ggyk8a (j69h1r, item 556): read; asks nothing of the record, which keeps no source's table. Its title and citations stand.
- app/plane n2ajsad55 (v0y95w) and npkpqvx27 (j69h1r), item 556: read, NOT taken. They wait for the export class for a source's tables that OWED.md has with kernel/store and kernel/provenance; the plane only passes on each table's class. Whoever lands must judge whether they hold the merge.
- `canon notices --below` on the four lists 101 in all; the other 68 are on packages beneath edge/words and app/plane, and I read none of them.

Technical decisions
- src takes the hold, places and row kinds from kernel/record-declared, as the paper does, and only `openVersionReader`, `seenOutside`, `citedOutside` from kernel/record. Tradeoff: two dependencies where one passes most on.
- The tests have a `support.ts` of their own, cut down from the record's. Tradeoff: some 300 lines alike in two packages; tools/world stands on slices above the kernel.
- The case of `documentOutside` is kept whole though `seenOutside` is now proved in the record too. Tradeoff: one scenario runs twice, since each contract promises it.

Questions for Bob: none.
