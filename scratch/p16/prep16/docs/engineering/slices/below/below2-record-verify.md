# Wave 2, `kernel/record` and what rests on it: blind verification

Judged against the task's five changes, the four contracts, the canon entries they cite and the four standards. The packages' own tests were not run. "Probe" means a new case run in workerd against this code, from outside the repository. Paths are under `packages/`.

## Defects

**V1. After a deleted bundle's versions are expunged by name, its annotations can never be expunged.** `kernel/record/src/expunge.ts:74-75`.
- Naming every version of a deleted bundle is accepted and leaves its annotations and their answers. Asking then for `"every"` is refused `version_unknown`, because the refusal looks only at versions left. No other call removes them.
- Probe: annotate a note "the annotated secret", delete it, expunge its one version by name, then ask for `"every"`. The answer is `version_unknown`, and the text is still in `corpus__kernel_record__annotations`.
- Breaks: `expungeHistory` ("asked for every version, it removes the bundle's annotations and their answers too"), `kernel/record/contract.ts:1480`; 2tmbhk. The only test of a second expunging follows an `"every"`, so it does not show this.

**V2. A document whose restriction was released cannot have its provenance expunged by a member who may expunge its history.** `kernel/provenance/src/expunge.ts:42, 60-67`; `kernel/provenance/src/kernel.ts:103-117`.
- A row keeps the restriction it was written with. `seenBy` learns of a release only by reading the live document, and `expungeDocument` works only once the document is deleted. The release is then forgotten.
- Probe: a document restricted to Ann's project is released by Ann. While it is live, Bo is refused `document_live`, so he sees its rows. In one transaction Bo deletes it, `expungeHistory` succeeds, and `expungeDocument` answers `document_unheld`. The whole expunging is rolled back, or, if the caller goes on, the receipts stay.
- Breaks: `DocumentUnheld` ("no row of the document that the caller may see"); the record's promise that a release is never undone (`releaseRestriction`, jppjc8); 2tmbhk. The restriction test never releases before the deletion.

## Gaps

**V3. A replay flags a bundle that cited the source only after the cascade.** `kernel/record/src/cascade-feed.ts:86-94, 100-106`.
- `settled` leaves out a bundle created after the cascade, not one created before it and revised later to cite the source. The cascade itself would not have flagged it.
- Probe: a term with no edge; the cascade at +1 s; the term revised to cite the source at +2 s; the replay flags the term.
- Breaks: `replayCascade` ("as `cascade` would"; "nor is one created after the cascade was set off", `kernel/record/contract.ts:1760`), whose reason covers this case too; aef3q8 (only named causes set a flag). Compare the instant the edge was first held, or state the over-flagging in the contract. Untested.

**V4. Contracts says every answer leaves out what the call may not see, and `readContract` names a hidden amending document.** `substrate/contracts/src/reads.ts:43-59`; the claim is new at `substrate/contracts/src/bundle.ts:183-184` and `substrate/contracts/CLAUDE.md:19`.
- Probe: a second version amended by a document Bo may not see. Bo's `readContract` gives `amendedBy: "DOC-2026-0002"`, the hidden id, while `readFile` withholds the same file from him for that reason.
- The leak was there before, and the builder raised it (`sgc6q5`). What this change adds is a promise the code does not keep, and a use of `readOwnFile` outside its condition ("an owner whose answers leave out, name by name, what the call may not see").
- Breaks: jppjc8, p80hn5, `readOwnFile`'s contract. Withhold the name, or correct the comment and `CLAUDE.md`.

**V5. The contract does not say what a litigation hold does to an expunging.** `kernel/record/contract.ts:1483`; `kernel/provenance/contract.ts:598`.
- Both items say only that the caller "asks first whether a litigation hold covers" it. By 5qbxm3 a hold refuses the confidential ground alone; the other three proceed with the hold recorded on the act. Neither item cites 5qbxm3, says so, or takes or returns anything the hold could be recorded in.
- Breaks: 5qbxm3, 9vk4q9 (last sentence), jjnbmj. The recording itself needs `kernel/store`, whose tombstone has no place for it.

**V6. What stays when a container is expunged is untested, and the caller is not told of it.** `kernel/provenance/contract.ts:599`; `kernel/provenance/src/expunge.ts`.
- The receipts of files cut from the document repeat its hops and its giver's name. The contract says they stay until each file is expunged itself; no case in `expunge.cases.ts` captures an unpacked file. `DocumentExpunged` does not name those files, so an op that expunges a container for its giver's name reports success with the name still held.
- Breaks: 2tmbhk in effect; 2nzkzj (a contract promise with no test). Test it, and answer the documents left. Found by reading.

**V7. Two reads grow with the whole scope, not with the bundle.** Found by reading; not measured.
- `kernel/record/src/expunge.ts:130-139`: every `bundleHistory` call, at every page, reads every tombstone of every package in the scope to find one bundle's.
- `kernel/provenance/src/expunge.ts:82-86`: for each digest a document named, every parts row held is opened with `json_each`. A capture in many parts multiplies the two inside one transaction.
- One statement over all the digests would do for the second; the first needs a read of the store's by key.

**V8. The replay of a retirement in another scope is not shown by a test.** `kernel/record/contract.ts:1355-1357` (`RetirementCited`); `kernel/record/test/workers/cascades.cases.ts`.
- The promise is new: a citer in a project is flagged by the replay. The cases show that a retirement is in the feed and that a deletion and a `cascade` are replayed, never a retirement. Probe: it holds (the project's case is flagged).
- Breaks: 2nzkzj, gjgwft.

## Standard

**V9. Comments left unwrapped or overlong.** `kernel/provenance/contract.ts:434`; `kernel/record/contract.ts:118, 132, 755`; `kernel/record/src/cascade.ts:104, 106`; `kernel/record/src/reads.ts:179`; `kernel/record/src/tables.ts:290-291`; `substrate/contracts/src/start.ts:1`.
- Each runs past the 120 columns the rest of these files keep, where words were added to a wrapped comment. The formatter does not wrap comments. Breaks: vg78jc (one format).

## Looked for and not found
- A cascade replayed twice, or missed for a dependent in a project or another team-wide scope; a feed position given again.
- A flag, or `unreached`, naming a dependent out of the caller's sight.
- A newer document out of sight named or hinted at, or read while not released for use.
- An expunged text left in a table after `"every"`, or in a feed or a tombstone. An expunging through a project's hold also works (probe): its tombstone reads back in the history and reaches the projector.
- State kept between requests, a clock or randomness not passed in, direct SQL, old ids, `TODO`s. Every citation added carries its entry's title.
- A missing migration is not a finding: nothing is installed (`slices/BELOW.md`).
- `substrate/norms`' two cases on a newer capture are the builder's own open item, not repeated here.
