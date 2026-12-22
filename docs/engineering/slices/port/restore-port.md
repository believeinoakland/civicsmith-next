# Putting a copy back: `slice/restore`, `tool/team-copy`, and the writer in `kernel/store`

22 December 2026, branch `claude/s-restore`. All tests of the four changed packages pass; the whole tree type-checks (69 tasks); Biome is clean on them. No dependent's tests were run.

## Merge

`origin/claude/slices-l0` conflicts with `main` in `kernel/provenance` (`homeOf` and `registeredHome` against `homesOf`), which is the coordinator's to settle. I merged only `claude/s-export` (`658bbc0`), which holds all of `slice/export` and has no conflict.

## Done

- **`kernel/store`**: `nameRestorer`, `isNewCopy`, `restorableTables`, `openRestoration`, `restoreRows`, `restoreTombstones`, `restoredSoFar`, `closeRestoration`; `exportIdFloors`; the type `OwnerRebuild`.
- **`slice/restore`** (`rv86d1`): the operator only, into a new and empty copy. The copy is given once to be checked, noted in tables and not kept, and its rows are written only from the pages that verified, given a second time.
- **`tool/team-copy`** (`54qf6s`): `take`, `check`, `put-back`; resumes; retakes what the check finds torn. It never sees the credential.
- **Canon** fold `c6e5daad3` (`folds/r01-copy-out-and-back.json`): both package entries in a new group `ndb0wb`, `slice/export` moved into it since its group was full.

## Tests

The old program never had this (`contracts/export.md`, B1), so there was nothing to port: kept 0, dropped 0. Added: 13 cases in `kernel/store`, 28 in `slice/restore`, 12 in `tool/team-copy`; in `slice/export` a few assertions and its fixtures. The restore's check is held to `verifyExport` on 23 copies, 22 of them altered. **Not tested:** a real record of the real packages, since none offers a rebuild yet; and more than about 1,000 rows, or real Cloudflare limits.

## Contract changes, for notices

| Item | Change | Used by |
|---|---|---|
| `kernel/store` `ExportedTable` | `step` added | `slice/export` (done) |
| `ExportedTombstone` | `project` added: a project's marker lost its project | `slice/export` (done); `accounts` in every `*_READINGS`, nothing to do |
| `TableReading` | comment: a reading must read rows of every earlier step | every owner of readings, at its next migration |
| `slice/export` `TableStated`, `ExportManifest` | `step`; `ids`. Form stays 1, nothing being installed | none but the new packages |
| `slice/export` files' type | `FileKind` became `CarriedFiles` (derived files never travel) | the same |
| `slice/export` | added: `readManifest`, `readManifestPart`, `countEntries`, `rowsInOrder`, `namesOf`, `isWholeHistory`, `toBase64`, `fromBase64` | the same |

Notices on `r8305x`, met by this change, to close with the pull request: `n2m5pezjh`, `n6rk3tkgd`, `n9bfnnyte`, `nx0ke0x51`.

## What others must do. Nothing can be put back until the first row is done

| Package | Change |
|---|---|
| Owners of a table with `derivedFrom`: `kernel/record` (`edges`), `slice/network` (`positions`, `gathered`, `purged`, `editions`), `slice/publication` (`namings`, `rests`, `words`, `archiving`), `slice/public-read` (`kept`), `slice/guides` (`standing`) | Offer an `OwnerRebuild`. `restoreUnready` names each one missing |
| `kernel/record` | Its rebuild must also refill `removed` from `deletions`, and start `feed_keys` past the last position |
| `kernel/provenance` | Its rebuild must start `receipt_count` past the last number. A number purged after the last carried one is lost: carry the count in an exported table |
| `kernel/authority` | Ties in time are broken by `rowid`, which is not kept; order by a column |
| Composition root | `nameRestorer`; every package's readings and rebuild; `restoreUnready` empty in its test; while `restorationUnderway`, refuse every other call and arm no alarm |
| `dist/installer` | A copy meant to be put back runs no install act first (`installInstance` writes a row, so the copy is no longer empty) |
| The edge | The program's entry (credential, folder, door) and its words |

## Decisions (technical), with tradeoffs

1. **Pages are sent twice, not staged.** *Cost:* twice the transfer, against holding the record twice in a 10 GB object.
2. **The receiving copy checks for itself, in tables,** not by the program's word or `verifyExport`'s memory. *Cost:* a second driver of the check; the judging functions are shared.
3. **Files are held as they arrive,** each checked by its digest. *Cost:* a refused copy leaves files in the new bucket.
4. **Id floors stand at whole hundreds.** *Cost:* numbering jumps (`-0043`, then `-0101`), against telling how many were issued. Opaque ids not carried are not told; the chance of drawing one again is one in 36^16.
5. **An earlier release's rows go in at their own step and are migrated;** tables it did not have come back empty and are named. A later release's copy is refused.
6. **Once writing has begun there is no undoing:** a disturbed copy is discarded and another made.
7. **A completed export is never altered by the program** if something is expunged later; it says to take another.

## Limits the holder meets, which the canon does not state

A reason is asked. A copy with one row its owner cannot read is not verified, so cannot be put back: it must be mended in the old copy first. A file of more than 10,000 ranges of 8 MiB cannot be given. Without the log's fingerprint a copy is accepted, and the log says it was not known.

## Questions

1. **Who signs in first after a copy is put back?** (`hsk2aa`, `ghdev7`; for Bob if the canon does not settle it.) Passwords never travel, and only an administrator with a password issues reset links, so no existing member can get in. *Recommend* the founder's one-time password from the installer lets the founder, already a member, choose a password again. `kernel/authority`'s claim now refuses a handle already held, and with another handle would make a second founder of a team that has one; so no claim should be installed there until this is settled. Nothing is built for it.
2. **`hsk2aa` lists what the operator may do** and not putting a copy back (technical, following Q13). *Recommend* adding it; a rule in `z5v5c4` should also state how a copy is put back. Not folded: both go past the package entries.
