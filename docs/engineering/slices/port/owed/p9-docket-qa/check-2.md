# Checker 2: from "what the docket owes" to the end of contract.ts, and the entry format in slice/publication

All by reading; no scratch test was run.

## Serious

### S1. The "still held" item names hidden projects to who may not see them
`packages/slice/docket/src/items.ts:407-433` (`held`), with `src/still.ts:93-98` (`stillOpen`).
State: a document limited to P1 and a hidden P2; whoever held it has left the team, so `holdersOf` (which "applies no sight") answers `{ownersOf: [P1, P2]}`. A file it holds is deleted here for cause, so a `STILL` row about the document exists.
Path: a member of P1 alone reads their items. `heldDocuments` answers the document (they see it by P1); `stillOpen` spreads `tell` unfiltered; `held` makes `addressed: [{to:"owners",project:P1},{to:"owners",project:P2}]`.
Happens: the member learns that the document is limited to P2 as well, and P2's id. Capture itself tells them only the projects they see (`HeldDocument.limitedTo`).
Breaks: yw3b6b; `kernel/notice`'s `ItemsRead` ("answered only where the caller may see everything it names"); the contract's own "seen only by who may see"; capture's `CAPTURE_ITEMS` states the rule for the same `HolderTold` ("naming to each caller only the projects they see") and `intake/sources` filters so (`notices.ts`, `addressedTo`).
Mend: filter `ownersOf` by the call's sight before it is put in `addressed`. When none is left, don't fall through to "administrators": that is false, and says there are others.

### S2. A court order that names a document leaves its other published form readable, and the owner isn't told
`packages/slice/docket/src/prepare.ts:306-332` (`orderSays` passes `order` through and tells nothing), `:516-528` (`told`); `packages/slice/publication/src/orders.ts:185-218` (material).
State: the subject's response R is a PDF with hidden details. It is on the docket as sent: `captured.sha256` = P, plain, `copy` null. A later edition cites R as evidence. R was supplied, so the edition states the sealed fingerprint F and carries a cleaned copy C (k8jkfx).
Path: an owner enters an order with part `{part:"material", material:F}`. `reachOf` looks for `captured_named = F OR captured_sha256 = F`; the entry's row holds P in both. The entry isn't reached and P isn't withheld. The other way too: naming P reaches the entry and not the edition, which is found by F alone.
Happens: the whole original stays readable on the public docket after the order (or its cleaned copy and quoted passages in the edition), while the entry says that the order was complied with. `EntryTold.reaches` lists only the editions reached; nothing says that the same document stands elsewhere. An order requiring deletion gives no ground for the entry's copy either (`requiresCopyDeletion` compares the file digest): `order_not_fitting`.
Breaks: t5w5rx ("in every other published edition that carries the same document ... and in the docket"); `enterCourtOrder`: "withheld ... wherever the published record has it".
Only the docket can join the two: `PLACED.document` and the edition's `materials[].document` are one id. `still.ts` `carrying` already joins them so for a removal. The plain/sealed split of supplied documents may be older than this branch; the docket's promise is this contract's.
Mend: as an order is prepared, work out by document id which other fingerprints and entries of the published record are the same document, and refuse, or tell the owner, until they are named too. Or have publication keep the link.

### S3. An order that names a document by the digest of the copy an entry carries withholds nothing the editions say of it
`packages/slice/publication/src/orders.ts:185-218` (this branch's change).
State: a supplied document is in an edition as fingerprint F, copy C, and on the docket as `captured.sha256` F, `copy.copy` C.
Path: part `{part:"material", material:C}`. `placed` finds the entry by `captured_sha256 = C`, so the part is accepted. But `named` asks `NAMINGS` for C, which holds the fingerprint F and never C, so `saidOfMaterial`, `givenFrom` and `sameWords` never run for the edition, and the files under F's folder other than C aren't added. F, from `captured_named`, is only added to `files`, after that work.
Happens: the entry and the file C are withheld and the edition is stamped as reached (`files` puts it in `all`, so `EntryTold.reaches` lists it); the passages quoted from the document, the sentences quoting it and what a calculation took from it stay readable. The owner is told that the edition is reached.
Breaks: `OrderedPart`'s promise as this branch extends it ("or ... by the digest of the file it carries too: every file of it; and in every signed text all that is said of it"); t5w5rx.
Mend: first turn C into every `captured_named` of the rows found, then do the whole search for each of these.

## Minor

### M1. Why a home address is left visible is asked for and then lost
`src/prepare.ts:257-261`, `src/placing.ts:70-73, 472-476, 309-326`. For a disclosure or an order that brings its document itself (no filing), `printed: {is:"left_visible", reason}` is required, goes into `told`, and is written nowhere: not in `Keeps`, not in `PLACED`, not in the entry. Afterwards nothing says that somebody looked, that an address was left, or why. vkn739 rests the exception on a member giving a reason. Nearest of the minors to serious. Mend: keep `printed` with the placing, its words in a table that can be expunged.

### M2. A newer copy waiting for its safety check is told of at once
`src/citations.ts:297-298`. `isUnread` lists `there_unread`, `there_being_read` and `not_in_use`. A newer copy not yet scanned answers `there_held` (`slice/content`'s `SurvivalUntold`: "held out of use"), which isn't there. So `docket-cited`, woken by the arrival, writes `CITED_TOLD` straight away; the owners get "It can't be told...", which vanishes once the copy is read and the passage stands. CLAUDE.md promises a week's waiting for a copy "still to be read". Mend: add `there_held`.

### M3. An order entered without its copy still links to a public copy of it
`src/prepare.ts:146-162`. `cameFrom` states `archived` whatever `carried` is. For an order that is sealed and entered with `carries:false`, the entry still gives the address of the web archive's copy, where one is held, and with it the captured address that the same function requires the owner to restate when it isn't for the public. `OrderAsked` promises "the copy's fingerprint, sealed, where it came from and its grade", no archive link. The owner can't leave it out. Mend: `archived: null` for an order not carried.

### M4. Any earlier day in a signed text is taken
`src/prepare.ts:561-570` (`dayIn`), `src/placing.ts:457`. A text whose date was altered to an earlier day, or that was prepared weeks ago, is compared with one made for that same day and so is never `entry_differs`; publication asks only that it isn't before the edition or what it lists. An entry may be dated before the one it follows. For `standing_withdrawn` the day decides who has standing (`filing.ts:411`), so a backdated ending takes the rights from responses that came before it was really placed (ta9082). Mend: no earlier than the last entry's day, and no more than a day or so back.

### M5. A photo whose printed address is covered by marks can't be stated truthfully
`src/prepare.ts:254-256`, `src/filing.ts:329-331`. A photo goes as a copy in which marked areas are covered. If the area shows a home address or a number, `covered` is read as `to_cover` (it is no redacted copy) and bars it; it passes only as `none`, which is false of the document and is then shown to the owner. Mend: admit `covered` for a photo copy whose areas are covered.

### M6. Owners of a case aren't told where the same bytes were removed under another document
`src/still.ts:130-150, 163`. D1 is expunged as unlawful; an edition carries the same bytes as D2. `documentsGone` gives `remains.waits` null where only documents hold them, so `carrying(D1)` finds nothing and no "still published" item is raised until D2 is expunged too; if D2's holder resolves their item, never. `DOCKET_ITEMS` promises one for each published edition that still carries what was removed. Mend: needs the digest, or the remaining holders, from capture's feed.

### M7. The queue passes over what couldn't be looked for
`src/items.ts:247-269`. `duePaged` answers `untold`; the producer drops it. An owner whose conflicts couldn't be read, or for whom no `LateDisclosures` is registered, has an empty queue and no word of it; only `docketOwes` says so. CLAUDE.md rule 7; 8ghvb1.

## The entry format: checked, no finding
- An entry in the older form (no `sealed`, no `copy`) under the same `civicsmith-docket/1` is `entry_malformed` to `readDocketEntry`, so to `slice/public-read`'s reader of pages and to `slice/import` (kept as refused, judged again at each reading). `entries` changed in its first migration. The documents say that nothing is installed (`docs/engineering/slices/below/*`), so no such entry exists; had one been published this would be serious.
- `slice/import` and `public-read` read by `readDocketEntry` alone and accept the new form; neither looks into `captured`. The case checker reads no entry.
- Form rules (sealed only beside another file; plain where the file itself goes) hold; `fileOf` is used for what is owed, held, served, deleted and exported; `casesResting` with the docket's `restingReader` covers sealed entries.
- `packages/app/plane` has no change in this diff.

## Unread
`suggest.ts` and `door.ts` beyond what my half calls; the tests beyond a few; the code of `slice/content`, `slice/contradiction` and `intake/capture` (contracts only, but for a grep of `there_held` in `slice/content`); four spots of other packages' code were read: `slice/publication`, `slice/import`'s docket.ts, `slice/public-read`'s pulled.ts, `intake/sources`' `addressedTo`.
