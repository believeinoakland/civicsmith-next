# What intake's capture waited on, then its code: integration

22 December 2026, `claude/capture`. The first of two stages. Reports: `b7-homes-port.md`, with its verification beside it. Port #4's pull request 171 has merged, so the last stage may open this branch's own; none is opened now.

## First stage

Merged, in order: `claude/s-b7-homes`, then `origin/main` (at pull request 178). Neither had a conflict; the root references and the lockfile came out right by themselves, and `pnpm install` changed nothing.

**Made here, as `b7-homes-port.md` asks: `intake/fetch`, an address cut back.** An archive save asked for after a cut would have sent the shorter address, which is another page. Now an arrival whose address was cut back (`Receipt.addressCut`) is never offered to an archive: one still owed is dropped at the next run, a member's own request is refused (`not_archivable`), and trying again asks nothing. `NoArchiveSave` gains `address_cut`, told also where an archive's copy was held and went with the address. No other package uses that type. All that `intake/capture`'s `cutPaidAddress` rests on is now there.

**Checked:** the tree type-checked after the merges (72 of 72), then `intake/fetch` again after its change; Biome is clean on `intake/fetch`. Run: `intake/fetch` alone, the one package changed here, 193 passed, one case of them new. No package was changed by both the branch and `main`, so each unit's own run holds and `ci` runs the rest.

## Decisions, as text for a harvest map §6 item

Decided by the session under Bob's delegation (items 208 and 243). Those of the unit stand in its report; these answer its two questions and settle what was made here.

1. **An address cut back replaces its row in the log of looks by one that says all the rest unchanged, in its own place** (`5d3t3q` against `pv4be6`, the newer). *Fold:* add to `5d3t3q`: "An address cut back for a paid result (`pv4be6`) is taken out of its row, which otherwise stays as it was, in its place." *Tradeoff:* the log is no longer wholly unchanged between purges.
2. **"Every place that kept the address" is every place that kept it as an address: a lead, a reason or a looker's words are cut where they are the address and nothing more. A sentence a member wrote that holds it stays,** until its author expunges it. *Fold:* say so in `pv4be6`. *Tradeoff:* the words searched for can stand in such a sentence.
3. **A result whose address was cut back is not saved to a public archive, and says why** (`address_cut`). *Tradeoff:* a result fetched without a login, and marked as paid later, can no longer be co-attested by an archive.

For Bob to know, not to answer: 2 and 3 are seen by a member who marks a result as paid. No question here is only his, so there is no `FOR-BOB-capture.md`.

## Left

- **The two folds above,** once the item has a number.
- **Notices ready to close when this branch merges:** `kernel/provenance` `nj0dj75my`, `nm5behf5p`, `njw8080hk`; `slice/looks` `n2ggf4dbf`, `na6r19815`, `nmgnmj1w8`. The report also lists `nev1s10rk` and `nxqzj64h0`, which are no longer open.
- **`intake/fetch` has eight open notices, not met here.** `nfrbqhkbp`, `nym855b2s` and `n8xypqchc` are work of their own: signed-in fetches by the system, and the team's own browser (items 337 and 341).
- **`intake/capture`, in the next stage:** a home is not the only holder of bytes, so `documentsGone` also tells of an archive or a page that holds them, by capture's own `holdersOf`; `cutPaidAddress` answers `address_not_cut` by provenance's `isCutBack`, before it calls the three cuts, two of which throw. Its open notices of items 337 and 341 (`n8nf2vd9x`, `ndzcj3xan`) are to be read before its code.
