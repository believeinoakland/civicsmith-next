# Q3. Placing an entry in public (worker: publication)

**What must be delivered:** `prepareEntry`, `placeEntry`, `withdrawEditions`, `enterCourtOrder`, `placings`, consumer `docket-placing`, `EntryTold`, `Placed`, `FilingStands.placed/received.takenBackBy`, `standingOf`, `docketDoor.editions` (docket contract, by name; and rules 1, 3, 5, 6, 10 of its CLAUDE.md). Canon: x05w58, 8z96g9, 5zc3q9, 0dzqr5, 2dg6xp, km2fmf, 16eptb, p5p0rd, 18rb1g.
**For whom:** an owner of the case's project, in their own session, prepares, signs outside, and sends text and signature back; the public then reads it. **Held:** the context (for `docket-placing`: only the scheduler's), what was asked, the text, the armored signature, my own rows. The published scope is another scope than mine: I can't join its transaction.
How I mean to do it: `prepare(asked, day)` builds the `DocketEntry` from state, `writeDocketEntry`, `foreseeEntry` for what is told and refusals; on signing, prepare again and compare bytes; write a row `UNDER_WAY`; `verifyDocketEntry` → `clearEntry` → `filesOwed` → carry (whole up to 8 MiB in the call, in parts by the consumer) → `readyEntry` → `appendDocketEntry`; then my row `PLACED`. Stopped anywhere, the consumer goes on: it first asks whether the docket already has the entry.
Needs:
1. Every type I build, field by field: `DocketEntry`, `EntryBody` for each kind (response, reaction, statement?, receipt, new edition, disclosure, outcome, standing granted/withdrawn, taken back, withdrawal, court order, deletion), `EntryFrom`, `EntryCapture`, `EntryDay`, what an entry on "every edition through N" looks like; which kind each of my `FilingKind`s becomes, and what each needs (archive copy, grade null, no text shown and its reason).
2. The statement signed (`docketStatement`, `NS_DOCKET`) and the exact arguments.
3. Each step above: what its call takes, whether it awaits, what it refuses, which refusals the consumer may meet when it verifies with no member's context (`verifyDocketEntry` and `readyEntry` take the call's context: what may a consumer give? how does it re-judge key and ownership?), and how a resumed upload's state is kept.
4. Whether an entry of number N with this digest is on the docket already (after a stop between append and my row), and since when; reading one entry, all entries, withheld ones, what each says to a caller; entries taken back, by which; stamps.
5. What a second placing on the same docket meets (`EntryStale`), and what must be dropped of a file carried for an entry that will never be placed.
6. The case's project, its newest edition and whether that is withdrawn/deleted/withheld whole; all editions; the edition's statement of what changed.
7. What an entry on a case may still be when an order withholds or an edition is deleted: which of my entries are refused.
8. `DOCKET_ENTRY_MAX` and every other bound on an entry's fields, which my limits (`DOCKET_TEXT_MAX`) must fit in.
**Must never happen:** something public without an owner's signature over exactly that text; a second entry for one signing; an entry that is public while my record says it failed, for good; a member's name in public.

## Answer

All from `packages/slice/publication/contract.ts` unless another contract is named. "P:" quotes it.

**What doesn't fit in how you mean to do it**

1. **"Every edition through N" exists for two kinds alone**, `withdrawal` and `court_order`. Every other kind takes one edition's number, and the type refuses the rest.
2. **A whole file you carried can't be dropped.** P (`carryFile`): "The file is not public yet: nothing answers for it until the act itself is committed. It is never removed either, so its caller judges everything that this package cannot, a consent or a check of the record, before the first file." Only the parts of an unfinished upload can be dropped (`abandonCarrying`). So judge safety, limits, consent and home details before the first byte, not between carrying and append.
3. **"First ask whether the docket already has the entry" must come before `verifyDocketEntry`,** as you mean it to. `clearEntry` and `appendDocketEntry` accept an entry already placed with the same text, but `verifyDocketEntry` still refuses where the key was revoked or the owner left since. Ask again, in the same synchronous turn, before you write any "stopped" row.
4. A cleared entry doesn't outlive its run ("good only in the run that made it", also for verified and ready). Every consumer run starts again at `verifyDocketEntry`; only the `FileUpload` is kept.

### Need 1. The types

```ts
type DocketEntry = {
  format: DocketFormat;            // DOCKET_FORMAT, "civicsmith-docket/1"
  team: TeamSlug;                  // your TeamReader's; another or none: team_differs
  case: Id<"CASE">;
  entry: number;                   // from one: nextDocketEntry().entry
  previous: Sha256Hex | null;      // nextDocketEntry().previous; null for the first
  date: EntryDay;                  // "YYYY-MM-DD"
} & ( { edition: number | { through: number }; body: withdrawal | court_order }
    | { edition: number; body: every other kind } )
```
- `{ through }`: "every edition from the first `through` the newest, stated by its number". It must be `nextDocketEntry().newestEdition`, else `entry_stale`.
- `EntryFrom`: `{ who: "subject", name }`, `{ who: "holder", name, grant: number }` (the number of the granting entry), `{ who: "other", name }`.
- `EntryCapture`: `{ sha256, origin: string, grade: GradeLetter | null, archived: string | null, carried: boolean }`. `grade` is "`null` where the way it came earns none"; `archived` is "its copy in a public archive, or `null`"; `carried` "says whether the copy itself is published with the entry, whole". "An entry that brings nothing from outside has none": then `captured: null`, where the kind allows it.

| What you place | `body` (all `shelf: "listed"` but the reaction) |
|---|---|
| filing `response` | `{ kind: "response", from, received, captured }`, `carried: true` |
| filing `statement` | `{ kind: "statement", from, received, captured }`, `from` subject or holder only, `carried: true` |
| filing `reaction` | `{ kind: "reaction", shelf: "reactions", from, received, captured, summary }`, `carried: false`, `archived` a string, never null |
| filing `outcome` | `{ kind: "outcome", outcome: "success"\|"harm_addressed"\|"cure", on, says, captured \| null }` |
| filing `disclosure`, or asked `disclosure` | `{ kind: "disclosure", says, captured \| null }` |
| asked `receipt` | `{ kind: "receipt", from, received, reason }`. No `captured`: "It states no digest or origin of the reply either" |
| `new_edition` | `{ kind: "new_edition", newer, whatChanged: string[] }` |
| `standing_granted` / `standing_withdrawn` | `{ kind, holder, reason }` / `{ kind, grant, reason }` |
| `take_back` | `{ kind: "take_back", entry, reason }` |
| `withdrawal` | `{ kind: "withdrawal", reason }` |
| `court_order` | `{ kind: "court_order", captured, order: CourtOrder, says }`, `captured` required, `carried` the owner's choice |
| deletion | `deletion` or `copy_deletion`: see Q4 |

- `grade: null` is allowed in every capture. An archive copy is required of a reaction alone.
- `whatChanged` is the newer edition's `CaseDocument.statements.what_changed[i].text`, "sentence for sentence; in place of a sentence an order withholds stand the format's own words for that order", `orderedWords(by: OrderRef, format)` of `slice/case-document`. Read it from `publishedEdition(publication, { case, edition: newer }).document`: `whole` gives `document`; `in_part` gives `facts`, where a withheld field is replaced by its `Withholding` (`{ part, at, effect, by }`), which may stand at the sentence, its `text`, or higher; `withheld` gives no facts, so the count of sentences comes from `editionAsSigned` (internal, shown to nobody) and each is `orderedWords`. A wrong quotation is `quote_differs`.
- An entry taken back is never a withdrawal or an order, so its own `edition` is always one number; the same holds of a grant.

### Need 2. The statement signed

`found/signatures`: `NS_DOCKET: "bio-docket"`; `docketStatement(caseId: string, entry: number, sha: Sha256Hex): StatementBytes | MalformedField<"id" | "number" | "digest">`. On success it is `{ ok: true, bytes: Uint8Array }`: "`bio-docket <case id> <entry number> <sha>` and a newline". `EntryPrepared.statement` is a string, so decode the bytes as UTF-8, newline kept. `sha` is `sha256(text)` of `kernel/grammar`, over `writeDocketEntry(entry)`. `found/signatures` has its own `Sha256Hex` brand, so the types may need bridging. P (`SignedEntry`): "its armored signature, over `docketStatement` of the case, the entry's number and the text's digest, in `NS_DOCKET`".

### Need 3. The steps

| Call | Waits | Refuses with |
|---|---|---|
| `nextDocketEntry(publication, case)` → `{ entry, previous, newestEdition }` | no | `case_unknown` |
| `writeDocketEntry(entry)` → text | no | nothing stated |
| `foreseeEntry(publication, entry, signer)` → `{ stamps, reaches }` | no | `entry_malformed`, `team_differs`, `case_unknown`, every `EntryRefusal` |
| `verifyDocketEntry(publication, ctx, { text, signature }, signer)` | yes | `entry_malformed`, `team_differs`, `case_unknown`, `signature_refused`, `key_not_accepted`, `signer_not_owner`, `ForeignCode`; detail `at`, `why` |
| `clearEntry(publication, verified, delivered)` | no | `EntryRefusal`; detail `finding`, `file`, `at`, `part`, `order` |
| `filesOwed(cleared)` → `[{ sha256, as: "captured_copy" }]` or `[]` | no | nothing |
| `carryFile(publication, cleared, sha256, bytes)` | yes | `file_not_named`, `digest_mismatch`, `files_unavailable` |
| `beginCarrying(publication, cleared, sha256)` → `FileUpload`, or `null` if held already | yes | `file_not_named`, `files_unavailable` |
| `carryPart(publication, upload, bytes)` → the upload as it now stands | yes | `part_malformed`, `upload_lost`, `files_unavailable` |
| `finishCarrying(publication, cleared, upload)` | yes | `file_not_named`, `digest_mismatch`, `upload_lost`, `files_unavailable` |
| `readyEntry(publication, ctx, cleared)` | yes | `file_not_carried`, `key_not_accepted`, `files_unavailable`, `ForeignCode` |
| `appendDocketEntry(publication, ready)` → `{ entry, publishedAt, placed: "now" \| "before" }` | no | `EntryRefusal` |

`EntryRefusal` is `entry_stale`, `entry_misdated`, `edition_unknown`, `quote_differs`, `already_withdrawn`, `already_deleted`, `file_being_destroyed`, `entry_unknown`, `entry_final`, `order_unmatched`, `material_under_order`, `words_under_order`, `signer_not_owner`.

- **`delivered`** is `"by_signer"` always, in the consumer too: the docket contract says the session is "the signer's own always", and P says of it "It is the caller's word: an act may be committed in a later run than the one it was delivered in".
- **Order.** Verify and clear store nothing, so they may run before your `UNDER_WAY` row; the row must exist before the first `carryFile` or `beginCarrying`. `readyEntry` is the last wait: "The commit waits for nothing and so cannot ask the key: one revoked after this answer does not stop it." Then append and your `PLACED` row, with no `await` between.
- **The consumer's context.** Pass the scheduler's `ctx` as given, and the signer from your row as `signer`. The signer is a separate argument, so nothing is judged by whose context it is. The key is asked at verify and at ready ("accepted as the member's now"); ownership at verify, clear and append ("the project's owners included"), by the `ProjectReader` given at start. That the scheduler's class is let through rests on `kernel/credentials`' `keyStanding`: "Admitted to every class but the stranger's". That publication asks by that op is my inference; its contract doesn't say.
- **Refusals that aren't final.** Try again, don't stop: `files_unavailable`; `file_being_destroyed` ("The act is cleared again shortly, and carries it anew"); `file_not_carried` and `upload_lost` (begin the file again); `signature_refused` with `why: "not_judged"` ("says nothing of the signature"). All other `EntryRefusal`s, `key_not_accepted`, `team_differs` and other `signature_refused` stop it.
- **The upload.** `FileUpload` is "A plain JSON value: its owner keeps it between parts, in whichever run the next arrives, and gives it back through `parseFileUpload`, unchanged" (`kernel/store`; refuses `upload_malformed`). Keep the newest after each part. "A part whose answer was lost is put again from the same upload." Parts are "all of one size, at least `FILE_PART_MIN`" (5 MiB) "save its last, which is no larger and never empty", at most 10,000. An empty file goes by `carryFile`. `finishCarrying` on wrong bytes itself abandons the upload.

### Need 4. Is it on the docket already, and reading entries

`docketEntryAt(publication, case, N)`: refuses `case_unknown` or `entry_unknown`, else a `PublishedEntry`:
`{ entry, date, kind, sha256, key, publishedAt, delivered, takenBack: { by, date } | null, copyDeleted: { by, date } | null, says: { text, entry, signature } | { withheld: OrderRef } }`.
- `sha256` equal to your text's digest: it is public, since `publishedAt`; write `PLACED` with that instant. It is given though an order withholds the entry. Another digest: the number went to another entry, and yours can never be placed. `entry_unknown`: go on.
- `docketOf(publication, case, after, limit)`: pages oldest first, at most 200, position `null` for the start. A position from outside goes through `readPosition({ of: "docketOf", case }, text)`, else it throws.
- `takenBack.by` is your `takenBackBy`. None of these reads takes a caller: they answer all alike.
- Stamps are in `publishedEdition(...).standing.stamps` and `editionsOf(...)[i].standing.stamps`: `withdrawn` `{ entry, reason }`, `deleted` `{ entry, ground, reason }`, `ordered` `{ by, effect, parts, endedBy }`, each with `at`; `reason` may be `{ withheld: OrderRef }`.

### Need 5. A second placing, and what is dropped

`entry_stale`: "The entry's number is not the next, the digest it states is not the last entry's, or it concerns every edition through one that is no longer the newest: another entry or edition was published since. It is written and signed again." Any entry placed on the docket makes every other signed one stale, whatever its kind. A new edition stales only a `{ through }`. An order on another case's docket adds no entry here, so it doesn't stale yours, but may bring `material_under_order` or `words_under_order`. Sending the same text again is answered as it stands (`placed: "before"`).
Of a placing that will never be: `abandonCarrying(publication, upload)`, again until it accepts; one already gone is accepted. A file wholly held stays (point 2 above).

### Need 6. Project, editions, what changed

- Project: `publishedEdition(publication, { case, edition }).project`. Newest: `nextDocketEntry().newestEdition`.
- `editionsOf(publication, case)`: every edition oldest first, deleted ones included, `{ edition, sha256, publishedAt, standing }`; empty for a case not published.
- `standing`: `withdrawn: boolean`; `deletedBy: EntryRef | null`; `newest: number | null` (`null` when this is the newest); `withheld: Withholding[]`. Withheld whole is `publishedEdition().document.shown === "withheld"`. Deleted is `shown: "deleted"`, "said whatever an order withholds".

### Need 7. What an entry may still be under an order or a deletion

- `material_under_order`: "A document or observation the edition names, or a file the act would carry, is withheld by a court order that stands".
- `words_under_order`: "The act says again words that a court order withholds, the order it places itself included". Words match only where they are the whole of a field. So a `name`, `origin`, `reason` or `says` identical to a withheld field is refused.
- An edition already withdrawn, withheld whole or deleted is no refusal for an entry that concerns it: no code says so. Exceptions: `already_withdrawn` ("Every edition the withdrawal names"), `already_deleted`, and `order_unmatched` for "a file or a field of an edition ... that is deleted".
- `entry_final`: a withdrawal, a deletion, an order, a grant or its end, another taking back, or one already taken back can't be taken back.
- `entry_misdated`: the day is later than today anywhere on earth, earlier than the edition's publication day anywhere on earth, or `received` or `on` is after the entry's own day.

### Need 8. Bounds

`DOCKET_ENTRY_MAX: number` is "The most bytes an entry's text may hold". The contract gives no figure; use the constant. (The design page `docs/engineering/slices/contracts/publication.md`, no contract, recommends 64 KB.) No bound on any single field is stated. Your limits in one entry come to at most about 2,700 characters (name, origin, one reason or `says`), some 16 KB at JSON's worst of 6 bytes each, so only `whatChanged` and an order's `parts` can pass it. Measure the UTF-8 bytes of `writeDocketEntry(entry)` yourself and answer `entry_too_long`, since `foreseeEntry` says it only as `entry_malformed` with `at: null`.

### What stays your duty

Everything about people: publication judges "form, never merit". That no member is named; that a grant had not ended before `received`; safety, limits, consent and home details; who signed and by which session (canon 2dg6xp: publication keeps only the key and `delivered`).

### What the contracts don't say

1. Which `edition` a `new_edition` entry concerns (the newer, or the one before), and which a `copy_deletion` takes when the entry it names concerns `{ through }`.
2. What to quote where the newer edition is deleted: its text is held no more (`edition_deleted`), so an owed `new_edition` for it can't be written.
3. Which order's words stand where two orders withhold one sentence.
4. What a `ForeignCode` from verify or ready means, so whether to try again. My advice: try again, never stop.
5. `signer_not_owner` covers "or the project cannot be read" too; the two can't be told apart.
6. `EntryMalformed` is in neither `PrepareRefused` nor `PlaceRefused` of your contract. Judge an order's parts as arguments first, so that it can't arise but for length.
7. Your contract has `court_order` as a `FilingKind` and `place: "filing"` for "a filing, whole", but a filing of an order states no `CourtOrder`. It can only be placed by `OrderAsked` with its `filing`; no refusal is named for asking it by `placeEntry`.
8. Nothing removes a file carried whole for an entry never placed, and no read lists it. That matters if it later proves unlawful to hold.

### What should have been asked

- **`reaches`.** `foreseeEntry` always gives a list, which is only for "an order that withholds". `EntryTold.reaches: null` means it couldn't be worked out, so a listing answers `[]`, never `null`. An `unseal` foresees no reach: the owner isn't told which editions show again.
- **A subject whose name an order withholds.** `EntryFrom.name` equal to that field is `words_under_order`, so their response, which rule 4 says is owed, can't be listed under that name while the order stands.
- **The key is not judged before signing.** `foreseeEntry` judges form and refusals, not the key: an owner whose key isn't accepted learns it only on sending.
- **After append** nothing is to be armed, but for a deletion: `armCaseFiles`.
