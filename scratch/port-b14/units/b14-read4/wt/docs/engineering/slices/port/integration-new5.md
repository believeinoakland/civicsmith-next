# Integration: putting a copy back, large archives, and very large documents

22 December 2026, branch `claude/new5`. `claude/s-restore` (`9911e0d`), `claude/s-archive-worker` (`dee59d8`) and `claude/s-structure` (`4440012`) merged in that order without a conflict. `main` was then merged in, before anything was tested, so that nothing was tested twice.

## The merge of `main`

- **`slice/export`** came to `main` with a name of its own for the files that travel. `main`'s name stands: what `restore-port.md` calls `CarriedFiles` is `ExportedFiles`.
- **`found/formats`**: `main` had made every picture stated as unread, where only one with no words beside it was before; this branch reads a document by stretches. Both hold. A picture is stated once, with the stretch it stands in. Where a reader meets all the pictures in every stretch (a workbook's, a Word document's body), it keeps as many as are stated one by one, and counts the rest.
- **`tsconfig.json`** holds the projects of both sides, and `pnpm-lock.yaml` was made again.

## Changed here

| Package | Change | From |
|---|---|---|
| `found/formats` | A picture among deleted words of an OpenDocument text, and a comment on them, is given once, with its change. Read by stretches, each came twice | found in this merge |
| `found/formats-container` | A name that one TAR header gives to every entry counts for each of them against `limit.archive.directory`: a TAR of 5 MB could list to 120 MB. Hexadecimal is written in one piece | `archive-worker-port.md` |
| `fleet/file-scanner` | Its two images end when the platform tells them to stop, once the answer under way is finished. Before, they may never have slept | the same |

No contract's types changed by these.

## How it was checked

- The whole tree type-checks (79 tasks), and Biome is clean on what was changed.
- Tests were run once, for the packages that both this branch and `main` changed, or that were changed here: `found/formats` 523, `found/formats-container` 126 with 1 skipped, `fleet/file-scanner` 108, `slice/export` 81, `kernel/store` 172, `slice/publication` 72, `tool/case-checker` 113. All pass. `ci` runs the rest.
- Added: pictures of `docx`, `odt`, `odp`, `ods` and `xlsx` files read by stretches, each past what is held at once in 128 MB; the TAR's shared name; the two images told to stop.
- **Not shown:** no container image was built or run, since there is no container service here; and no real team's record was put back.

## Technical questions decided

Text for a harvest map §6 item, "decided by the session under Bob's delegation, items 208 and 243":

1. **What of a document is still refused for how much one thing holds** (`63h1kb`, `8gthb9`, `rvqh7x`). One paragraph, note or slide; one part of a deck; a text's headers and footers together; the charts, headers and tables of one sheet of an `xls`; and an `xlsx` whose workbook part is over 8 MB (some 65,000 defined names). These are protective limits past what programs make, refused with their figure, as `rvqh7x` allows. `63h1kb` gains one sentence that says so. *Tradeoff:* a file made to be extreme is refused although its size is within its limit, against a reader for each such case that no real file needs.
2. **Version 1 of the case format and of the publication checks is open until the first case is signed in it** (`ndm7nh`, `zsn27p`). From then on any change moves the version, as `zsn27p` says, and that entry gains the sentence. *Tradeoff:* a case made by a development build can't be relied on to be read later; none is signed.
3. **A published case states a calculation's kind, its method note, and every check a second member made of a workbook, or that none was made** (`pn8y9a`, `zwwx4j`, `9aeeeh`, `2cw2bn`). This settles what item 338 left open. The second member isn't named and their note isn't published; the publisher's own disclosure says why they disagreed. *Tradeoff:* a reader can't ask who disagreed, against naming a member who did not choose it. `slice/case-preparation` shows the note to its author before it is signed.
4. **The operator may put a team's copy back into a new and empty Civicsmith** (`hsk2aa`, `rv86d1`; after the sorted question Q13). `hsk2aa` lists it, and a rule in `z5v5c4` says how: checked whole there first, only into an empty copy, once. *Tradeoff:* none new, since the operator holds both the export and the new installation.
5. **A long name shared by a TAR's entries counts once for each** (`w55c14`). *Tradeoff:* a TAR of over some 4,000 entries that share one name of 4,000 characters is refused, against memory it could take without end. No tool writes one.

The units' own decisions, each with its tradeoff, stand in `restore-port.md`, `export-port.md`, `structure-port.md` and `../../foundations/port/archive-worker-port.md`, and belong in the same item. The points on titles and on versions of the standards in `export-port.md` are settled by item 339 (d) and (e).

**Folded** with harvest map §6 item 356 (`c2vwqq6a7`): the sentences of points 1, 2 and 4, and the rule `v0y95w`. Where that item words a point otherwise, it holds: on point 3, the publisher's disclosure stays the publisher's own.

## Left for other packages

Nothing can be put back until the first two rows are done.

| Package | Change |
|---|---|
| `kernel/record`, `slice/network`, `slice/publication`, `slice/public-read`, `slice/guides` | Each offers an `OwnerRebuild` for its tables made from others. `restoreUnready` names each one missing |
| `kernel/record`, `kernel/provenance`, `kernel/authority` | The record's rebuild refills `removed` and starts `feed_keys` past the last position; provenance carries its count of receipts in an exported table; authority orders by a column where it uses `rowid` |
| `found/reading`, `found/redaction`, `intake/acquisition` | Take a document's structure by `structurePiece`. Until then they refuse a document whose structure is more than one answer holds |
| `intake/capture` | On `over-inline-bound`, asks `fleet/archive-worker` for the list and then the files, where a long wait is allowed |
| `slice/case-preparation` | Fills a calculation's kind, method note and checks |
| The composition root | `nameRestorer`; every package's readings and rebuild; refuses every other call while `restorationUnderway` |
| The bundler and `dist/installer` | The archive worker's class, bindings and image; a copy meant to be put back runs no install act first |
| The edge | The words of `tool/team-copy` and of the archive worker's codes; the program's entry |

## For Bob

One question, in `FOR-BOB-new5.md`: who gets in first after a copy is put back. It stands in the viewer as `qkzk4t8w7`, on `ghdev7`.
