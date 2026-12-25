# From the description of pull request 410: what was found in the held code of `slice/docket-signing`. For a checker alone, after its own findings.

## How it was checked

**What stays unknown.** The last check of the mends still found a serious fault, and its mend has had no second reader. In packages of this size read this way, two thirds or so of the serious faults were found only by later readings, and no reading was ever clean. This package very probably still has serious faults that nobody has found, and nothing tells how many.

**Three readings by fresh checkers found 9, 9 and 10 faults.** All were real. All are mended in code but one of the third (H2-3), where the contract now promises less.

The third reading's ten, three in the first half (H1) and seven in the second (H2):

- **H1-1.** An entry that names no conflict answered conflicts its signer could see. It now keeps which ones they could not see, and answers those alone. One that couldn't be read at signing stays owed.
- **H1-2.** Redacted copies that the owner may not see, or made from one that is gone, were left out in silence. `copiesUntold` is now true of every order that names a document: saying it only where a copy is hidden would reveal that copy. An existing assertion went from `false` to `true` for this.
- **H1-3.** What an edition disclosed was judged at its publication. It is now judged at its signing; where only a day is stated, all through that day.
- **H2-1.** What is marked `cause` was worked out in more than one place. It is now worked out once (`reachOf`), kept from before the commit, and told of from that.
- **H2-2.** Others who hold the original's bytes were not told. `docket-late` now looks again after the deletion, seeing all. `beforeDeletion` shows them only where the owner may see that document.
- **H2-3, by the contract.** `letMaterialIn` by a document finds only what keeps it from a docket entry, and `not_refused` now says only that. A case's text, covered copy or archive can't be known from the document here, so it is let in by the deletion's entry and file.
- **H2-4.** A document an order names is told of as still held only where a file of it was published.
- **H2-5.** A stopped placing kept a digest of its text. It keeps none.
- **H2-6.** A passage and its newer copy are one pair by the record's own address, however an edition states the document.
- **H2-7.** Where an order withholds a title, an item gives the public words for that; `null` is left for a deleted edition.

**Which were serious,** by the checkers' own marks: all three of the first half, and five of the seven in the second.

**Tests** were added or extended for every one but H2-3. The facts of H1-3 and H2-4 are given by hand, since no fixture publishes such an edition.

**Run:** `pnpm check packages/slice/docket-signing` passed on the mend of V1, and Biome is clean; after it one comment of the contract was wrapped again. The packages that use this one, `edge/words` and `app/plane` among them, were not run again: only comments of its contract changed. `main` was merged in at da28ce34 without a conflict; it brought three documents. `ci` passed on cd2f8269 and 10eef4d3; on da28ce34 it was still to run at this writing.

`ci` on cd2f8269 failed at first in one test that this branch doesn't touch: `ui/shell`, "the rail is as wide as the member draws it". Read from the log and the test, not proved: it measures the rail after loading the page again, and throws if the rail isn't drawn yet. It is not mended here.

Changed outside the packages: in `tools/world/src/editions.ts`, a fixture's `Paper` may name the archive that travels with it.

**Asked by #407's newer code, and met with no change to what the code does:** `StopsPlacing` is now called at every expunging of a filing. An entry gives up every word of its filing as it stops, so a call for a filing with nothing under way finds nothing to take. A comment says so. What stays of a stopped entry is a digest of what the owner asked: the filing's id and, for a receipt or an order, the owner's own words. It is how an item knows that the same was signed again.

**The check of those mends found one fault more, V1, a serious one.** It was real, and 80c13c5a mends it, in `src/still.ts`. An archive that holds what is removed, and is in public only beside another file cut from it, was neither marked `cause` nor told of.

- One walk (`reachOf`) now goes through every document that holds the file, archives included, before and after a deletion. Where an edition carries the archive beside the removed document itself, the archive is found from the published record, even if its document is hidden from the owner or gone. `hearRemovals` does the like.
- Of the same kind, and not in the finding: the archive itself expunged, and still public beside a file cut from it, told nobody. How it was first mended was at fault, and is replaced: see below.
- One new test, with an archive inside an archive, covers the deletion, the file's expunging and the archive's. That the owner may not see the archive is not tested. The fault was confirmed by reading; no test was run against the old code.

**A blind reading of that mend found three faults more, one serious; all were real.** Its last look, for an archive that is gone, inferred which one an edition carries from what was cut from it.

- **V1, serious.** Where a file was cut from two archives and the carried one was gone, the other's removal was told to owners who don't carry it. Mended.
- **V2.** Where what was cut from a carried archive was gone first, the archive's own removal told nobody. Mended. Where the archive goes first and then another file that was in it, still nobody is told: `intake/capture` can't say what an archive held. The contract says so now, and it is in the owed list.
- **V3.** Each expunging read the case file of every published edition. Mended.
- The mend: `docket-late` keeps, as it hears of each published edition, which documents of the record its archives are (new table `archive`), and looks that up; it infers nothing. It judges no removal until it has heard of every edition. What this left untold of an archive gone before that firing, 793855f0 mends for the archive's own bytes.
- One new test covers V1 and V2.

**Reading the mends again found two faults more. Both were real.** The checker's mark of how serious each was did not reach this description; neither is counted as minor.

- **V1, mended in 793855f0** (it was first settled in the contract alone). An archive that is brought in again after `docket-late` heard of the edition isn't known as that edition's. If it was then removed as unlawful, the edition's owners were told nothing, unless another document of the same bytes was still held, though the public edition carries those bytes. The same held of a document published itself. Now this package registers with `intake/capture` which published places carry a removed document's bytes (`registerPublishedReader`), and `docket-late` tells their owners by `publishedIn`, once for each removal and place, leaving out a place deleted since.
- **V2, mended in cd2f8269.** The owner of a statement that came in whole was warned that its origin may show an original, only because a redacted archive held the same bytes. A statement is now asked about only where it may have been fetched signed in. One fetched so that also came in whole may still be warned of falsely.
- Before them, dbbe1cf6: whether something was left out of what goes is asked of `slice/docket` for a file cut from a redacted archive too, and an order's owner is told that such files aren't listed among its copies.
- V2 has a case in the test of redacted archives. That a statement fetched signed in still warns was tried by a probe only; no test keeps it. V1 has a case in `deleting.cases.ts`: a file given up, brought in again and given up again.

**After f26f744a was merged in, `slice/docket` no longer said `covered` of a file whose redacted archive, or that one's original, is expunged,** so an owner would have lost the warning that where the document came from may show the original. afe8c64f keeps it. A check of afe8c64f found two faults more. How serious each was didn't reach this description.

- **V1, mended in 10eef4d3.** Once the redacted archive was expunged, any other archive that held the file took the warning away, though nothing says any longer which archive was the original. Every file cut from the copy is now warned of.
- **V2, mended in 10eef4d3 in part.** Owners were warned needlessly of a file that the original held too. Where the original alone is expunged, a document of the same bytes cut from it now shows that. Once the copy is expunged the warning stays, since nothing tells which archive was the original. It also stays where only `arrivalsUntold` would say so: that names an original that gave way to its copy just as it names an archive that held the file.
- **An assertion was reversed.** The test of afe8c64f said that a file the original also held gives no warning once the redacted archive is expunged; it now expects one. The old value rested on the inference that V1 shows to be false.
- **A limit that remains,** now in the contract, read from `intake/capture`'s contract and not probed: where the expunged archive that a file was cut from had come in another way too, and not only as the team's copy, nothing is left to tell by, and the owner is not warned. It is owed by `intake/capture`.

**A blind check of 10eef4d3 and 793855f0 found one fault, a serious one: V1, mended in 00b3d302.** Where a redacted archive was itself made from another redacted copy, an owner was not warned that where the document came from may show the original, once one of the archives was expunged. It was real by both routes the checker gave.

- An archive now shows that the original held a file only where it wasn't itself the team's copy.
- The way back from the document now goes through copies of copies, at any depth.
- One new case in `preparing.cases.ts` expunges the original, then the first copy. It was not run on the old code; the checker's probe showed the fault there.

## Left open

What others owe is in `docs/engineering/slices/port/owed/p11-docket-signing.md`.

- **`slice/case-signing`:** an edition refused as `material_unlawful` must tell its owner the deletion's entry and file, or they can't let it in.
- **`intake/capture`:** a read, without sight, of the documents cut from an archive; a read of a document's bytes without sight; a read of redacted copies by the original, through copies of copies; and, once a redacted archive is expunged, which document was its original and whether an expunged archive was the team's copy.
- **`intake/capture`, `slice/publication`:** `publishedIn` is of a removed document's own bytes. Where a place carries only a copy made of a document, or only an archive that held it, and the record gave that up before, removing the same file brought in again tells no owner. The contract says so.
- **What travels in an export:** `docket-late`'s table `still` (case, edition or entry, ground and day, never which document) goes in every export, while `intake/capture` keeps its own list of such places for administrators. It was so before, for fewer places. A checker was asked to weigh it and found no fault.
- **`slice/publication`:** `foreseeEntry` doesn't say which documents an order names; nothing there tells by the case which findings a deleted edition had; `unlawfulOver` goes by the document alone.
- **`slice/docket`:** `MayPublish` doesn't say whether the file is the team's own copy, or cut from one.
- **The screens** don't yet say the `screen.docket.*` sentences that an owner must read before signing.
- A file carried for a stopped placing may be dropped while it is being placed again. A listing goes on; an order that carries it is refused, to be signed again.
- In a team's copy put back, the day since when a conflict is owed may be the day its lead was flagged.
- The phases of the packages whose feeds the consumers read were not looked up.

**For Bob:** no new question. His open `q5btd6cta`, `qgkh85mgh`, `q09zq0z3g` and `q483tkv5a` decide when this may merge.
https://claude.ai/code/session_018BhcefMbM8dpT36RhPBNiB


---
_Generated by [Claude Code](https://claude.ai/code)_
