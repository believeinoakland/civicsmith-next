## What it does

- **`substrate/time`, `importSourceRows`** and **`substrate/organisations`, `importSourceLines`** take an optional `mark`, an opaque text of the caller's own for each handing on of a set of rows. What was done for each row under it is kept in the transaction that does it. A caller stopped after the import committed, but before it kept the answer, gives the same rows again under the same mark and is told what it wrote, moved or corrected. A row that states the same is not brought in a second time over what another import did since.
- **`substrate/entities`, `identifiersHeld`** (new) answers an entity's standing identifiers by space and value alone, or `null`, with no call's context. `slice/follow-readings` can then drop the context it makes by a cast.

Two new tables, `source_row_done` (time) and `line_given` (organisations). No table held before is changed.

## How it was checked

- `pnpm check` of the three packages passed on the branch. After main was merged in, only `substrate/organisations`, which both sides had changed, was checked again: 28 tasks, 0 failed. The merge had no conflicts. `ci` runs the rest.
- An independent check of the builder's work found four faults, all mended here. In time: a participant, status or place could be undone and redone; a refused larger event was judged and logged twice; the order of participants counted as a difference. In both packages: a row found already held left no trace under the mark, so an older reading given again came back over a newer one.
- New cases: a second giving leaves the events and their whole history as they were, a row found held stays so, and `identifiersHeld`.
- Not tested: a mark after an event is split, and after a copy is put back.
- `canon package-keys --check` finds the lists up to date after the merge.

## Contract changes, and who must act

| Contract | Change | Who must act |
|---|---|---|
| `substrate/time` `importSourceRows` | one optional argument, `mark` | `slice/follow-readings`: give a mark for each handing on, and count each id once over its parts |
| `substrate/organisations` `importSourceLines` | the same | `slice/follow-readings`: the same mark; one key can be answered more than once |
| `substrate/entities` `identifiersHeld` | new | `slice/follow-readings`: take it in place of `entityOf` under `NOBODY` |

`slice/following` gives no mark and needn't act. `canon merged --dry-run` raises these three notices and no other. They are stated in `docs/engineering/slices/port/owed/ps-1.md`.

## Technical decisions (text for harvest map §6)

**An import given again under its caller's mark** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). In `substrate/time`, `substrate/organisations` and `substrate/entities`. (1) The caller gives a mark, kept with the import, and is told again what was done under it. *Tradeoff:* one small row for every row of every handing on, kept for good, since nothing tells the package when a caller has kept its answer. (2) A row given again that states the same brings nothing in, one first found held too; in time only its larger event is still set, where it was not held before. (3) After a merge or a split, time names the event that the row attests now. *Tradeoff:* two events merged since are told as one. (4) In organisations, a row that states otherwise under the same mark is answered for each line written before and again for this call. *Tradeoff:* a key can come more than once. (5) *Reading:* a row that organisations refused isn't kept under the mark, since nothing was done with it; given again, it is judged as any row is. (6) A mark is any text of 1 to 200 characters. *Tradeoff:* callers digest longer addresses. (7) The marks travel in an export, and no read answers them. (8) An entity's identifiers are answered without sight, by space and value alone. *Tradeoff:* a caller learns neither the period one holds over nor that a passage lies behind it.

## What is left open

- `slice/follow-readings` takes the three changes above; until it does, its counts after a stop stay too low.
- No question for Bob was raised.

## Known faults

None in what this changes.

## Notices

Closed by this pull request: `npj26shyn`, `n4abmhts1`, `ndh5n0xm9`.

Open on these packages, and passed by item 533, since the branch touches neither subject:

- `n4ekap81t`, a flaw (`eventsOutside`): no package can tell the documents behind an event. Four packages and the composition root must mend it together.
- `ncev018xk` and `nps1w313k`, a changed requirement (`nj9e72`, the standing of figures): time and organisations cite it nowhere, and it is met where figures are kept.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
