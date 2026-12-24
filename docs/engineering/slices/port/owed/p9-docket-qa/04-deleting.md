# Q4. Court orders and deleting for cause (worker: publication, after Q3)

**What must be delivered:** `OrderAsked`, `enterCourtOrder`, `DeletionAsked`, `beforeDeletion`, `DeletionTold`, `deleteForCause`, `PlacingShown.destroyed`, `OrderNotFitting`, `NothingCarried`, `AlreadyDeleted`, the item `StillPublishedCode`, `docketExpungedUnderHold` for a deletion (docket contract, by name). Canon: mtb4xp, t5w5rx, h8z6wy, 0dzqr5, 25dvvb, 3d7khy, 5qbxm3, 7jqj2r.
**For whom:** an owner, told everything before the act; other cases' owners are told only ground and day; members alone are told which files were given as unlawful. **Held:** what the owner asks; my rows; `Publication`.
Needs:
1. Build the entry of an order (whole edition, parts, `delete`, the end of an earlier order's hold) and of a deletion (edition, copy of an entry; ground order or unlawful); what of the unlawful digests goes in the signed text (never which).
2. Judge the ground before signing: does the named entry (of this case or another) stand as a court order that requires deletion of the edition, of something it carries, of the entry whose copy it is, or of that copy's material? Which call says so, which refusal, mapped to `order_not_fitting`.
3. Everything `DeletionTold` answers: the order's requirement and words; the edition's materials by digest less those not to come back; its findings, `touched` where one rests on such a file or its own words are ordered deleted; how many files go; which stay, where else each is carried (`FilePlace`), `cause`.
4. When the last of what a deletion removes is gone from the team's store (`destroyed`).
5. Which published editions and entries still carry given digests, later, at every reading of an item, and when they stop to.
6. Whether an order that withholds, or a deletion, changes what I read about earlier entries of mine (their copy, their text).
7. What stays readable of a deleted edition or a wholly withheld one, that I might leak through `subjectsOf`, `standingOf`, `docketDoor` or `publishedLane`.
**Must never happen:** more destroyed than was signed for; an owner not told that something stays; which file was unlawful, or another case, told to who may not know it.

## Answer

From `packages/slice/publication/contract.ts` unless another is named; "P:" quotes it. The steps of placing are Q3's.

**What doesn't fit in the question**

1. **The digests given as unlawful are in nothing the owner signs.** The ground signed is the bare `{ is: "unlawful_to_hold" }`, so the text is the same whichever files are named. What binds them is your own: `DeletionSeen` must be made over them, and so must knowing the same act again (`sentBefore`).
2. **Three different digests.** The fingerprint a case states of a document (`Material.sha256`) is no digest of a file where a copy travels: it is then sealed. `unlawful`, `placesCarrying` and `stays` go by files' digests; `whole.materials` and `OrderedPart.material` by fingerprints. The manifest's paths join them (need 3).
3. **`whereIs` is not the call,** though the comment on `appendDocketEntry` names it. It refuses with `file_withheld` and lists places since deleted. `placesCarrying` is: "for whoever is about to delete something".

### Need 1. The entries

**An order:** `{ kind: "court_order", shelf: "listed", captured: EntryCapture, order: CourtOrder, says }`, `edition` a number or `{ through }`.
- `{ effect: "remove" | "redact" | "seal" | "delete", parts: [OrderedPart, ...] }`. Of `delete`: "withholds them at once as the others do, and nothing more by itself: it is the ground on which an owner then deletes each edition it reaches, whole, by an entry for each".
- `{ effect: "unseal", order: number, parts: [...] | null }`, `null` for all of them. `order` is a bare number, so an order is ended only on the docket it stands on. "An edition deleted under an order is not brought back by its end."
- `OrderedPart`: `{ part: "edition" }` (each edition the entry concerns, whole); `{ part: "material", material }` (the fingerprint; reaches other editions and cases); `{ part: "file", edition, path }`; `{ part: "field", edition, at }` (a path such as `findings[0].claim`); `{ part: "entry", entry }` (this case's docket: "its text, its captured copy, and the reason it put on a stamp").
- A part that isn't there, "a file or a field of an edition the entry does not concern or that is deleted", or a part the earlier order doesn't hold: `order_unmatched`, with the detail's `part` its place.
- `says` must repeat nothing withheld: `words_under_order`, "the order it places itself included". It is matched only as the whole of a field, so the rest is the owner's to judge.

**A deletion of an edition:** `{ kind: "deletion", shelf: "listed", ground, reason }`, with `edition` the number deleted; one entry for each edition.
**Of an entry's copy:** `{ kind: "copy_deletion", shelf: "listed", entry, ground, reason }`.
**`ground`:** `{ is: "court_order", order: { case, entry } }` or `{ is: "unlawful_to_hold" }`. P: "It says that the edition was published, and never what in it was the cause." `reason` is public words nobody here judges: warn the owner not to say which file.

### Need 2. Judging the ground before signing

`foreseeEntry(publication, entry, signer)`, synchronous, storing nothing, judges it. P (`OrderUnmatched`): "Or the order a deletion rests on is none that stands now, requires deletion and reaches the edition, or the copy." So for the two deletion kinds `order_unmatched` → `order_not_fitting`. It already holds the rule that an order naming an earlier edition whole is no ground for one that repeats it. `already_deleted` passes as it is.
`entry_unknown` is ambiguous: "a grant, an order, an entry to take back, or one that carries a copy". So settle these first:
1. The order: `docketEntryAt(publication, order.case, order.entry)`. `case_unknown`, `entry_unknown`, or `kind !== "court_order"` → `order_not_fitting`. `kind` is given though the entry is withheld.
2. The copy: `docketEntryAt(publication, case, copyOf)`. `entry_unknown` stays so. No `captured`, or `carried: false` → `nothing_carried`; `copyDeleted !== null` → `already_deleted`. **Where an order withholds that entry, `says` is `{ withheld }` and can't tell**, which is the usual case, since an order to delete withholds at once. Take what it carried from your own row's text.
3. The unlawful digests: each must be the `sha256` of a file in the edition's manifest, or the copy's `captured.sha256`; else `nothing_carried`. Publication never sees them, so this is yours alone.

### Need 3. What `DeletionTold` answers

- **`order`**: from that entry's `body.order` and `body.says`, or your own row where it is withheld; `null` on the other ground. What of it still stands is told by `withheld` below, never by the entry, since an order may have been ended for some parts.
- **What the order requires deleted of this edition**: `publishedEdition(publication, ref).standing.withheld`, those with `by` the order named and `effect: "delete"`. Each is `{ part, at, effect, by }`: `part` as the order names it, `at` the path of the field **in this edition**, or `null` where it is "the whole edition, its text or a file of its case file".
- **The whole edition required**: a `part: "edition"`, or a `file` whose path is `caseFilePath({ is: "case_document" })` ("That of the signed text is the edition's whole text"). `materials` and `findings` are then empty.
- **The files**: `caseFileOf(publication, ref)` → `{ manifest, sha256, completeEdition, archives }`. `manifest.files` is `{ path, sha256, bytes, part }[]`, listed whatever is withheld. `readCaseFilePath(path)` gives the `CaseFileEntry`: `original`, `extracted_text`, `copy`, `material_signature`, `attestation`, `container` carry `material`, the fingerprint; `finding`, `finding_signature` carry the finding's key; `calculation_input` and `workbook` only their digest.
- **`whole.materials`**: `editionAsSigned(publication, ref).document.materials[].sha256`, less each with an unlawful file under it, each named by a `material` part, by a `file` path under it, or by an `at` within `materials[i]`. `editionAsSigned` answers whatever an order withholds and is "never for what a reader is shown"; telling an owner digests before the act is the use you have.
- **`whole.findings`**: the document's `findings[]` (`key`, `role`, ...), whose question is `chain[].inquiry` by `key`. `touched` is yours to work out; no call gives it. A finding rests on a fingerprint through its legs in `chain[].legs[]`: content (`version.capture`, `passages[].capture`); a standard, an occurrence or a connection (`heldIn`); a calculation (its inputs' `readFrom`, and `notCarried`); and an `inquiry` leg, which leads to another of the chain, to be followed to the end. Its own words are ordered deleted where an `at` stands within its `chain[i]` or `findings[i]`, or a `file` part names its text.
- **`stays`**: `placesCarrying(publication, digests)` → `{ file, at: FilePlace[] }[]`, in your order: "every place the published record carries it now, whatever a court order withholds, none where it stands nowhere: what an edition or an entry's copy deleted since carried is not among them, nor what is known by its fingerprint alone". Take out the edition or copy that goes; what is left of `at` is `stays`. So only these shapes come: `{ at, path }`, `{ at, archive }`, `{ docket, as: "entry" | "captured_copy" }`.
- **`cause`**: the digest is among the unlawful, or is a file of a material, or a file, the order names by itself.
- **`goes`**: the distinct digests with nothing left in `at`.
- **`underHold`**: `kernel/store`'s `askHold(store, { form: "whole" }, work)`; `null` where it can't tell. Publication's own record is of a hold that "stood in the team", so the whole store is the like question.

After the append of a deletion call `armCaseFiles(publication)`. P: "from the commit no read gives anything the edition said; what it held is destroyed after, by the consumer, so its caller then calls `armCaseFiles`."

### Need 4. `destroyed`

`destroyedAt(publication, { case, entry })` → `Instant | null`: "when the last of what it removes was destroyed, or `null` while something is left, and for any other entry. What another edition or entry carries is not what it removes." It is synchronous: ask at each reading of `placings`, and keep nothing.

### Need 5. Who still carries it, later

`placesCarrying` again at each reading, with the digests kept in `STILL`. It stops naming an edition or a copy from the commit of the entry that deletes it, not when the bytes are gone. A withheld edition is still named, rightly: it holds the bytes.
It goes by files' digests alone. A document published as a copy isn't found by its original's digest: `editionsNaming(publication, { id }, after, limit)` finds it. P: "A document that travels as a copy is named there by a sealed fingerprint and not by its digest, so whoever looks for a document asks by its id." It also gives editions that name the document by fingerprint alone and carry nothing, so for an expunged document ask both, and look at how it travels.

### Need 6. What becomes of your earlier entries

- **An order that names an `entry`**: `says` becomes `{ withheld: OrderRef }`; number, day, kind, digest, key and `publishedAt` stay, and its stamp's `reason` is `{ withheld }`.
- **An order on a field an entry quotes** (a `new_edition`'s sentence) reaches the quotation too. `PublishedEntry` has no form shown in part, so the whole entry reads as withheld.
- **An order on a material whose file is an entry's copy**: the file is refused by `readPublishedFile` (`file_withheld`).
- **A copy deleted**: `copyDeleted: { by, date }`; text, facts and signature stay.
- **An edition deleted**: its entries stand, with their copies, since a file a docket entry carries is not destroyed. They are not marked; `standing.deletedBy` says it.
- Your `filings` read from your own rows aren't touched by any of it: what is withheld in public is still in the team's record.

### Need 7. What could leak

| Op | Safe source | Never |
|---|---|---|
| `subjectsOf` | `publishedEdition().document`: `whole` gives `document`, `in_part` gives `facts` with a `Withholding` where each withheld field stood (test each office and name for one); `withheld` or `deleted` gives `[]` | `editionAsSigned` |
| `standingOf` | `docketOf`, entries whose `says` is not withheld | a grant from your rows whose entry is withheld |
| `docketDoor` | `editionsOf()[].edition`, all of them; subjects as above, of the newest | |
| `publishedLane` | an edition's number and days; an entry's number and `date` | the `kind` of a withheld entry (`PublishedEntry` still gives it), its `received`, a deleted edition's title |

- **`standing_withdrawn` withheld**: publication then tells the kind but not which grant. Your contract says "what one it withholds ended is ended", so the grant's number must come from your own row.
- **Six reads give what an order withholds** and "are never shown to a reader as they stand": `nextEdition`, `editionAsSigned`, `findingAt`, `editionsOfFinding`, `editionsNaming`, `restingDocuments`. `caseFileOf`'s paths and `signaturesOf` can tell it too; `foreseeEntry` and `placesCarrying` are internal.
- **The lane's gate** ("a case with a finding whose question, which the call may see") needs `editionsOfFinding`, which still counts withheld and deleted editions. Where the only edition with that finding is one of those, showing the case under it tells that the finding was in it.
- Of a deleted edition these stay readable: number, digest, key, project, days, display name and stamps with the ground.

### What stays your duty

Which files were unlawful goes to members alone: never in `reason`, in an item to another case's owners, or in `stays` read by anyone but the asking owner.

### What the contracts don't say

1. What `destroyedAt` answers where nothing was to be removed, as for a copy that another edition carries too. It may stay `null` for good, and `PlacingShown.destroyed` with it.
2. Whether `goes` counts the manifest, the archives and the signed texts beside `manifest.files`. The consumer destroys "every text and file the edition carried ..., its archives".
3. Whether an entry's `says` reads as withheld where only its copy's material is ordered withheld.
4. Whether a deletion of a copy under a hold is recorded by publication: `publishedRemovedUnderHold` gives "one for each edition" alone.
5. Which `edition` a `copy_deletion` states, where the entry concerns `{ through }`.
6. How an unlawful digest that is a `calculation_input`, a `workbook`, a finding's text or the case's own text bears on `materials`. No fingerprint stands in those paths.

### What should have been asked

- **What a deletion leaves of the edition's words.** A `new_edition` entry that quotes its statement of what changed stays readable, and so does what the next edition says of it in `previous` (title, claims, strengths). Under an order the words are withheld there; on the ground `unlawful_to_hold` nothing is. `DeletionTold` has no field to tell the owner.
- **`docketExpungedUnderHold` for a deletion.** Publication records nothing for you. Ask with `askHold` after `readyEntry`, and append and write `PLACED` inside its `work`, which "does not wait": `stands: true` → `in_place`, `null` → `unknown`, `false` → no row. It is one more wait after the key was asked.
- **One deletion, two feeds.** Publication's `publishedRemovedUnderHold` and yours both give the same edition's deletion, so whoever keeps the holds may tell the hold's placer twice.
- **`file_being_destroyed`.** While a deleted edition's files are being destroyed, any entry that would carry one of them is refused for a time; a listing in `docket-placing` waits and carries it again.
