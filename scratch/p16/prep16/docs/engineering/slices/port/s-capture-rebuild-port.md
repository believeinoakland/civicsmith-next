# `intake/capture`: a team's copy can be put back

23 December 2026, branch `claude/s-capture-rebuild`, over `main` at `eed33713`. The four packages changed (`intake/capture`, `intake/fetch`, `intake/file-safety`'s tests, `kernel/provenance`) type-check, Biome is clean, and their tests were run once and pass. One change came after that run (co-attestation, below); only the three case files that reach it were run again, and pass (58 cases). The cases of the four packages take and put back a copy with the store's own calls that the ops of `slice/export` and `slice/restore` use; those ops themselves were run over capture at landing ("Landing", below).

## What the reports claimed, checked against the code
| Claim | Found |
|---|---|
| Without rows in `file` and `file_given` no document is ever scanned | True |
| A page made again without its plan shows no part as held | True |
| `part` is ordered by `rowid` | True, in one place: which earlier copy of a part may stand in for a fetch. It now goes by when each was served |
| The number of a purged newest row is given again | True, for all seven numbered tables of capture and the two of fetch |
| `removalHolders` answers none in a copy put back | True, and worse: no row of the removal left in either package, so whoever holds bytes that may not be held would have been told nothing (`3d7khy`) |

## What was done
1. **`captureRebuild`** (`src/rebuild.ts`), 100 documents a call: each `held_file` has its row in `file` and is given again; each document is marked due. The consumer then makes `page_plan`, `link`, `digest` and `companion`, once the document is in use. Done twice, it changes nothing.
2. **A file not read back when the copy was taken** is read back first: given as sound if its bytes came, as not sound if they didn't.
3. **The plan** (`src/replan.ts`) needs the page's text, so the consumer makes it, not the rebuild, before the page is made: the page is read anew and each part settled from its row, in order. A page whose parts were still coming is asked for no more, since requests never travel, and says which parts it lacks.
4. **Removals.** On the three grounds everyone is told of, the ground, the day and who still holds the bytes now travel, for administrators only: `removals_told` in provenance, `still_held` in capture. On the confidential ground nothing travels.
5. **Last numbers** are kept in `last_number`, in capture and in fetch, exempt from purge and for administrators only.
6. **An address cut back** between the rebuild and the making of the plan is cut in the parts too. It would have stayed whole there.

## Tests
The old program put no copy back: kept 0, dropped 0. **Added 9:** capture 6 (`rebuilt.cases.ts`), file safety 1, fetch 1, provenance 1. File safety's is the proof asked for: over the real capture and with files of its own, a page with a part, an upload, one not scanned yet and one with a threat are put back; every file is scanned there, all but the threat are in use, and the page, its links, parts and digests read as before. Capture's first case compares seven documents, a rendered page, an archive with its file and a limited letter among them. **Changed:** three lists of tables; one scan of provenance's tables widened; and one of fetch's assertions, by the notice below.

## Contract changes
| Item | Change | Used by |
|---|---|---|
| `intake/capture` `captureRebuild` | added | the composition root, for `registerOwnerRebuild` |
| `intake/capture` `CAPTURE_PACKAGE`, `documentsGone`, `filesArrived`, `CAPTURE_ITEMS`, `ReleaseCaution` | promises only. In a copy put back `documentsGone` answers `remains: null` for each document removed before | `intake/sources` (its inbox never travels, so nothing to do), `intake/file-safety` |
| `intake/fetch` `Attestations.coAttested` | a document that came from no address is co-attested by a timestamp alone | `intake/capture`; `slice/case-preparation` has a field of that name, and no code yet |
| `intake/fetch` `FETCH_PACKAGE` | promise only | none |
| `kernel/provenance` `removalHolders`, `removedElsewhere`, `PROVENANCE_READINGS` | promises only: what a copy put back answers | `intake/capture` |

**Tables:** `last_number` (capture, fetch), `still_held`, `still_holder`, `removals_told` are new. No row was moved into them, since no copy is installed; provenance still reads a removal written before in `removals`.

## Notices taken, to close with the pull request
- **Met by code:** `njv8cp7tf`, `nc8swdad0` (`yevgcz`: an archive's copy is part of co-attestation only where the document came from an address).
- **Read, nothing to do.** `intake/capture`: `nb2v8tx9d`, `na4dqdycw`, `nkmkkyc6q`, `nwp06bpyb`, `n6zzkjj4h`, `n0kkcfvcn`, `na6zm3jt1`, `n3jqp0vgs`, `ne7agdrv6`, `nj9hmxtwz`, `nqtr19357`. `intake/fetch`: `ndhvfy5jc`, `nfb07mz2c`, `n7mpsn311`, `ng7zjwx2j`, `n2325vf1j`, `nbkx4zhvj`, `npfx52tsx`, `nr58x740n`. `kernel/provenance`: `nra06xsca`, `nr1fs81c8`, `nypd4ekeg`, `n9wa4jwac`, `nnzq786xs`, `n3q31jb8x`, `nj8t30v7z`, `nxctezyh0`. `intake/file-safety`: `ne5zvvbv1`.
- `n6zzkjj4h` and `n2325vf1j` are on `n8zqgv`, on which Bob's question `qqqtp06y8` is open. It is about file safety's order of scans, and nothing here depends on it.

## Decisions (technical), with tradeoffs
1. **Removals on the three open grounds travel, for administrators only, and never say which document went.** *Cost:* an administrator reading an export learns which documents hold bytes removed elsewhere; by the day and the ground they could guess which removal it was.
2. **A confidential removal is lost to a copy put back.** *Cost:* those who could see the removed document are no longer reminded that another holds its bytes. A copy that carried it would tell of the confidence.
3. **All numbered tables keep their last number, not only those that travel,** since a place another package keeps in a feed may travel. *Cost:* one more write for each such row, and an export tells administrators how many requests and attempts there were.
4. **Every file is scanned again in the new copy,** as file safety does with any file it is given. One whose verdict travelled is in use before that scan, on the verdict it has (V4 below). *Cost:* a large team's scans take a while.
5. **A stylesheet is read again to make the plan; no other part is.** *Cost:* the plan notes each part as held already, which only the plan itself says.
6. **The instant a page as it looked states is when its first part was held, or when the page came in.** *Cost:* for a page with no part held it can differ by moments, and so can that derived file's digest, which nothing exported names.

## Owed by others
- **The composition root:** register `captureRebuild`, and arm the alarm once a restoration is completed, since neither the rebuild nor `slice/restore` does.
- **`slice/restore`:** met in part at landing. Its `whole.cases.ts` now has capture and fetch started; file safety started, sources and acquisition are still left out of it.
- **Files still in parts when a copy is taken** aren't listed for an export by capture, so they are taken as `absent_at_source`, which the copy says. In the new copy they read as not sound until brought in again. *Recommend* that a copy meant to be put back is taken once nothing is still being made whole.
- **`OWED.md`:** item 2 of its first list, and the row for capture's rebuild, were met by this and are taken out.
- **`s-content`, `s-looks-search`:** nothing.

## Questions
None for Bob, and none technical left open.

## Fixes
After the blind verification (`s-capture-rebuild-verify.md`): five findings, five fixed, none rejected.

| Id | Outcome | Why, and what was done |
|---|---|---|
| V1 | fixed | True. `readWhole` (`src/keep.ts`) tells a file that is lost (absent, short, or found not sound) from storage that is down for a while. A lost stylesheet is planned as held, and what it names is not read; only storage that is down has the page tried again. |
| V2 | fixed | True, and there were two ways out. The ids were kept in a list: each holder now has its own row in `still_holder`, which its purge or expunging takes. And a tombstone left in such a table would have travelled and said the same, as it did in provenance's `removals_told`; so both let those rows go without one. The document's own tombstones stand. |
| V3 | fixed | True. How many parts are still to come is now kept with the page itself, which travels. In a copy put back that count reads as `fetch_failed` from the start, in use or not, and `page_incomplete` is given. The listing (`partsOf`) names each once the page is made. |
| V4 | fixed, by stating it | A verdict is of a digest, and the bytes are put back under that digest, so the letter and the reason of `81qzj2` are met. Holding everything until a new scan would close a team's whole record for as long as the scans take. The contract says it, and file safety's case shows it before any scan. |
| V5 | fixed | Three cases: 101 documents, stopped after one call and begun again; `lost` is used by V1's case; a copy with no last numbers, in capture and in fetch. That last goes on only for tables whose rows travel, and the comment in both packages now says so. |

**Tests:** added 5 (capture 4, fetch 1); made stricter 3 (capture's case of parts still coming, provenance's of a copy put back, file safety's rebuild). Run once, passing: all of capture (208) and provenance (137); of fetch and file safety, only the case file changed. Comments alone changed in `numbers.ts` after capture's run.

**Contract changes:** the words of `captureRebuild` alone (V1, V3, V4). No other package's contract uses it. No item's type changed.

**Known limits**
- A page whose *own* file is lost, but was sound when the copy was taken, is still tried every minute, as it was before this work. Nothing can be made of it, and file safety finds the loss when it scans.
- What only a lost stylesheet named is not planned. Its files stay held and listed, but a link of the page to one of them reads as a link to an address and not to a part held.

**Questions for Bob:** none.

## Landing
23 December 2026. `main` had not moved, so nothing was merged in.

- **Made for another package:** `slice/restore`'s `whole.cases.ts` now holds a page somebody handed over, brought in through capture's own ops, and puts it back by the real ops of export and restore. `restoreUnready` names no table of capture's or fetch's. After one firing of the clock, its companion, digests and link read as before. What differs is as designed: its files are given again under the next number, and a timestamp service is asked again. That case was run and passes; the package's other cases were not run.
- **Fixed:** one assertion in file safety's `rebuilt.cases.ts` did not type-check. It checks the same thing, in other words. All 102 type-check tasks pass.
- **Notices.** Each of the 30 above was read. Those under "Notices taken" are closed with the pull request; none needs work. `slice/restore`'s three (`n8s9vjb3q`, `nz08c48ym`, `n1j60hgjs`) stay open: this unit changed its tests alone.
- **Questions for Bob:** none raised. The report lists none, and the decisions above are technical.

## What still stands before a copy can be put back
**Every package with code now offers its rebuild.** The declared tables of every contract were listed by a script: eight declare a table made from others (`kernel/record`, `substrate/time`, `slice/guides`, `network`, `public-read` and `publication`, `intake/capture` and `intake/acquisition`), and each offers a rebuild; `slice/looks` and `slice/bias` offer one for what they need besides. A package that has only a contract today must offer its own when it is built.

A team still can't put a copy back, because:
1. **There is no composition root.** Nothing starts the packages together in a Civicsmith a team can install, registers the rebuilds, or refuses other calls while a restoration is under way. It must also arm the clock once the restoration is completed. Until the clock fires, no file is scanned and nothing derived is made.
2. **There is no installer or screens** for the new and empty Civicsmith the copy goes into.
3. **Not shown together:** file safety, sources and acquisition through the real ops of export and restore. Each was shown only by the store's own calls, or not at all in the case of sources, of which nothing leaves.

## For harvest map §6

Recorded as item 398, in these words.

> **A copy of a team's documents is made usable again by capture itself, and tells what it can't carry** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-capture-rebuild-port.md`, which says what still stands before a team can put a copy back). (a) *Every file is given to file safety again and scanned in the new copy.* One whose verdict travelled is in use before that scan. *Read by the session:* a verdict is of a digest, and the bytes go back under the same digest, so `81qzj2` is met. *Tradeoff:* holding everything until a new scan would be safer, and would close a large team's whole record meanwhile. (b) *Where bytes were removed on a ground other than the confidential and another document still holds them, the ground, the day and that holder travel, in the export for administrators only;* in the new copy whoever may act on that document is told the ground and the date (`3d7khy`). *Tradeoff:* an administrator could guess which removal it was. (c) *That another document still holds bytes removed as confidential does not travel;* the removed document's own tombstone does, with its ground. *Tradeoff:* those whom `3d7khy` has told are not told in the new copy; carrying it would tell of the confidence. (d) *A page whose parts were still coming is asked for no more, and says which it lacks,* since requests never travel. *Tradeoff:* a member must capture the page again to get them. (e) *The last number of each numbered table travels, for administrators only,* so none is given twice. *Tradeoff:* an export tells them how many requests and attempts there were.
