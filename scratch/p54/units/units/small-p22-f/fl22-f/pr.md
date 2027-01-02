Expunging a document could take the date an event gave, or the status that put it off, and nothing dated by that event was told. `substrate/time` also kept all it had read from the document. Now each date that moved is told of once, and what time read there is removed.

**What it does**
- A new consumer, `when-expunged`, reads the record's feed of cascades in the corpus (cause `gated_deletion`) at every firing. It marks each deleted document of which time holds anything and tells of each event whose date that moved, in one transaction.
- An act on such an event that comes before the consumer marks the document and tells first, so the move isn't lost in what the act changes.
- The rows then go by an expunging of time's own, on the document's ground and by the member who expunged it, with tombstones: dated facts, later grades, stale marks, what each fact was drawn for, and the passages of attestations.
- In rows that stay, the document's passage, each fact's id (a digest of what it said), and a place or a vote stated in its words are emptied. A proposal not decided that cites the document goes; a decided one keeps who decided, when and as what.
- Where the ground is confidentiality and a hold stands or can't be told, the removal is tried again a day later. The telling doesn't wait for it, and nobody is shown the rows meanwhile.
- Two new tables, each with its first migration: `gone_document` (exported) and `deletions_read` (never exported). No old table changes shape.

**How it was checked.** `pnpm check packages/substrate/time` passed on the last commit that changes code. Three new cases in `purge.cases.ts` cover the telling, before and after a hold and before an act; a decided proposal, with its tombstone; and a copy taken before the telling, where an act comes first. A separate check of the first commit had five findings, all mended in the second. `main` was merged in after that; it changed no file of this branch and had no conflict, so nothing was run again. Not tested: that a real expunging arms the alarm. The first firing after one rests on the promise of `documentsGone` (`intake/withholding`) that each removal leaves the alarm at hand.

**Contract changes, and who must act**
- `substrate/time` `startTime` -> none: only its comment changes, to state the second consumer, what it removes, and what a hold does. It is given what it was given.

`canon merged --dry-run` raises no contract notice.

**Decisions, as the text of a §6 item**

> **Once a document is expunged, time tells of each date that moved, and then removes what it read there** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) Time's rows lie in another scope than the document, so they can't go in the transaction that removes it. Time learns of it from the record's feed of cascades, and no slot is added. *Tradeoff:* one bounded read of the feed at each firing. (2) Telling comes before removing, with a mark on the document, so a hold never delays it. *Tradeoff:* a table for the mark. (3) The rows go on the document's own ground and by its member. *Reading:* that expunging is the member's act, and time only carries it out. (4) The document's words leave every other row, and so does each dated fact's id, a digest of them. An attestation keeps the document's id, without which it would be seen again through a fact in another document. *Tradeoff:* what a member stated by codes and ids (an event's kind and status, who took part, what it concerns) stays, on an attestation nobody sees. *Reading:* that is the member's statement, not the document's content. (5) The place in the feed isn't exported. *Tradeoff:* a copy put back reads the feed once from its start. (6) What was told of an expunged document is still shown only to whom the document was limited to.

Nothing to fold.

**Left open.** Other packages also keep what they read from an expunged document. Each has a flaw notice, raised from reading its tables, not from a trial; none waits for this branch, and `docs/engineering/slices/port/owed/fl22-f.md` says what each keeps.
- Kept, and shown to nobody: `nh6ngtmtb` (people), `nr991nqsq` (organisations), `nyf25jxyw` (ties), `nm0cjpkhb` (norm-binding), `nbpt7z43f` (money), `n8zddmx2v` (money-sums), `npgyc4c6c` (obligations), `n3j4w5ps3` (datasets), `n0yvv2abf` (analysis).
- Partly still shown: `nnkv475yw` (entities), `nk29qkpb8` (norms), `n6x6sw42v` (judgments), `na311530b` (calendar), `nmk948zbq` (contracts).

**Known faults.** None in what this branch adds or changes. The flaws above were on `main` before it, in packages it doesn't change.

**Notices.** This pull request closes `ntw3924qd`, met whole. Landed past (item 533), each on a package this branch doesn't change:
- `n2qfkhbnv`, `ntzaj0qr3` (`kernel/store`) and `ne47fm3ct`, `nfgc61zfm` (`kernel/record-forms`): the rules on court orders about published editions went. This branch removes rows of live state alone, and touches no edition.
- `nnkv475yw` (`substrate/entities`): the same flaw as mended here, in that package's own tables. It needs a consumer of its own there.

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
