Two flaws beneath the family of `intake/capture`, each mended in its own package (harvest map §6 items 531 and 533).

- **`kernel/record`:** a captured page that the caller can't see could keep a member from limiting or retiring a document it links to, though Civicsmith itself had written the link. The new `withdrawEdges` takes the edges of one registered kind that mechanical writes made to a bundle out of the package's other bundles, whoever sees those, and answers nothing of them. Each edge is judged by itself: a member's own stays. This mends `ngswt7a4y`.
- **`kernel/provenance`:** `cutReceiptAddress` now also removes what says from which address a run made a receipt's own (`directedBy.varied`), even where the receipt keeps its own address. Before, a paid address and its search words stayed there. This mends `nw5anc8mn`. A like fault is mended with it: a page's part no longer states, falsely, how a run made its page's address.
- **`EditionsStand` of `kernel/record`:** its comment follows harvest map §6 item 606, and three places cite the new title of `mtb4xp`. No code changes.

Nothing on `main` calls `withdrawEdges` yet: `intake/capture` and `intake/review` take it up with their new code. `docs/engineering/slices/port/owed/p16-below-capture.md` says how.

## How it was checked

- A blind check found six points (five in the contracts or the code, one in the unit's page); all are mended.
- After the mends, `pnpm check packages/kernel/record packages/kernel/provenance` passed: 10 tasks, 0 failed. New cases: two for the withdrawal, one for the cut.
- `main` was then merged in without conflicts. It changed neither package, so nothing was run again here; it did change packages they use (`kernel/ops`, `kernel/members`), and `ci` runs them against those.
- The key lists match the canon.

## Contract changes, and who must act

- `kernel/record`: `withdrawEdges` and `EdgesWithdrawn` are new, with no user on `main`. `EditionsStand`: its comment alone, no user. Nobody must act.
- `kernel/provenance`: `cutReceiptAddress` (`edge/words`, `ui/document`, `intake/attestations`, `intake/capture`), `Receipt` (`edge/words`, `ui/document`, `intake/attestations`, `intake/file-safety`) and `ServedWithPage` (`edge/words`, `ui/document`): comments alone. The first takes out more than it did, from receipts its callers give already. Nobody must act.
- `canon merged --dry-run` raises no contract notice.

## Technical decisions, for harvest map §6

**A link that Civicsmith wrote is withdrawn from every page that holds it, whoever sees the page** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) `withdrawEdges` removes the edge and doesn't sever it: earlier versions keep it. (2) Who made an edge is read from the holder's versions, not kept in a column. *Tradeoff:* no migration, for reading back to the version that last held no such edge. (3) Where an expunging took a version that would tell who made it, the edge stays and the limiting is refused. *Tradeoff:* a refusal that may be needless, rather than a member's edge withdrawn. (4) The checks read the record in no sight, and a holder the gate refuses keeps its edge, untold, since a refusal would tell that somebody hidden holds one. (5) Every link the system wrote goes, from a page limited to the same projects too. *Tradeoff:* `fitLinks` must write again those that may stand. (6) A document's link to itself stays: it stops neither act, and a new version would make the caller's base stale. (7) The record enforces that the target and the holders are of the package's own types and the operation its own. It doesn't ask who registered the kind. *Reading:* another package may have, as `substrate/ties` has `links_to`. (8) An address a run started from goes with any cut of the receipt it made.

## Left open

- `kernel/record`'s contract is 92,094 bytes, past the 90,000 it was held to and under the 100,000 of `pg6v0z`. What was added acts on the record's tables, so it can't go down to `kernel/record-declared`.
- For Bob: `q1fxfsd33`, on what a page's history shows of who limited a document. Decided as recommended while he was away; it can be undone.

Known faults: none.

## Notices

- **Met here, to be closed with this pull request:** `ngswt7a4y` and `nw5anc8mn` (the flaws); `n5s9x9kwx` and `nnvby85ke` (item 606: the comment of `EditionsStand`); `nx28nkd2q` (item 598, what a litigation hold covers: it asks nothing of `kernel/record`, which only answers which projects a bundle is recorded under).
- **Lands past:** `n317q9hgw`, `nc81j0dzq` and `nzc2vycb5` on `kernel/provenance` (item 556, the two kinds of a team's copy: they wait for `claude/p16-copies-declared`, and nothing here touches what a copy carries); `n2jkf3f68` on `kernel/record-declared` (item 598 again: this branch doesn't change that package, nor what a hold covers).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
