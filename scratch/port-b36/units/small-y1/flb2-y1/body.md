Time sets off a cascade when an event's day moves or a participant is corrected. Until now nothing kept whom that could be told to, so a package that tells of it later could only guess. Now it is kept with each cascade, and `eventMovesSeen` answers for a call. This is the first of the two units designed in `docs/engineering/slices/port/owed/flb2-y-what-moved.md`; nobody uses the new items before the second.

## What it does

- **Who may be told.** `eventMovesSeen` takes cascades by source and instant, and answers `seen` or `withheld` for each. A moved day is told to whoever may see every document by which it moved for somebody then, and to whoever it moved for by what they see now. A corrected participant is told to whoever sees the attestation that named them.
- **`ChangesSeen`** is the form of that answer, which `substrate/norms` and `substrate/norm-binding` are to use too.
- **What is kept.** The new table `moved_for` has one row for each source of each cascade, written in the move's own transaction. It holds ids and numbers, no day and no word. It travels in a complete copy.
- **A flaw on `main`, mended (`ngtystjtm`).** A purge that nothing had told of when a team's copy was taken was never told of in that copy. It now is, once; one told of already isn't told again.

## How it was checked

- `pnpm check packages/substrate/time` passed on the unit's code as it is here (163 tests in workerd).
- A blind check read the first version. Its five findings (V1 to V4, A1) are all mended in 878b44b25. **Nobody but its builder has checked that commit**; whoever landed it read it, and ran nothing more.
- New cases: who is told of open, hidden, expunged, purged and released documents; an event put off 24 times, each time by its own document; and purges told and untold before a copy.
- One existing assertion changed. In "in a copy taken before an expunging was told of", the first act in the copy now tells of all three events at once, where the third used to wait for its own act. Each is still told once.
- `main` (to #898) was merged in without a conflict. It changed nothing in `substrate/time`, so nothing was run again. `ci` runs the rest.

## Contract changes, and who must act

`canon merged --dry-run` raises no notice.

- `substrate/time`: `ChangesSeen` and `eventMovesSeen` are new. Must act: none; the second unit is their first user.

## Decisions, as the text of a harvest map §6 item

**Whom a moved day is told to is kept with the move** (decided by the session under Bob's delegation, items 208 and 243; readings, and none of it Bob's words).

(1) Kept are the documents a move turned on, by id, open ones too, and sight is judged at the asking. So one limited or released later is judged as it stands. (2) *Reading:* a move is told to whoever may see all it was on, even if by more that they see it didn't move for them. *Tradeoff:* a member who saw a hidden paper throughout is also told of a move that only others read, on papers open to her too. Time can't tell her from one who came to see that paper since, and it tells her nothing hidden. (3) *Reading:* to one who saw nothing of the event before, its first day is no move. The cascade is set off all the same. (4) The record answers no instant of a cascade, so time reads its own clock before and after; it has to be the record's clock. Two causes over one event at one instant are answered alike. (5) A document deleted or expunged is judged by the record's history of it, one purged is seen by nobody. *Tradeoff:* one read of the record for each document gone, at each asking. (6) In a copy, a purge that took the day itself counts as having moved it, since the day is kept nowhere. *Tradeoff:* an event may be flagged though its day is the same; silence would break `tnxf4b`.

Nothing to fold.

## Left open

- **The second unit** makes the answer reach members: `slice/determinations`, `substrate/norms`, `substrate/norm-binding`. Until then `nn1h913mj` and `njyba7fef` stay open. What it must hand over is in `docs/engineering/slices/port/owed/flb2-y1.md`.
- **Cost.** In the worst case the work of judging a move doubles with each different set of projects that one event's documents are limited to. That was so on `main`; working out whom to keep now adds a pass of the same kind, for moves that set off a cascade. It wasn't measured. It no longer grows so with the number of documents.

No known fault. No question for Bob.

## Notices

This meets `ngtystjtm` (`substrate/time`), to be closed with the merge.

By item 533 it lands past these, each on a package beneath that this doesn't change, and each with its own job:

- `ng4zddcz1` (`kernel/record`, a flaw): once an expunged document is purged, the record no longer tells the ground or the member. `eventMovesSeen` reads neither, and its contract says that a purged document is seen by nobody.
- `nnkv475yw` (`substrate/entities`, a flaw): what that package keeps of an expunged document. The new table keeps none of a document's words.
- `np0cg8nfd` (`substrate/entities`, a changed requirement): telephone numbers that look like figures. Nothing here reads or shows one.
- `nep78n9wa` (`found/jurisdictions`, a flaw): which laws a federal records request can name. Nothing here reads them; #904 is open on it.
- `n6nye132s` (`kernel/record-declared`, a changed requirement): what a mechanical write may remove from a bundle's files. This writes no bundle.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
