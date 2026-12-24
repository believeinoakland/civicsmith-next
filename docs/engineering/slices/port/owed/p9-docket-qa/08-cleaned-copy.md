# Q8. The cleaned copy a docket entry carries (worker: documents)

**For:** the docket carries, of a document the team adds itself (an outcome's, a disclosure's, a court order's), what `slice/content` says travels: `carry(contents, ctx, [document], () => [])`, home details being the docket's own bar (`PrintedDetails`). Before signing: `photo_copy`, `cleaned_copy`, `whole` go; `waiting`, `unchecked`, `cannot`, `register_extract` bar. An entry states `originalSeal(...).fingerprint` where the file isn't the capture. While it is placed, in the call that signed it and in a consumer under the scheduler's context, bytes come by `readCopy`, and in the turn that commits `carriageLapsed(contents, [{ document, copy, container: null }], signedAt)` is asked.
**Never:** the original's bytes or plain digest in public; a placing that can't go on in the consumer.

Short answers, please (contract's words, or "not said"):
1. Does `readCopy` answer the scheduler's context?
2. `cleaned_copy` with `same: true`: may the bytes be read by `readCopy` with that digest, or only as the document's own file (`readForUse`)? In `carriageLapsed`, is its `copy` that digest or `null`?
3. `carriageLapsed` with `copy: null, container: null` for a document that is `whole` but was cut from an archive that may not travel: lapsed or not? And for one that is no longer seen or held?
4. Does `() => []` make `carry` write or make anything? Is it fit to be asked in a member's list read, 50 documents at a time?
5. A redacted copy (`HeldDocument.redacted`) of a member's PDF: `cleaned_copy` of the redacted file? One of a photo: `unchecked` until the copy itself is marked, or the original's marks?
6. `originalSeal`: synchronous; may it be called again inside another scope's open transaction once the seal is drawn? (I mean to call it before, and only once.)
7. Does anything have to be armed for a `waiting` member's document to be made, or does `content-copies` do it by itself once the document is in use?

## Answer

From the contracts of `slice/content`, `slice/publication`, `kernel/store` as they stand in the working tree; no `src/` or test read, nothing run. "Inferred" = my conclusion, promised by nobody. Ruling on qjf9jf3er as the asking agent reported it (B: the team's own member-supplied documents go cleaned, photos included; outsiders' go as sent); I haven't read the ruling itself.

**First, one thing that doesn't fit:** `carriageLapsed`'s `since` is "the instant it was **prepared**", not `signedAt`. It also catches a copy that changed and changed back since. Pass the instant the docket prepared or re-prepared the text it accepted; with `signedAt`, a change between that and the signing is missed.

1. **Not said.** `readCopy` takes any `CallContext`; its text names no class it refuses, and the scheduler's sight holds every project. Inferred: yes. Since "a placing that can't go on" rests on it, have one test of a carried copy go through the consumer, or raise it as a gap in content's contract.
2. **`readCopy` with that digest: inferred yes.** `cleaned_copy.copy` is the copy's digest, and `same` says "that the copy is the file itself"; no exception for `same` is stated, and none is promised to work either. `readForUse(…, null, …)` gives the same bytes, being the capture (digest = `HeldDocument.capture`), and is promised: for `same: true` it is the surer way.
   In `carriageLapsed`, `copy` is **that digest** (inferred from the type): `CarriageStated.copy` is "`null` for one carried whole", and this one is stated as a `cleaned_copy`. In the entry: `copy: { as: "cleaned_copy", copy, nothingToClean: true }`; "Only a cleaned copy with `nothingToClean` is the captured file itself", so the plain digest, `sealed: false`.
3. **Archive that may not travel, `container: null`: not lapsed on that account.** What lapses is one "whose archive **is stated** and may not travel now"; none is stated. (By the words; the exact case isn't named.)
   **No longer seen:** it "applies no sight", so it never tells. **No longer held: not said** by name. "Out of use; or of which it cannot be told" probably covers it (inferred). Don't rest on it: ask `documentFacts` in the same turn (`null` = gone; `limitedTo !== null` = limited, which `carriageLapsed` doesn't mention either).
4. **Makes nothing, by the words:** the one thing it is said to make is "A covered copy that is not made yet", and `[]` covers nothing. That it writes nothing at all is **not said**.
   **In a list read: allowed (up to 200), cost not said.** It is asynchronous and is "for the package that prepares a case". I would ask it only for rows still to be placed, or only in `readFiling` and `prepareEntry`.
   `[]` states "a member looked and there is nothing". With your own `PrintedDetails` bar in front that is harmless; without it, it would be a false statement.
5. **Redacted PDF of a member's PDF:** "a redacted copy [is] as what [it] came from", so it counts as member-supplied: `cleaned_copy` **of the redacted file**, a document of its own (`waiting` until made).
   **Redacted copy of a photo:** "Every picture file is a photo, however it came", so it is a photo itself. That the original's marks don't carry over is **not said**; inferred `unchecked` until the copy itself is marked, since a mark is put on one document.
6. **Synchronous: yes** (it returns an `Outcome`, no promise). **Inside another scope's open transaction: not said**, for a first or a later call; it takes no transaction, and draws its secret "the first time". Your plan, before the transaction and once, is the safe one. A document has one seal "for good", so a repeated call gives the same. It takes the call's context and can answer `document_unknown`: take it in the signer's call, and in the consumer use the fingerprint the signed entry states. Never let `secret` out: whoever has it and the original's digest "can also find what the copy covers".
7. **Nothing to arm.** `content-copies` "makes a cleaned copy of every document that needs one as soon as the document is in use, whether or not anybody relies on it". One whose failure may pass is tried "at most three times within an hour … and then once a day", so `waiting` can last days: show its `since`. For a photo it only finishes a copy whose mark's act was stopped: `unchecked` ends by a member's `markPhoto` alone.

### What should have been asked
- **`held` and `null`** are answers of `carry` too, missing from your two lists: `held` → `document_not_in_use`; `null` → not seen or no capture. `covered_copy` shouldn't come with `[]` (inferred).
- **The digest can go while a file is carried in parts:** a mark made meanwhile makes the copy anew, and copies "no row names" are removed. `readCopy` then says `copy_unknown`: stop the placing and ask for a new signature; never carry on with the new copy.
- **A `whole` document may have been fetched signed in** (ycvscw): `CopyTold.signedIn` still matters there.
- **An outsider's file never goes through `carry`:** choose by the filing's kind, not by the document, since the same document may be filed both ways.
