# Q7. A photo on a docket, without its camera details (worker: documents)

**Deliver:** k8jkfx says "Every published photo ... travels without its camera details". Where the document an entry carries (a disclosure's, an outcome's, an order's; and a response's or a statement's, which its sender alone may shorten, yq4kcs) is itself a photo, the public copy is to be one without camera details, if the public entry's format needs no change. Whether all member-supplied documents go as cleaned copies is asked of Bob; the choice of file stays in one function of mine, `copyToCarry(ctx, document)`, so that it can widen later.
**For whom:** the public; the owner before signing. **Held:** `Contents`, `Capturing`, `FileSafety`, an `EntryCapture` {sha256, ...} to state.
**I mean to:** ask `slice/content` for the document's cleaned copy (`carry`, `readCopy`), state THAT file's digest in `captured.sha256`, and carry its bytes.
Ask: the exact calls and types; is it awaited, may it be not ready (what then: which bar?), deterministic (the same bytes at prepare, at signing, in the consumer)? Does `EntryCapture`'s or `EntryBody`'s contract text make another digest than the capture's a false statement, or does any reader or check (publication, public-read by canon outline) compare it with the original? May a consumer with the scheduler's context read the copy, and through which safety? Does the owner have to be told? Which media count as "a photo"?
**Never:** the public entry says something false; an outsider's own response altered beyond camera details; a placing that can't be repeated.

## Answer

Read: `slice/content`, `slice/publication`, `found/images`, `intake/file-safety`, `slice/case-document`; canon k8jkfx, yq4kcs, pnfpzw, fdjans, wzpvt6, v61dms, jbyp51, 8rmqvz; the open question qjf9jf3er. "Inferred" is my conclusion, said by no contract.

### First: what doesn't fit
1. **With the format unchanged, the entry would say something false.** `EntryCapture` is "The captured copy of what an entry brings from outside the team: its digest; where it came from; the grade of its capture … `carried` says whether the copy itself is published with the entry, whole." A cleaned photo is no captured copy: `PhotoCopy` "is never a capture, and is never graded or cited". pnfpzw: "Every derived file says it is derived." A response or a statement has no field for words of the team's that could say so. **So your own condition ("if the public entry's format needs no change") isn't met.** Option B of qjf9jf3er says the same: "the entry says that it is a cleaned copy … the public entry's format gets one more field, which is cheapest to add now".
2. **`carry` gives no photo copy by itself.** It needs a member's standing mark on the photo: "no mark stands, so there is none". The consumer `content-copies` makes cleaned copies of members' documents by itself, but a photo's only after `markPhoto`.
3. **Content's copy isn't "camera details only".** It covers every area ANY member marked, for any case: "from all the marks that stand". For a response or a statement that breaks yq4kcs ("The team never redacts what others submit") whenever `PhotoCopy.covered` is `true`.
4. **Two settled rules pull apart for a response's photo:** k8jkfx "Every published photo … travels without its camera details"; yq4kcs "Only the submitter redacts its own material". And qjf9jf3er tells Bob: "This is not about what outsiders send: that is published as they sent it, and only they may leave anything out." If a response's photo is stripped, that question misinforms him. Settle it there, not in code.

### The calls (`slice/content`)
```ts
carry(contents, ctx, documents: readonly Id<string>[] /* ≤ CONTENT_PAGE_MAX = 200, more throws */, covers: (document) => readonly ToCover[] | null): Promise<readonly (Carried | null)[]>
readCopy(contents, ctx, document, copy: Sha256Hex, { offset, length }): Promise<Outcome<{ bytes; size }, "document_unknown" | DocumentNotInUse | "copy_unknown" | RangeMalformed | FileAbsent | FilesUnavailable>>
PhotoCopy = { digest: Sha256Hex; bytes: number; format: "jpeg" | "png"; width; height; covered: boolean; pixels: Sha256Hex }
```
`covers` "is asked of each document that is no photo", so for a photo it is not called; answer `null`. `carriageLapsed(contents, [{ document, copy, container: null }], since: Instant): readonly Id[]` is synchronous, no sight: the check for the turn that places.

| `carry` answers | Meaning | For the placing |
|---|---|---|
| `{as:"photo_copy", copy}` | made | carry it (see 3 above) |
| `{as:"unchecked", is:"photo"}` | no mark stands | **a new bar**: a member must look (`markPhoto`, `areas: []` = nothing to obscure) |
| `{as:"waiting", is:"photo"}` | still being made | passing; ask again. No existing bar says it |
| `{as:"cannot", is:"photo", why}` | none can be made | **a new bar**: another file of the same photo. An order goes with `carries: false` |
| `{as:"held", heldFrom}` | out of use | `document_not_in_use` |
| `null` | not seen, or no capture | `document_unknown` / no copy to carry |
| any other | no photo | the capture's own file, as now |

None of the present `PlacingBar` codes fits `unchecked`, `waiting` or `cannot`; `archive_copy_missing` and `document_not_in_use` would say something else than is so.

**Awaited:** yes, both. **Same bytes later?** A made copy is a kept file named by its digest, so the same while no mark changes. A mark made or withdrawn makes it "anew", and `content-copies` "removes the copies no row names": the old digest then reads `copy_unknown`. No contract promises that making it twice gives the same bytes. So:
- the digest comes from `carry` at prepare; at signing and before the commit ask again: another digest → `entry_differs`, prepare again (v61dms has the same for a case: "a mark changed after signing stops the publication, and the case is prepared and signed again");
- in the consumer never choose anew: read by the digest the signed entry states. `copy_unknown` → stop the placing (`PlacingStoppedCode`), `files_unavailable` → try later.

**Repeatable:** `carryFile`/`finishCarrying` check the bytes against the stated digest, so a wrong file can't go.

**In the consumer:** `readCopy` takes any `CallContext` and names no class it refuses, and the scheduler's sight holds every project; no contract says outright that it answers a scheduler (inferred yes: it is a function, and the ops beside it name their classes). Safety: "A document held out of use gives no text, no picture and no copy" → `document_not_in_use`. The copy has no verdict of its own; the original's governs. Never read it through `readForUse`: it isn't a file of the document there (`file_unknown`).

### Does anything compare the digest with the original's?
- **Publication: no check found.** `verifyDocketEntry` "judges form, never merit"; `filesOwed`: "An entry's one file is the captured copy it carries", by the stated digest. It never sees the record.
- **`casesResting` breaks quietly.** It finds "a docket entry whose captured copy is those bytes", given the ORIGINAL's digest. With another digest it finds none, so limiting that photo is no longer refused on its account. Your `restingReader` must answer for every document a placed entry carries a copy of, an order's or a listing's without a filing too, not only for filings.
- **`whereIs`** for the original's digest answers `file_unknown`: intended for cases ("the original of a photo … whose copy alone was published").
- **Your own `docket-late`, `beforeDeletion`, `held`** (Q2, need 7): a placed row must keep document id, original digest AND carried digest. `placesCarrying` knows only the carried one, `holdersOf` only the original's.
- **An outside sender** who compares the published file with the one they sent finds another file, with nothing in the entry to say why.
- **Never state the original's own digest beside the copy:** k8jkfx has it sealed for a case, "from which what was taken out could be found by trying"; "the plain one stands only where the copy left nothing out".
- **fdjans:** "A published rendering that is an image is verified by its pixels." An entry has no field for `pixels`.

### What strips camera details and nothing else
`found/images`: `stripMetadata(bytes: Uint8Array): Stripped | StripRefusal`, `Stripped = { ok: true; bytes; format: "jpeg"|"png"|"gif"|"webp"|"jp2"|"j2k"; changed: boolean }`. "stripped without re-encoding it: … the coded data, copied byte for byte; EXIF, XMP, IPTC, comments, colour profiles, thumbnails, second images and trailing bytes left behind; the orientation alone written back." The package is pure ("no storage, no clock"), so the same input gives the same bytes in one release; a later release could give others. `changed: false` → "the bytes equal the input's": the entry is then true as it stands, digest and all, with no format change. It takes the whole file in memory, from `readForUse`. Refusals: `not-a-strippable-format, photo-too-large, truncated-image-data, image-data-corrupt, animated-image, image-too-large`. It is a new dependency for the docket, and no member's mark is needed. It suits a response's photo better than content's copy, IF Bob wants those stripped.

### Which files are photos
Content's rule: "Every picture file is a photo, however it came", a fetched one too. Ask it, never the stated `mediaType`: `photoMarks` answers `not_a_photo` (a member's session only); `carry` answers with `is: "photo"` or `photo_copy`. A `PhotoCopy` is JPEG or PNG only, so other picture files come out `cannot`. A scanned letter or court order sent as a JPEG is a photo too: it will be the common case.

### Does the owner have to be told?
k8jkfx and jbyp51 have the public copy labelled: "Faces, plates and camera details removed for publication; the team holds the original". That is the reader's label, and the entry can't carry it today. For the owner, the `CopyTold` now in the docket's contract says the file "goes as the file stands": false for a cleaned one, so it needs a field or another sentence.

### What I would do
Build `copyToCarry(ctx, document)` to answer a digest, a size, a reader and `is: "capture" | "cleaned"`, and until Bob answers let it answer only `"capture"`. For a picture file meanwhile, either tell the owner (`CopyTold.supplied`, which exists; it says nothing of a FETCHED photo), or hold back the team's own photos whose details aren't shown to be gone. The second keeps k8jkfx; the first breaks its letter. When B is ruled, publication's `EntryCapture` gets its field first.

### What the contracts don't say
1. Whether k8jkfx's "every published photo" reaches the docket, and a response's photo in particular.
2. Whether `carry`/`readCopy` answer the scheduler's class (no refusal is stated).
3. Whether making a photo's copy again gives the same bytes.
4. Whether a photo on a docket must be CHECKED for faces and plates: wzpvt6 and jbyp51 speak of what "a case carries".

### What should have been asked
1. **Faces and number plates on a docket photo.** Same rules, more harm than camera details, and content's copy forces the answer, since it needs a mark.
2. **qjf9jf3er should be widened before Bob answers it** to photos, those in a response included: as it stands he is told that what outsiders send isn't touched, which k8jkfx's "every published photo" contradicts.
3. **Pictures inside documents:** k8jkfx also covers "every picture in a document a member supplied"; that goes with option B's cleaned copy, not with a photo rule.
