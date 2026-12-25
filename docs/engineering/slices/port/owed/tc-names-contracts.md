# `tc-names-contracts`: words that may name who gave something are locked with the source part

Harvest map §6 items 556 and 753; `5871np`, `j69h1r`, `m99y27`, `j3d8gp`. Bob answered `qs50tj6m6` on 25 December 2026, 17:34 UTC: "As recommended.", which is option 1. So these words leave in a complete copy, locked, and after a move they stay closed until a member who may read them opens their part. This page is on paper alone: nothing under `packages/` changes. Where it differs from an earlier page of this run, this one governs. [`tc-source-key.md`](tc-source-key.md) governs on the key by which sources are known.

## What it comes to

Four tables go from `never` to `leaves_locked`, their columns as they are. Two things more are kept, open, each with its migration: that a stranger sent a note with an arrival (`noted` of `intake/capture`, a new table), and whose giver the receipt of a file cut from an archive repeats (`giver_receipt`, a new column in `receipts` of `kernel/provenance`).

| Table | What it holds | Who sees a row |
|---|---|---|
| `givers` of `kernel/provenance` | the giver a member stated, or the knock's receipt; custody notes; what a member wrote of a record made or obtained in person | whoever sees the receipt (`receiptsOf`) |
| `note` of `intake/capture` | the words a stranger sent with a file | whoever sees the document |
| `account_words` of `intake/review` | an account's words, with the signature | whoever sees the document |
| `genuine_words` of `intake/sources` | who and what shows a document genuine, and why a member said so | whoever sees the document |

`intake/sources` offers an `OwnerLocked` already, and its fourth table joins that. The three others each offer one. `kernel/provenance` can, though it stands beneath every package of the intake: the types are those of `kernel/store` and `kernel/ops`, on which it rests already, and the root registers it. Its dependencies stay as they are.

**What a document says of these words, in a copy put back:**

| | Until a part that holds them is opened | After |
|---|---|---|
| a receipt | that somebody gave it, stated or unnamed (`GiverNotCarried`); that it was in hand (`InHandNotCarried`); that a member attests it | all of it |
| a stranger's note | that one was sent, and that its words aren't here (`NoteNotHere`) | the note |
| an account | that it was given, by whom, when and with which key | the words and the signature |
| what shows it genuine | that something does, by what kind of thing, by whom and when. A grade rests on that; a case asks for the words again | the words |

After a reduced copy the middle column holds for good. So whoever reads a document sees there that such words exist, as Bob was told and `j69h1r` says. Whether somebody's part holds them is told nowhere.

## What was decided

1. **Every member who reads such words is asked for a passphrase,** also one who may see nothing of a source. That is nearly every member of most teams. The rule "who is told what" of `intake/source-parts` stands otherwise: neither an administrator, nor whoever makes the copy, nor a log learns who chose, how many did, or that anything stayed out. Being asked now says less than before, since it no longer hints that somebody knows a source. *Tradeoff:* more members have to act; but one of them who chooses is enough for the words that all of them read.
2. **A row is whole or absent.** Whoever sees a receipt, a note, an account or a statement reads all of its words today, so every part that has one has the same.
3. **What two parts say of one row** is therefore the same. What is held here already stays, and the row counts as read.
4. **A row names what it belongs to by something that is never given twice.** The parts are made days after the other tables may have been read, and where a copy is put back a number may since have gone to something else: a receipt's `seq`, an account's `n`. So a giver goes by document and instant; an account by document, number, member and instant; a note by its arrival; a statement by its own id. A giver's row has its receipt's number besides, by which alone the files cut from it here are found (point 6). There a number can't mislead: one that was given again here was given to a receipt received here, whose giver stands here, so the files cut from it lack none.
5. **What was removed doesn't come back.** Each row rests on one that travels open (the receipt, the arrival, the account, the statement). Where that one isn't here, the words are passed over and count as read: counted as unread they would keep the part closed for good. So no part needs a mark of what was expunged there. An address cut here since comes back cut. For that a giver's row says only whether the name is the address the capture came at, and never states the address: `cutReceiptAddress` cuts it in the receipt, and in `givers` only where the name is that address, so a part that stated it would hold on to one that had been cut before the copy was completed.
6. **A file cut from an archive here, before the archive's giver came back,** gets the giver with it: its receipt repeats the archive's, and it has no row in any part. So it does where the archive was expunged or purged here in between, as `expungeDocument` promises of the files cut from a document. For that each file's receipt keeps the number of the one whose giver it repeats: the archive's it was cut from, or, where that one was itself cut from another here, the one that names. *Tradeoff:* one column more, which travels; it says no more than the number of the receipt it was cut from, which is there already.
7. **The order of the owners:** `intake/inbox`, `intake/sources`, `substrate/people`, as today, then `intake/capture`, `intake/review`, `kernel/provenance`. The new ones rest on nothing that is locked, so their order among themselves is only fixed, and says nothing.
8. **Opening a document to the team while its words are closed.** They would then come back for the whole team, and the member who opens it isn't told so. So `limitedDocuments` of `intake/withholding`, by which the act tells what it shows (`OpeningTells`), names the giver, the custody and the note also where the receipt, or the document, says that they aren't here. *Tradeoff:* after a reduced copy it names them too, though they never come.
9. **`OwnerLocked` gets `seesAny`.** `intake/source-parts` looks at every reading of a member's queue whether they may see something, whether or not a copy is taken, so that the time it takes tells nothing. Reading every giver of the record for that each time would slow everybody's queue. The three new owners stop at the first row found; the others may leave the field out, and `seen` is asked. *Tradeoff:* one field more in `kernel/store`.
10. **How long the parts become.** A row takes 300 to 500 bytes as a rule, so the shortest part, 4 MiB, holds about 10,000. Each of a giver, custody notes and an attestation may be 2,000 characters, and every file of an archive repeats its archive's. So an archive of 5,000 files with long notes can take the parts to the next length, 16 MiB, which 20 members make 320 MiB. *Alternative left:* a file's row could be left out where its archive's is in the same part. It is shorter, and with the number of point 6 the giver would come back; but a file whose archive its member may not see would need its row all the same.
11. **`part_page` of `intake/source-parts`** stays `never`, and `earlier_parts` stays in both lists. A class `complete_copy_only` isn't built, nor is `ofCompleteCopy`, and `TeamCopyKind` stays where it is.
12. **That a stranger sent a note travels open,** in a table of its own that holds the arrival and the document. Without it nobody could say after a move that there was one, since `note` comes empty. It is filled from `note` as it is made. *Alternative left:* a column in `arrival`: it can't be filled there, since on a new store that table is made before `note`. *Tradeoff:* a reduced copy tells too that a stranger sent a note with a document, and never what it says.
13. **A purge of one bundle counts as an expunging does.** `givers`, `note` and `account_words` are cleared by one, unlike the tables that left locked before, and a purge leaves no tombstone. So `kernel/store` tells how many purges changed a scope (`purgesSoFar`), and the three owners add it to their count: parts read before are made anew. *Tradeoff:* any purge of a bundle in the corpus does so, whether or not it took such words; it costs one more making.
14. **Whose words a member's own account relays stays open,** in `observed` of `slice/content`, though it may name who told the member something. [`w7-content-contracts.md`](w7-content-contracts.md) left that to this unit. It is evidence a member wrote for the team to read, and no document that somebody gave; somebody who asked not to be named isn't named there. Bob is asked whether he agrees (`q8mcrynqk`). *Tradeoff:* whoever gets hold of a copy, a reduced one too, can read the name.

## The items, before and after

Every other item of these contracts was read against this and stands. All are quoted as main has them, claude/tc-source-key (732) among it.

| Contract | Bytes now | After, about |
|---|---|---|
| `kernel/store` | 91,515 | 92,700 |
| `kernel/provenance` | 83,244 | 85,900 |
| `intake/capture` | 91,896 | 93,600 |
| `intake/review` | 67,942 | 68,700 |
| `intake/sources` | 90,299 | 90,400 |
| `intake/source-parts` | 24,533 | 25,300 |
| `intake/withholding` | 63,500 | 63,700 |
| `slice/export` | 88,433 | 88,900 |
| `slice/restore` | 33,953 | 34,100 |

None passes 100,000. The three that stand over 90,000 get only the words this needs, so none is cut for it.

### `kernel/store`

- `LeavesLocked`: "The table's rows are a source's: they leave in a complete copy alone, and there only locked, each member's part under a passphrase of their own." becomes "The table's rows are a source's, or words that may name whoever gave the team something: they leave in a complete copy alone, and there only locked, each member's part under a passphrase of their own."
- `LeavesLocked`: "While no complete copy is made, they leave in none." goes.
- `OwnerLocked`: "so that all that is locked is of one instant." becomes "so that all that is locked is of one instant. `seesAny`, where a package gives it, answers whether one of those rows says something beside its key, and stops at the first; it is for whoever asks no more than that, at each look."
- `OwnerLocked`: "`expungings` answers how many rows were ever expunged of these tables, by which it is known that what was read before is to be read anew." becomes "`expungings` answers how many rows were ever expunged of these tables, and, where a purge of one bundle clears rows of any, how many purges there were besides (`purgesSoFar`), by which it is known that what was read before is to be read anew."
- `OwnerLocked`: "What it puts back is seen by nobody who couldn't have seen it where it came from." becomes "What it puts back is seen by nobody who couldn't have seen it where it came from, unless a member's act here has shown its document to more members since."
- `OwnerLocked`, a field more, after `seen`:

  ```ts
  readonly seesAny?: (call: Call) => boolean;
  ```
- New, after `lastWholePurge`:

  ```ts
  /** Takes a package's handle and returns how many purges have changed the package's scope: each of the whole store, and
   *  each of one bundle that cleared a row of any table there, whosever. It only grows, so a package that kept what it
   *  read knows by it that some of that may have been cleared since. That the number changed says that something was
   *  purged, so it is told to nobody. */
  // canon:0c6kn6 — Purge
  export const purgesSoFar: (store: PackageStore) => number = purgesSoFarImpl;
  ```

### `kernel/provenance`

- `PROVENANCE_PACKAGE`: "its name, the corpus, its tables, and no id kind." becomes "its name, the corpus, its tables, and no id kind. The one table that may name whoever gave something leaves locked (`provenanceLocked`)."
- `PROVENANCE_READINGS`: "the first two never leave, and the acts leave for administrators only, as do" becomes "the first two leave only locked (`provenanceLocked`), and the acts for administrators only, as do"
- `InHandNotCarried`: "that it was, its custody notes having never left the copy it was received in, since they may name whoever gave it." becomes "that it was. Its custody notes may name whoever gave it, so they are not here until a part of that copy that holds them is opened (`provenanceLocked`), and after a reduced copy never."
- `Hop`: "and `null` where that never left the copy it was received in (`GiverNotCarried`)." becomes "and `null` where that is not here (`GiverNotCarried`)."
- `GiverNotCarried`: "Who, no export carries, so it is not known here and never will be." becomes "Who is not here until a part of that copy that holds it is opened (`provenanceLocked`), and after a reduced copy never; which of the two it will be can't be told."
- `Receipt`: "and the words of a member's attestation were not carried, and all else as it did." becomes "and the words of a member's attestation are not here, until a part that holds them is opened (`provenanceLocked`), and all else as it did."
- New:

  ```ts
  /** Takes provenance's handle, and returns what provenance offers of its table that leaves locked, for the composition
   *  root to register with `intake/source-parts`: of each receipt that the member may see, the giver or the knock's
   *  receipt, the custody notes, and what a member wrote of a record made or obtained in person. Whoever sees a receipt
   *  reads all of these, so every part that holds one holds the same of it. A row names its receipt by the document and
   *  the instant, since its number alone may be another receipt's where the copy is put back; and it says whether the
   *  giver is the address the capture came at, and never that address, which may be cut before the copy is completed. It
   *  answers nothing in a call that is neither a member's own nor for one who is away.
   *
   *  Put back, they stand with their receipt again, for whoever sees it here; and with that of each file cut from it here
   *  meanwhile, which had no giver to repeat, also where the archive itself was removed since. What is held here already
   *  stays as it is. A row that has neither here, since its document was removed or came in after the copy's tables were
   *  taken, is passed over, and is not counted as one that couldn't be read. A giver that is the address the capture came at and nothing more comes back cut where
   *  that address was cut here since (`cutReceiptAddress`). */
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  export const provenanceLocked: (provenance: Provenance) => OwnerLocked<CallContext> = provenanceLockedImpl;
  ```

### `intake/capture`

- `CAPTURE_PACKAGE`: "It goes in a complete copy, and in a reduced one is named with no rows; once that is put back such a note reads as `null`, and what is missing is told there." becomes "It leaves locked (`captureLocked`). That a stranger sent one with an arrival is kept beside it and travels in every copy, so in a copy put back a note whose words aren't here says so (`NoteNotHere`)."
- `ObservationNoted`: "and the note a stranger sent with them, shown as their words, `null` for none." becomes "and the note a stranger sent with them, shown as their words, or that its words aren't here (`NoteNotHere`), `null` for none."
- `DocumentSeen`: "the first note a stranger sent with it;" becomes "the first note a stranger sent with it, or that its words aren't here (`NoteNotHere`), `null` for none;"
- In both types, the field `readonly note: string | null;` becomes:

  ```ts
  readonly note: string | NoteNotHere | null;
  ```
- New, before `ObservationNoted`:

  ```ts
  /** That a stranger sent a note, whose words are not here: in a team's copy put back, until a part that holds them is
   *  opened (`captureLocked`), and after a reduced copy for good. Which of the two it will be can't be told. */
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  export type NoteNotHere = { readonly words: null };
  ```
- New:

  ```ts
  /** Takes the handle, and returns what capture offers of its table that leaves locked, for the composition root to
   *  register with `intake/source-parts`: the words a stranger sent with each arrival of a document that the member may
   *  see. Put back, they stand with their arrival again, for whoever sees the document here; those of an arrival that
   *  isn't here are passed over. */
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  export const captureLocked: (capturing: Capturing) => OwnerLocked<CallContext> = captureLockedImpl;
  ```

### `intake/review`

- `REVIEW_PACKAGE`: "it goes in a complete copy, and in a reduced one is named with no rows, while that the account was given, by whom, with which key and when, goes in both." becomes "it leaves locked (`reviewLocked`), while that the account was given, by whom, with which key and when, goes in either kind of copy."
- `CaptureAccount`: "The words and the signature are `null` where a reduced copy of the team's record, put back since, left them behind." becomes "In a team's copy put back the words and the signature are `null` until a part that holds them is opened (`reviewLocked`), and after a reduced copy for good."
- New:

  ```ts
  /** Takes the handle, and returns what this package offers of its table that leaves locked, for the composition root to
   *  register with `intake/source-parts`: the words and the signature of each account of a capture (`captureAccounts`)
   *  whose document the member may see. Put back, they stand with their account again, for whoever sees the document
   *  here; those of an account that isn't here are passed over. */
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  export const reviewLocked: (reviewing: Reviewing) => OwnerLocked<CallContext> = reviewLockedImpl;
  ```

### `intake/sources`

- The rule "a copy put back": "so does that a document was shown genuine, by what, by whom and when, whose words stay behind. Until a complete copy is made, by `slice/export`, every copy put back reads as after a reduced one." becomes "so does that a document was shown genuine, by what, by whom and when. The words that say how leave locked too, in the part of each member who may see the document."
- `SOURCES_PACKAGE`: "What is held of a source leaves locked (rule: a copy put back)," becomes "What is held of a source, and the words that show a document genuine with why a member said so, leave locked (rule: a copy put back),"
- `SOURCES_PACKAGE`: "and since when each Civicsmith held the record; the words that show it genuine, and why a member said so, stay behind in every copy." becomes "and since when each Civicsmith held the record."
- `sourcesLocked`: "and each question put to the source (`askConsent`) about what they see;" becomes "and each question put to the source (`askConsent`) about what they see; the words of each statement of what shows a document genuine that they may see;"
- `GenuineKept`: "or, in a team's copy put back, which left the words behind, by what kind of thing alone (rule: a copy put back). A case says how a document was shown genuine, so one whose words stayed behind is stated again by a member before a case relies on it." becomes "or, in a team's copy put back, by what kind of thing alone, until a part that holds the words is opened, and after a reduced copy for good (rule: a copy put back). A case says how a document was shown genuine, so one without its words is stated again by a member before a case relies on it."
- `GenuineStated`: "and is `null` where it stayed behind with the words (`GenuineKept`)." becomes "and is `null` where the words aren't here (`GenuineKept`)."

### `intake/source-parts`

- The head: "It has what is held of sources locked, each member's part under a passphrase of their own," becomes "It has what is held of sources locked, and the words that may name whoever gave the team something, each member's part under a passphrase of their own,"
- The rule "a member's part": "It holds what that member could see of any source as the parts were made, as each owner answers it for them, and says nothing of what it leaves out." becomes "It holds what that member could see, as the parts were made, of all that leaves locked, as each owner answers it for them: what is held of any source, and the words that may name whoever gave the team something, which everybody who sees their document reads. It says nothing of what it leaves out."
- The rule "how long a part is": "that would hold all that is held of sources, everything once," becomes "that would hold all that leaves locked, everything once,"
- The rule "who is told what": "Each member who may see something of a source is told in their own session" becomes "Each member who may see something that leaves locked is told in their own session"
- The rule "who is told what": "that it stayed out, and never what." becomes "that it stayed out, and never what. That is nearly every member, since whoever sees a document with such words is one: so that somebody is asked for a passphrase says nothing of whether they know a source."
- The rule "the states of a copy's parts": "where something held of a source was expunged since they were read;" becomes "where something that leaves locked was expunged, or a purge of one bundle may have cleared some, since they were read;"
- `CopyNotAsked`: "or the caller may see nothing of a source; the two answer alike." becomes "or the caller may see nothing that leaves locked; the two answer alike."
- `partsAsked`: "none to a member who may see nothing of a source, as though none were asked for" becomes "none to a member who may see nothing that leaves locked, as though none were asked for"
- `lockMyPart`: "Admitted to a session of a member who may see something of a source." becomes "Admitted to a session of a member who may see something that leaves locked."
- `partsMade`: "a copy completed so holds nothing that had been expunged by then." becomes "a copy completed so holds nothing that had been expunged, or cleared by a purge, by then."
- `registerLockedOwner`: "`intake/inbox`, then `intake/sources`, then `substrate/people`. What a part holds is put back in that order, so that each finds what it rests on." becomes "`intake/inbox`, then `intake/sources`, then `substrate/people`, whose rows are put back in that order, so that each finds what it rests on; then `intake/capture`, `intake/review` and `kernel/provenance`, whose words rest on nothing that is locked."
- `SOURCE_PARTS_ITEMS`: "to each member who may see something of a source and hasn't chosen" becomes "to each member who may see something that leaves locked and hasn't chosen"

### `intake/withholding`

- `OpeningTells`, at `giver`: "who or where it came from, as the member stated it;" becomes "who or where it came from, as the member stated it; told too where that isn't here, in a team's copy put back, since an opened part may bring it (`GiverNotCarried` of `kernel/provenance`), and so of `custody` and `note`;"

### `slice/export`

- The head: "a reduced one, without a source's records; or a complete one, which an administrator signed for and which holds them locked," becomes "a reduced one, without a source's records or the words that may name who gave something; or a complete one, which an administrator signed for and which holds both locked,"
- `LacksCode`: "who a source is and all that is held of them (`sources`), or whatever of it nobody who may see it locked in time (`sources_unlocked`), which is said of every complete copy, whether or not anything did stay out; the words that members may read and that may name who gave something (`giver_words`);" becomes "who a source is and all that is held of them (`sources`); the words that members may read and that may name who gave something (`giver_words`); of a complete copy, instead of these two, whatever of either nobody who may see it locked in time (`sources_unlocked`), which is said of every one, whether or not anything did stay out;"
- `TeamCopyKind`: "which an administrator signs for and which holds a source's records, locked;" becomes "which an administrator signs for and which holds a source's records, and the words that may name who gave something, locked;"
- `beginExport`: "and members who may see something of a source are told," becomes "and members who may see something that leaves locked are told,"
- `completeExport`: "So a copy completed holds nothing of a source that had been expunged by then." becomes "So a copy completed holds nothing in its parts that had been expunged, or cleared by a purge, by then."
- What an item about an export begun says: "that something of a source may stay out of it and that files waiting in the inbox do." becomes "that something of a source, or of the words that may name who gave something, may stay out of it and that files waiting in the inbox do."

### `slice/restore`

- The head: "A complete copy brings what is held of sources too, locked," becomes "A complete copy brings what is held of sources too, and the words that may name who gave something, locked,"
- `NotCarried`: "or they are a source's, which leave only in a complete copy, and there locked:" becomes "or they are a source's, or words that may name who gave something, which leave only in a complete copy, and there locked:"

## Met

On paper, for the units below to make true:

- `kernel/provenance`, `intake/capture`, `intake/review`, `intake/sources`: the rows that waited for `qs50tj6m6` in [`p16-copies-declared.md`](p16-copies-declared.md), [`p16-store-copies.md`](p16-store-copies.md) and [`w5-sources.md`](w5-sources.md).
- `kernel/store`: the class for them, of [`p16-store-copies.md`](p16-store-copies.md): `leaves_locked`, and no new one. What [`w5-sources-contracts.md`](w5-sources-contracts.md) writes of `complete_copy_only` falls away, at `kernel/store` and at `kernel/provenance`.
- `intake/source-parts`, `kernel/store`, `slice/export`: of [`w5-source-parts.md`](w5-source-parts.md), everything "with the class `complete_copy_only`" falls away. `part_page` keeps its class.

## Owes

Two units, one after the other, before claude/tc-program. `main` is whole after each: a table that leaves locked must have its owner registered in the same pull request, since `app/plane` holds `sourcesUnready` empty.

**claude/tc-names-beneath,** four packages:

- `kernel/store`: the words, the field `seesAny`, and `purgesSoFar`, which counts the rows of the scope's own list of purges.
- `kernel/provenance`: `GIVERS` takes `leaves_locked`, and `provenanceLocked` is written.
  - `seen`: the rows of `givers` whose receipt the call may see, by the reading that `receiptsOf` uses; none in a call that isn't of the interface's class with a session or `away`. A row: `document`, `at`, `receipt` (its number), `is_address` (whether the name is the address the capture came at and nothing more, by `isSameAddress`), `name`, `custody`, `attested`; its key is the document and the instant, with a space between.
  - `giver_receipt`, a new column of `receipts` with an index, by a migration that leaves it `null` in the rows there are: as a file cut from an archive is recorded, its container's own, or the container's number where that has none; `null` for every other receipt. A row written before needs none, since each such file has a row of its own in the parts.
  - `putBack`: finds the receipt by document and instant, and beside it each receipt whose `giver_receipt` is the row's number and whose `cut_from` names the row's document, whether or not the archive is here. To each it puts back only what that receipt says is withheld, under its number here, and only where it has no row. Where `is_address` holds and the name isn't the address that this receipt states now (`cameAt`), the name becomes that address.
  - `expungings`: how many tombstones its table has left (`tombstones` of `kernel/store`), which counts a giver cut with its address too, and `purgesSoFar`. *Tradeoff:* it reads through all of the scope's tombstones, but only as parts are made and settled, and needs no counter.
  - Its `CLAUDE.md`, "Export classes", says what holds. Two notices are open, `n317q9hgw` (`j69h1r`) and `nzc2vycb5` (`xvmk0h`): this closes both.
- `intake/source-parts`: the words, and `seesSomething` asks `seesAny` where an owner has it.
- `app/plane`: registers `provenanceLocked(provenance)` after `peopleLocked(people)`.
- *Cases:* the one of `kernel/provenance` that a table whose rows travel has a reading leaves out what leaves locked; that of a copy put back whose giver "never left" says in its name that it isn't here. One new: the givers, notes and attestations of a part come back, for whoever sees the receipt and for a file cut from it here meanwhile, a second time changing nothing; that file's comes back too where the archive was expunged here first; and one whose document was expunged here, or whose address was cut, comes back not at all, or cut. And in `kernel/store`, in the case that has a bundle purged: the count grows by one.

**claude/tc-names-intake,** seven packages:

- `intake/capture`: `NOTE` takes `leaves_locked`, and its comment no longer says that there is no class for it. A row: `arrival` (its key), `document`, `words`. It is put back where that arrival of that document is here and has no note.
  - `NOTED`, a new table: `arrival` (its key) and `document`, exported, cleared by a purge and removed with its document as `NOTE` is; it stands after `NOTE` in the list of tables, and its first migration fills it from there. `fileDocument` writes to it with the note. `CAPTURE_READINGS` states that its rows name nothing.
  - `documentsSeen` and `observationsOf` answer `NoteNotHere` for an arrival that is in `NOTED` and not in `NOTE`.
- `intake/review`: `ACCOUNT_WORDS` takes `leaves_locked`. A row: `document` and `n` (its key), `by_actor`, `at`, `words`, `signature`. It is put back where that account, of that member and instant, is here and has no words.
- Both: `seen` by the sight of `heldAndVisible` of `kernel/record`, for a member's own call or one who is away; `seesAny`; `expungings` as in provenance; and the registration in `app/plane`, before `provenanceLocked`.
- `intake/sources`: `GENUINE_WORDS` takes `leaves_locked` and joins `sourcesLocked`. A row: `statement` (its key), `document`, `who`, `how`, `reason`. It is put back where that statement of that document is here and has no words, and the document is still held (a statement goes only at the consumer's next run), each text cut as every other there (`wordsCut`); and its document is told (`attributionsChanged`), since what a case may say has changed. Which statement governs doesn't change: one made here meanwhile is later.
  - `expungings`: `forgetGenuine` deletes with no tombstone, and only at the consumer's next run. So two numbers are added to the count: of statements forgotten so far, kept in `place` in the same transaction; and of those held whose document `documentsGone` names after the place read to. A copy completed between the removal and that run is so not left holding the words.
  - No purge clears its tables, so its count takes no `purgesSoFar`.
  - Its `CLAUDE.md`, "Export class", says what holds.
- `intake/withholding`: `keptTells` counts a receipt whose source is `not_carried` as `giver` where it `was` stated; and as `custody` an in-hand locator whose notes are `null` (`InHandNotCarried`), and not one whose notes are empty: a redacted copy is in hand and never had any, nor has other material that came without. `note` needs no change, since `documentsSeen` says of a note that isn't here that there was one.
- `ui/document`: `seenRow` says of a `NoteNotHere` the new sentence below, in the place of the sender's words. The type makes it: nothing compiles until it does.
- `edge/words`, new, `screen.document.note-stayed-behind`: "Whoever sent it wrote a note with it, whose words aren't here. Your team's record was put back from a copy, and they stayed behind or are in a member's part that hasn't been opened."
- `app/plane`: the root registers `captureLocked` and `reviewLocked`.
- *Cases:* `declared.test.ts` of sources and the case of capture's readings go by the new class. One new in each of `intake/capture`, `intake/review` and `intake/sources`, as provenance's, capture's with what a document says of its note before the part is opened; and in `intake/withholding`, that the opening names a giver, custody and a note that aren't here, and of a redacted copy no custody.

Neither adds a code; the second changes `edge/words`, and runs its tests for that.

## Owed by others

- `slice/export`, claude/tc-program, once both units are in: `giver_words` leaves the complete list of `COPY_LACKS`, in the same merge as the words of its contract above. The code stays, for the reduced list and for copies made before.
- `slice/restore`, claude/tc-program: the words of its contract above. `kept_closed` and `only_locked` go by the class, so no code changes.
- `tool/team-copy`: nothing of its own.
- `slice/content`: nothing, unless Bob answers `q8mcrynqk` otherwise than point 14 has it.
- `edge/words`, claude/tc-program, with the line above, since nobody can take a complete copy before it lands:
  - `ask_for_complete_copy`, its middle: "Who your sources are and what is held of them leaves too, and so do words that may name who gave something, all of it locked with passphrases that only the members who may see it choose. What nobody chose a passphrase for in time stays out, and so do files still waiting in the inbox, the locked parts of an earlier copy, and leads their authors haven't shared."
  - `begin_export`: "A reduced copy leaves out who your sources are, what is held of them, and words that may name who gave something. A complete one holds all of that locked, but for what nobody who may see it chose a passphrase for."
  - `sources_unlocked`: "What leaves only locked, about a source or about who gave something, is left out where nobody who may see it chose a passphrase in time. Only the members it concerns are told whether anything was."
  - The item `choose_passphrase`, its second sentence: "What you may see of its sources, and the words you can read that may name who gave something, are sure to go along only under a passphrase that you choose before this is due."
  - The item `stayed_out_of_copy`: "Something you may see, about your team's sources or about who gave something, is not in this copy, since it is in nobody's locked part. Only the members it concerns are told so."
  - `lock_my_part`: "It locks what you may see of your team's sources, and of who gave something, in the copy, and only it opens that again." and the rest as it stands.
  - `open_my_part`: "What you could see of your team's sources, and of who gave something, when the copy was made comes back, for you and for whoever else may see it." and the rest as it stands.
  - `only_locked`, `kept_closed`, `table_only_locked`, and the program's sentences of the same names: "This is about your team's sources" becomes "This is about your team's sources, or about who gave something".
  - `screen.source.genuine-words-stayed`: "The words that say how aren't here. Your team's record was put back from a copy, and they stayed behind or are in a member's part that hasn't been opened. Until they are back, a member has to say it again before a published case relies on it."
  - `screen.document.account-stayed-behind`: "The words and the signature of this account aren't here. Your team's record was put back from a copy, and they stayed behind or are in a member's part that hasn't been opened."
- The screens, claude/tc-screens: "Your part of a copy" on Your team is met by nearly every member, and says what is locked by the words above. No screen tells a receipt's giver, so none has to say that one is closed; one that comes to tell it says so by `GiverNotCarried`.
- `slice/case-preparation`: as [`w5-sources.md`](w5-sources.md) has it: a case that relies on words that aren't here asks for the statement again.

## For the canon

By his answer, for the architecture role to fold. `j69h1r` and `5871np` say it already. The words are a reading, and not his:

- `m99y27`, since it says who chooses a passphrase: after "for the key by which the secrets of those same sources are known." is added "Words that may name whoever gave the team something leave in the same way, under the passphrases of the members who may read them."

## Must act

- `kernel/store` * -> none: the unit is on paper alone.
- `kernel/provenance` * -> none: the same.
- `intake/capture` * -> none: the same.
- `intake/review` * -> none: the same.
- `intake/sources` * -> none: the same.
- `intake/source-parts` * -> none: the same.
- `intake/withholding` * -> none: the same.
- `slice/export` * -> none: the same.
- `slice/restore` * -> none: the same.

What the units change for others, each to be stated under its own "Must act": `NoteNotHere` in `ObservationNoted` and `DocumentSeen` of `intake/capture` -> `ui/document`, in the same merge; the others that read `documentsSeen` don't use the note, or only whether there is one (`intake/withholding`).
