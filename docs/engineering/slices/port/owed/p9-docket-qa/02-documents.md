# Q2. The documents a filing rests on (worker: documents)

**What must be delivered:** `FilingRests.document`, `FilingShown` (`document`, `grade`, `archived`, `found`), `PlacingBar` (every bar about the document), `DocumentUnknown`, `DocumentBarred`, `CopyWouldWait`, the copy an entry carries (`EntryCapture`), `restingReader`, the `docket-late` consumer's reading of documents gone, `DeletionTold.held`, and the item `StillHeldCode` in `DOCKET_ITEMS` (docket contract). Canon: 81qzj2, 72kdx3, yw3b6b, 877fx6, jp8djv, 8ja28f, 8z96g9, 3d7khy, 25dvvb, vkn739.
**For whom:** members, some of whom may not see a document limited to projects; for them a filing on it is not there at all. A document no longer held "is seen as that document last was". **Held:** a call context, a document id; handles `RecordHold`, `Capturing`, `Fetching`, `FileSafety`, `Sources`. Meaning scope.
Needs:
1. Does this call see this document, held or since expunged/purged? I mean `heldAndVisible` for a held one; for one gone, whatever says who saw it last. In reads of 200 rows, cheaply.
2. For a document: its file digest and size, media type; address captured at; grade letter (or null); its copy in a public archive (url and, if any, when), and how to know that no archive can hold one (a letter, an email); whether it was brought in by a watch or a sweep, by a member, or by the inbox.
3. In use or not (file safety verdict, safety hold, held out of use); limited to projects; no longer held. When the member files it, and again just before it is placed in public.
4. Whether what a person gave names a source nothing allows showing, or whose withdrawal waits in the inbox (bar `source_protected`): who gave it, consent to be shown, publicly. What is asked for a document captured from a public address?
5. The bytes, to be carried to the public record: whole when small, in parts when up to the store's largest; only through file safety; which digest is verified. What may I answer when they can't be read now (`FilesUnavailable`)?
6. Refusing the limiting of a document that a filing rests on (`RestingReader`): exact shape.
7. A feed of documents expunged with ground and day, read by position; and, given digests of files (some redacted copies made from an original, or originals whose copy was published), which documents of the record hold them or were made from them, and who is to be told of each (`holdersOf`).
8. Redacted copies of a document with class `home_address`: can I tell, for a document, that it is such a copy, or that one exists? What does capture offer for telephone numbers?
**Must never happen:** a limited, unscanned or withheld-source document's bytes, origin address or existence becomes public or is told to a member who may not see it.

## Answer

Read: contracts of `intake/capture`, `file-safety`, `sources`, `fetch`, `kernel/record`, and the items of `kernel/provenance`, `kernel/ops`, `kernel/authority`, `slice/publication`, `slice/content`, `slice/case-document` named below. Quoted text is the contracts'. "Inferred" marks what I conclude and no contract says.

### First: what doesn't fit in the question
- **`heldAndVisible` is not the best call for a page of rows.** It takes one id. `heldDocuments` (≤ 200 ids, one call) gives sight AND digest, size, address, letter, out-of-use, limited, redacted copy.
- **`attributionOf` can't be used by `docket-placing`.** It answers a member's session only; "for every other class of caller the document is unknown". In the consumer use `restsOf` (any class) with `withdrawalsWaiting` (no context).
- **`documentsGone` gives no digest of what went** (only `waits`, where a file still waits in the inbox). `docket-late` must get digests from what the docket and the published record hold (need 7).
- **`holdersOf` finds the same bytes only**, never "made from". The originals of published copies come from the edition's own materials (need 7).
- **"In use" in `heldAndVisible` and `heldFrom` is the safety verdict.** `setAside` and `state: "retired"` are other facts, and no `PlacingBar` names them.

### Need 1. Does this call see the document, held or gone

**Held: `intake/capture`**
```ts
heldDocuments(capturing, ctx: CallContext, documents: readonly Id<string>[]): readonly (HeldDocument | null)[]
```
"at most 200 documents, more being a defect that throws, and returns what `heldDocument` answers of each, in the order given, `null` for one it refuses." Dedupe ids and cut at 200. `null` = `document_unknown` = not held, or not seen: "the two answer alike".

One id, sight alone: `kernel/record`
```ts
heldAndVisible(hold: RecordHold, ctx, id): Outcome<HeldBundle | HeldRow, IdUnknown>   // "id_unknown"
HeldBundle = { held: "bundle"; type; project; inUse: boolean; heldFor: ForeignCode | UsesUnreadable | null }
```
`inUse`/`heldFor` are "judged each time they are read from the value", so sight alone costs nothing more. It accepts ANY id (another bundle, a row), so on its own it doesn't prove a member named a document; `heldDocuments` does.

**Gone.** Only for the rows `heldDocuments` answered `null`:
1. `purgedBundle(hold, id): boolean`. `true` → withhold the filing from every member: "That package withholds from every member whatever names a purged bundle … whoever could see the bundle before; only a read with no member behind it marks the reference as purged." It is `false` "alike for one held, one deleted and not purged, one expunged, and one never held".
2. `bundleHistory(hold, ctx, id, 0, 1): Outcome<{ …; deletion: DeletionEntry | null; restrictions; releases; expunged: readonly ExpungedEntry[]; next }, BundleUnknown>`. "a deleted bundle the context may see is answered, its versions expunged or not: a restricted bundle's history, after its deletion too, is seen only as the bundle was." `ok` with `deletion !== null` → gone, and this call could see it: show the filing, bar `document_gone`. `bundle_unknown` → the filing is not there (`filing_unknown`, in no count).

That `expungeDocument` leaves the bundle deleted with its deletion entry is inferred: capture says it removes the document's "history", and `expungeHistory` that "its deletion entry … its restriction and release, which still say who sees its history" stay. If `ok` comes with `deletion === null` and `expunged` not empty, treat it as gone too.

The builder's duty: page by filling (read on past hidden rows), never answer a short page or a count that tells of them. `documentFacts` and `wholeRestriction` apply **no sight**; never use them to decide what a member sees.

### Need 2. What is told of a document

From `HeldDocument` (exact fields): `document`, `capture: Sha256Hex | null`, `bytes: number | null`, `uncaptured: string | null`, `name`, `mediaType: string | null` ("each a statement"), `note` (a stranger's words), `address: string | null`, `addressCut: boolean`, `entered`, `state`, `setAside`, `weighing`, `grade: GradeNote`, `page`, `source`, `heldFrom: HeldFrom | null`, `limitedTo: readonly Id[] | null`, `cutFrom`, `servedWith`, `redactedFrom: InformationId | null`, `redacted: { withheld: {class, reason}[]; made; leftOut } | null`, `repeats`, `repeatedBy`.

- **Digest, size:** `capture`, `bytes`. Both `null` for a source cited and not captured (`recordUncaptured`): it has no copy, so nothing resting on it can carry one.
- **Address:** `address`. With `addressCut` it "says where the document came from and names no one document". For a file a member was given it is what they SAY it was published at. `null` → a stated `origin` is needed, else bar `origin_missing`.
- **Letter:** `grade.letter` (`ReceivedLetter`: never `"A"`). It is always there for a held document, so `FilingShown.grade` is `null` only where no document is seen or held. `gradeOf(capturing, ctx, document): Outcome<GradeNote, DocumentUnknown>` for one; "Never stored", so don't store it.
- **Archive copy:** `intake/fetch`
```ts
attestationsOf(fetching, ctx, capture: Sha256Hex): Outcome<Attestations, CaptureUnseen>   // "capture_unseen"
Attestations = { attempts: readonly AttestationAttempt[]; owed; noArchiveSave: NoArchiveSave | null; archiveSaveEnded; coAttested; signedReceipts; carried: readonly { container; attempts; coAttested }[] }
ArchiveCopyHeld = { kind: "archive_save"; outcome: "held"; service: string; copy: string; asked: "at_capture"|"later"|"day_end"; at: Instant }
```
  URL = `copy`, when = `at`. `attempts` is oldest first. For a file cut from an archive look in `carried[].attempts` too (nearest container first): that copy is the container's, not the file's. No batch form: ask it only for rows shown.
- **No archive can hold one:** `noArchiveSave`, a string code. Never possible: `"received" | "in_person" | "signed_in" | "address_cut" | "redacted" | "register_part"`. Has its copy elsewhere: `"from_archive"` (it IS an archive's), `"unpacked"`, `"with_page"` (the container's or page's save stands for it). Merely not asked: `"declined" | "team_off" | "team_turned_off"`: a member can still ask (`requestArchiveSave`), so the bar `archive_copy_missing` stands. `null` with `owed` containing `"archive_save"`: still coming, bar stands. A letter or an email reads `"received"`.
- **How it came** (`FoundBy`): `"sent"` and `"assistant"` are the docket's own knowledge (item; suggestion). Between `"member"` and `"watch"`:
```ts
arrivalsOf(capturing, document): readonly Arrived[]   // the first first; NO sight
Arrived = { at; by: Actor | null; came: "fetched"|"own_browser"|"given"|"in_person"|"pulled"|"with_page"|"unpacked"|"redacted"|"imported"|"register_part"|"cited"; from; signedIn: boolean | null }
broughtByMember(capturing, address: string, since: Instant): boolean   // no sight
```
  Any arrival whose `came` is `own_browser`, `given`, `in_person`, `pulled` or `cited` → `member`. For `fetched`, `by` does NOT tell a watch from a member (it is also "whom the fetch presented as"). Ask `broughtByMember(address, arrival.at)`: "nor is anything an assistant's run, a sweep, a watch, a named request or something followed brought in". See the gaps: an act "is dated when it was asked", so `at` of the arrival can miss it.

### Need 3. In use, limited, gone; at filing and before placing

| Bar | In a member's call | In `docket-placing` |
|---|---|---|
| `document_gone` | need 1 | `documentFacts(capturing, [id])[0] === null` |
| `document_limited` | `limitedTo !== null` (an EMPTY list is limited too: it names only projects the call sees) | `documentFacts(...)[0].limitedTo !== null` |
| `document_not_in_use` | `useOf` / `heldFrom !== null` | `useOf` |

```ts
documentFacts(capturing, ≤200 ids): readonly (DocumentFacts | null)[]
  // { document, name, address, addressCut, state, setAside, entered, limitedTo: readonly Id[] | null }  — NO sight
useOf(safety, ctx, document, file: Sha256Hex | null): Outcome<FileUse, "document_unknown" | "file_unknown">
  // { use: "released", since, by, releases } | { use: "held", why: HeldWhy, since, limit, next }
```
"a caller asks at each use and keeps no answer." `file: null` = the document's own capture; `file_unknown` = it holds no bytes. A hold and a missing verdict are both `use: "held"`; `why` is one of `awaiting_scan, scanner_absent, scanner_unreachable, signatures_absent, signatures_stale, scan_undecided, file_unreadable, file_altered, scan_hold, encrypted, unscannable, too_large`.

The scheduler's context "sees every project, hidden ones included" (`kernel/authority`), so in the consumer `document_unknown` means gone, and seeing it proves nothing about the signer.

Order just before the entry goes public: the asynchronous work first (bytes), then in ONE turn with no `await` before the commit: `documentFacts`, `useOf`, `restsOf`/`attributionOf`, `withdrawalsWaiting`. They return at once. File safety may withdraw a verdict between two parts, and the document may be limited while a big file is carried.

### Need 4. A source nothing allows showing (`source_protected`)

```ts
attributionOf(sources, ctx, document, audience: "team" | "public"): Outcome<Attribution, "document_unknown">   // member's session only
restsOf(sources, ctx, document, audience): Outcome<Rests, "document_unknown">   // any class, "tells of no source"
withdrawalsWaiting(sources, documents): readonly Id[]                           // no sight
Rests = "no_source" | "named" | "withheld" | "undetermined"
```
Ask with `"public"`. `restsOf` is enough for the bar in both places, and safer: the docket needs none of `Attribution`, whose sources' ids are "never to be published or told to its caller".

| `restsOf(…, "public")` | Bar for a statement, reaction, disclosure, outcome |
|---|---|
| `no_source` | none |
| `named` ("at least one of their sources may be named") | none |
| `withheld` | `source_protected` |
| `undetermined` ("it is to be treated as withheld") | `source_protected` |

And `source_protected` whenever `withdrawalsWaiting(sources, [id]).length > 0`, whatever `restsOf` says. A response is exempt from both (`PlacingBar`: "for anything but a response, which its author sent to be shown"). `attributionOf`'s contract says to ask both "last, in the turn in which the case becomes public: both answer at once and wait for nothing".

**From a public address:** nothing is asked of anyone. `no_source` is "one of them at least came from no person: the record or the member's own browser fetched it…". A given document later fetched from its public place becomes `no_source`, "and tells nothing of anyone who gave it as well": then no text here may say that it was also given.

**What to tell:** the one code `source_protected`, the same for withheld, undetermined and a waiting withdrawal ("Its caller tells only that one waits"). For `undetermined` the way out is `recordGiver`, by the member who brought it in. An item filed by `fileItem` has its giver "stated as an upload's giver is (`recordGiver`)", by the filing member.

### Need 5. The bytes, to the public record

Reading, `intake/file-safety` only:
```ts
readForUse(safety, ctx, document, file: Sha256Hex | null, range: { offset; length }): Promise<Outcome<{ bytes: Uint8Array; size: number }, "document_unknown" | "file_unknown" | "file_not_in_use" | RangeMalformed | "file_absent" | "files_unavailable", { why?: HeldWhy }>>
```
"a range past the end cut there"; "It asks at every range whether the file is still released." `objectForUse` is for a fleet worker, `captureReader` picks a document by digest: neither is for this.

Writing, `slice/publication`, under a `ClearedEntry` ("good only in the run that made it", so each firing clears again):
- small: `carryFile(publication, crossing, sha256, bytes)` → `true | "file_not_named" | "digest_mismatch" | "files_unavailable"`;
- large: `beginCarrying(publication, crossing, sha256)` → `FileUpload`, or `null` = held already; `carryPart(publication, upload, bytes)` → the next `FileUpload` | `part_malformed | upload_lost | files_unavailable`; `finishCarrying(publication, crossing, upload)` → `true | file_not_named | digest_mismatch | upload_lost | files_unavailable`; `abandonCarrying(publication, upload)`.
- Keep the `FileUpload` (plain JSON) after every part, unchanged, and take it up with `parseFileUpload` (`kernel/store`). The next offset is `upload.size`. "A part whose answer was lost is put again from the same upload."
- Parts: "all of one size, at least `FILE_PART_MIN` [5 MiB], save its last, which is no larger and never empty; and are at most 10,000". 8 MiB parts fit. `upload_lost` → begin again.

**Which digest:** `readForUse` promises no check of the bytes against a digest. `carryFile` and `finishCarrying` check them against the digest the signed entry states, which must be `HeldDocument.capture`. So `digest_mismatch` there means the stored bytes are not the captured ones: stop the placing, never retry with another digest.

The largest: `CAPTURE_LIMITS` by kind (`pdf, text, sheet, image, archive, other`); archives go to 500 MB (w55c14).

**`files_unavailable`:** "Nothing is known of the file: it is neither held nor absent on this answer", "the act may be made again".
- `placeEntry` and `enterCourtOrder` have it in `PlaceRefused`: answer it. For an order whose copy is carried, the owner may sign again without the copy.
- `docket-placing`: keep the placing under way, keep the upload, try at a later firing; never a stop, never a bar.
- `prepareEntry` doesn't have it in `PrepareRefused`, and needs no bytes: digest and size come from `HeldDocument`.

`file_absent`: the store has lost it. `file_not_in_use` or `document_unknown` in mid-carrying: the bar has appeared; stop, and `abandonCarrying`.

### Need 6. `RestingReader`
```ts
RestingReader = (documents: readonly Id<string>[], within: readonly Id<string>[], projects: readonly Id<string>[]) => readonly Id<string>[] | null
```
Answers "the ids of what of one package's own rests on any of them and is seen by somebody who sees none of those projects", or `null` "when that can't be told". "It is asked in the transaction that limits them, before they are limited, and awaits nothing; a throw reads as `null`. It judges no sight: capture names to the member only what they see." So: synchronous, own rows only, the `DFIL` ids of filings on one of `documents` not taken back, no filtering by the caller.

`documents` holds what `limitToProjects` limits, which includes "every file cut from it and every open redacted copy made from any of them" (inferred that all are passed). A filing is on a document that is still open, so by the docket's contract every member sees it: each one counts, whatever `within` says. `[]` = nothing rests. `null` or any id refuses with `rests_elsewhere`, said "alike whether the member sees what rests on it, doesn't, or it can't be told".

The root registers it: `registerRestingReader(capturing, "docket's package name", reader)`; `resting_reader_unexpected` if it is not in `CaptureStart.resting`. Published copies are `casesResting`'s (publication), not yours.

A document already limited when it was filed is never asked about here.

### Need 7. What went, and who still holds it

**A. The feed**
```ts
documentsGone(capturing, after: CaptureFeedPosition | null, limit): { gone: readonly { position; document: InformationId; ground: ExpungeGround; by: Actor; at: Instant; remains: { limitedTo; waits: Sha256Hex | null } | null }[]; next }
```
Oldest first; positions only increase, and are "read back only by the feed that gave it"; **no sight**. `ground.ground` is the word (`"unlawful_to_hold" | "confidential" | "court_order" | "lawful_demand"`); day = local day of `at`. Skip the confidential ground wholly ("only those who could see the removed document are told"). Never show `document`, `by` or `limitedTo`: the item gives ground and day, "nothing else of what was removed".

*Which published editions and entries still carry it* (`StillPublishedCode`), for each `document` gone on another ground:
1. `editionsNaming(publication, { id: document }, after, limit)`: "whoever looks for a document asks by its id", since one travelling as a copy is named by a sealed fingerprint.
2. For each, `editionAsSigned(publication, at)` → `document.materials.find(m => m.document === id)`: `sha256` (the plain digest only when `sealed` is false; an observation has no `sealed`) and, for `travels.as` `photo_copy | cleaned_copy | covered_copy`, `travels.copy`.
3. The docket's own rows: filings and placed entries on that document, with the digest each entry states.
4. `placesCarrying(publication, digests)`: every edition and entry carrying those bytes. Drop the places with `fingerprintOnly` (nothing is carried) and with `deletedBy`.

**B. Digests deleted here → documents of the record** (`StillHeldCode`, `DeletionTold.held`)
```ts
holdersOf(capturing, capture: Sha256Hex): readonly { document: InformationId; tell: HolderTold }[]    // NO sight
HolderTold = { member: Actor } | { ownersOf: readonly Id<string>[] } | "administrators"
```
1. `holdersOf(digest)` for the same bytes.
2. Copies: in the edition being deleted, read BEFORE it goes (`editionAsSigned` refuses a deleted one), the materials whose `travels.copy` is the digest → `material.document` is the original. For an entry's copy, the document of its filing or order.
3. A redacted copy that is a document itself: `HeldDocument.redactedFrom` of a holder → its original ("where the call may see that").
4. Whom to tell of an original: `holdersOf(<its own capture digest>)`, and take the row of that document.

`DeletionTold.held` = these, kept only where `heldDocuments(capturing, ctx, …)` is not `null` for the owner. That others may exist is said to everyone alike, never counted. For the items, keep document and tell in `STILL` in the act that deletes; ask `holdersOf` again at each reading, since `tell` changes (someone leaves, `handOver`). The item is seen only by who sees the document, as well as being addressed.

### Need 8. Redacted copies, home addresses, telephone numbers

- **Is this document such a copy?** `HeldDocument.redacted !== null`, and `redacted.withheld.some(w => w.class === "home_address")`. "told to whoever may see the copy". `redactedFrom` is its original only where the call sees that.
- **Does one exist of this document?** The op `redactionsOf({ document })` → `{ candidates, redactions, refused }`, by `call(ops, ctx, redactionsOf, …)`, **a member's session only**. An approved copy: `redactions[].approved?.document`, its classes in `removals[].class`. Unapproved ones are no document yet. A copy may be limited still (`approveRedaction`'s `copyTo: "as_original"`): judge it like any document.
- **Classes:** `"identity" | "home_address" | "contact" | "health" | "child" | "financial_account" | "security" | "privileged" | "confidential_source" | "other"`. **There is none for telephone numbers**; `contact` is the nearest, and the contract doesn't define it. `made: "by_member"` classes are the member's word, and a class says one was removed, never that all were.
- **Finding them is `slice/content`'s, not capture's**, and the docket already holds `contents`:
```ts
printedDetails(contents, ctx, document): Promise<Outcome<{ details: readonly PrintedDetail[]; readsStreets: boolean; unread: readonly {at; machineRead}[] }, "document_unknown" | "document_not_in_use" | "nothing_captured" | "files_unavailable" | "not_looked_through">>
PrintedDetail = { key: string; what: HomeDetail; words: string; stands: readonly { at; places }[] }
```
  It "goes by shape … and says nothing of whose it is … So some are missed, and a member looks." An aid to the member, never a verdict; a photo is answered unread.
- For a **response or statement** no redacted copy may stand in: "Only the submitter redacts its own material" (yq4kcs); the way is a receipt.

### What the contracts don't say
1. **Watch or member, for a `fetched` arrival.** No item says it of a document. `broughtByMember` dates an act "when it was asked", so an act asked before the arrival and answered later reads `false` for `since = arrival.at`; no contract gives the asking instant for a document. `kernel/provenance`'s `Fetch` states what directed a fetch, but the docket neither depends on it nor holds its handle. Also no item says whether the first arrival or any arrival decides.
2. **A document gone whose bytes an edition carries only under ANOTHER document's id**, with no edition or filing naming the gone one: no contract gives the digest any more, so it can't be found.
3. **The digest of an original the caller may not see** (B.4). `documentFacts` has none; `heldDocuments` applies the owner's sight. In the consumer the scheduler's sight should answer, but `heldDocument` is "Admitted to a member's session and to the assistant", and whether the function `heldDocuments` answers a scheduler's context isn't said. Same doubt for `attestationsOf`.
4. **An archive's copy that the document itself came from** (`noArchiveSave: "from_archive"`): whether its replay address serves as `archived` isn't said. `transportOf` gives `servedFrom` and `through.archive`.
5. **Which of several held archive copies to show,** and whether a container's or a page's counts as the document's own for the bar.
6. That `expungeDocument` leaves a deletion entry (need 1), and that `documents` given to a `RestingReader` include the cut files and copies (need 6).
7. `source_protected` for a **court order** or a **suggestion**: `DocumentBarred` covers an order "only of a copy that is to be carried"; whether a waiting withdrawal counts there isn't said.

### What should have been asked
1. **Hidden details in the bytes.** A docket copy is the captured file itself. k8jkfx: "a document a member supplied is carried as a copy cleaned of its hidden details. Every published photo … travels without its camera details". It is written of what a case relies on, "every published photo" more widely, and `EntryCapture` has no cleaned copy. A disclosure, an outcome or an order a member supplied would publish its author and camera data. `slice/content` has the copies (`carry`, `readCopy`). A search of docs/harvest/rulings and of the docket's contract and design page for it with the docket found nothing: **it looks like a question for Bob**, to be checked against harvest map §6 and the open questions first.
2. **A document fetched signed in** (ycvscw): "Before a document fetched signed in is shown outside the team, the member who approves the publication is told that it was fetched so and may hold a key to that session." `Arrived.signedIn` tells it (`null` = can't be told). `EntryTold` has no field for it (`stamps, reaches, final, otherLimited, persons, truncated`): the docket's contract lacks it.
3. **What `origin` gives away.** The default is the captured address. For a given file, that is the giver's or member's word; an address may itself carry a key. A `source_protected` document's address goes in no refusal or prepared text.
4. **A document retired or set aside** after filing: nothing bars it. Say so to the owner, or decide it is fine.
5. **Limited after filing:** `restingReader` stops the act, but a document ALREADY limited may be filed (`fileToDocket`), so `document_limited` must be judged at every reading, and `openToTeam` is what lifts it.
6. **A redacted copy that is filed:** its giver rests on the original's (`Rests`: "A file cut from an archive, a redacted copy … rest on what they came from"), so redacting never lifts `source_protected`.
7. **In a team's copy put back**, `documentsGone.remains` is `null` for removals made before, and nothing travels of confidential ones: `docket-late` must not read `null` as "nobody holds it".
