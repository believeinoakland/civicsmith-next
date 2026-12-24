# docket-signing, reading 3, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: yes (severity given: serious)
- File: packages/slice/docket-signing/src/deleting.ts:316-317 (against 222-230 and 285-307)
- Source: contract.ts DeletionTold (`stays`: "`cause` marks each such other copy ...: their owners are then told"; `held`) and DOCKET_SIGNING_ITEMS (the To-dos for what is still published and for what still holds a file marked `cause`); canon 3d7khy, 25dvvb

Which files are marked `cause` is worked out twice, and the two answers differ. Before the commit, `foretold` marks every published file of the documents concerned (`ofThem`, line 223). After the commit, whoever is told is found from `causes` plus `filesPublished(...)` asked anew (line 316). By then the deleted edition states nothing, so a file of the document that stood only there has dropped out, though the same bytes stand in public elsewhere as another document (or in an entry placed before its document was kept with it). `Meanwhile` keeps only `causes`, `documents` and `goes`.

Probe P1: edition 1 carries document D (original O, extracted text T). Another case's docket entry carries the same bytes O, filed as document D2. The owner gives T as unlawful. `beforeDeletion` answers `stays: [{file: O, at: that entry, cause: true}]`, which the contract says means its owners are then told. After `deleteForCause` no docket-5 item exists for that entry; the only item is docket-6 for D. D2, which holds the marked file O, is not in `held` and gets no docket-6 item either, because `holdersOf` is asked of `causes` alone (line 155).

## H2-2

- Marked serious by the checker: yes (severity given: serious)
- File: packages/slice/docket-signing/src/deleting.ts:153-162 (`holding`), used at 220 and 312
- Source: contract.ts DeletionTold `held` and DOCKET_SIGNING_ITEMS (each document that still holds a file marked `cause`, "or that its published copy was made from"); canon 3d7khy (whoever may act on a document that still holds the bytes is told), 25dvvb

Where the published file is a copy made of the document (every photo, every cleaned or covered copy), nobody else who holds the original's bytes is found. `holding` asks `holdersOf` only of the cause's digest, which is the made copy that no document of the record holds, and then adds the one document the edition or entry stated. It never asks who holds the bytes that copy was made from. The same applies to an original reached through a redacted copy (lines 158-160): it is added without the other holders of its bytes.

Probe P2: ann's photo D is published as a camera-less copy. bo holds the same photo as D2. `holdersOf(sha256(PHOTO))` answers both D and D2. The owner deletes the edition, giving the published copy as unlawful: `held` is [D] and the only docket-6 item is D's. bo's D2 is told to nobody, by the item or by `beforeDeletion`, though ann may see it. For a document published whole, the same act finds every holder. An archive that holds the photo is missed the same way.

## H2-3

- Marked serious by the checker: yes (severity given: serious)
- File: packages/slice/docket-signing/src/letting-in.ts:46-55 and 59-78
- Source: contract.ts letMaterialIn and NotRefused; slice/publication MaterialUnlawful ("a document ... or a file, that made an edition ... unlawful to hold")

`letMaterialIn` by a document answers `not_refused` ("Nothing deleted as unlawful to hold stands against that document") for a document that the published record does refuse as `material_unlawful`. `filesOf` looks only at the captured file and at a photo or cleaned copy. The published record refuses by any file an edition brings, including the extracted text, a covered copy's own file or text, and a container. The cause may be any of these, since `deletionSays` accepts the digest of any file of the edition.

Probe P3: an edition was deleted with document D's extracted text T as the cause. A second document, with other bytes and the same text T, is brought in a new case: `clearEdition` refuses `material_unlawful`, naming that deletion and T. `letMaterialIn {document: second}` by the owner answers `not_refused`. The way in that the contract offers ("by a document that is refused for it") therefore fails, and the answer is false.

## H2-4

- Marked serious by the checker: yes (severity given: serious)
- File: packages/slice/docket-signing/src/deleting.ts:116-118 and 220 (`documents`), 312-318
- Source: contract.ts StillHeldCode ("that a file it holds was deleted from what the team has published"), DeletionTold `held`, and DOCKET_SIGNING_ITEMS (only a document that holds a file marked `cause` or that its published copy was made from)

On an order's ground, every material the order names is put among the documents told of as still held, though no file of it was published. That is so for one that travels as `passages_only`, `fingerprint` or `register_extract`.

Probe P4: an edition states a standard as `passages_only`, a court order to delete names that material, and the edition is deleted. `stays` has no file marked `cause`, yet a docket-6 item `ordered_still_held` is raised for that document, and it is listed in `held`. The item's promise (`StillHeldCode`) and its words in edge/words say that a file of this document was deleted from what the team has published because a court ordered it. No file it holds ever was published, so the member is told something false.

## H2-5

- Marked serious by the checker: yes (severity given: serious)
- File: packages/slice/docket-signing/src/underway.ts:74-77 (`stopIn`; the column is at tables.ts:38)
- Source: canon d5kpaf (never the content), 2tmbhk; slice/docket StopsPlacing ("takes every word of the filing from what it holds"); the package's own CLAUDE.md

When a filing's words are expunged while its entry is under way, `stopIn` empties `keeps`, `entry_text` and `signature` but leaves `sha256`, the plain digest of the whole entry text, in the stopped row, which is never removed. That text holds the filing's words: the sender's name, the origin, a reaction's summary, a disclosure's words. Everything else in it is public or fixed (format, team, case, number, previous digest, date, edition, the document's digest). So an expunged name can be found by trying names until the digest fits, and such an entry was never public.

The package treats this same thing as forbidden for the visible-address reason (`askedDigest`, underway.ts:106-108: "it stays once that is expunged, and would let it be found by trying"; CLAUDE.md: "a plain digest over words that may be expunged is kept nowhere"). A stopped row has no use for the digest, since `sentBefore` skips stopped rows. Shown by the lines, not by a probe.

## H2-6

- Marked serious by the checker: no (severity given: defect)
- File: packages/slice/docket-signing/src/citations.ts:315-318, 334 and 93; items.ts:363
- Source: contract.ts DOCKET_SIGNING_ITEMS ("the same pair never raises a second"); canon kmjrr7 (told once), 07z04q

The same passage and the same newer copy raise a second notice once a later edition states the document sealed. The pair is known by the address as the edition writes it (`cited.address`), which rests on the fingerprint the edition states, and not by the record's own address, which `passage` already holds. A document that went whole in edition 1 and as a covered copy in edition 2 changes address, so `isTold` finds nothing and the item's key differs.

Probe P5: after edition 1 the owner had one `not_found` item. After edition 2 quoted the same passage of the same document as a covered copy, a second item came, with another key, for the same newer copy. The probe used other bytes to stand in for the sealed fingerprint.

## H2-7

- Marked serious by the checker: no (severity given: gap)
- File: packages/slice/docket-signing/src/items.ts:147-151 (`subjectOf`)
- Source: kernel/notice ItemSubject

Where an order withholds the newest edition's title (or that edition whole), every item of this package about the case gives the subject's title as `null`. kernel/notice defines `null` as "the thing has none" and says it never stands for a title that may not be seen. The contract here says nothing of what an item states then, and leaving the item out, as kernel/notice has it, would leave the owner untold. The two contracts need one answer. Read from the lines, not probed.
