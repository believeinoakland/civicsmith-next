# `tc-names-contracts`: words that may name who gave something are locked with the source part

Harvest map §6 item 556; `5871np`, `j69h1r`, `m99y27`, `j3d8gp`. Bob answered `qs50tj6m6` on 25 December 2026, 17:34 UTC: "As recommended.", which is option 1. So these words leave in a complete copy, locked, and after a move they stay closed until a member who may read them opens their part. This page is on paper alone: nothing under `packages/` changes. Where it differs from an earlier page of this run, this one governs. [`tc-source-key.md`](tc-source-key.md) governs on the key by which sources are known.

## What it comes to

Four tables go from `never` to `leaves_locked`. No column changes, so no table needs a migration.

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
| a stranger's note | `null`, as where there was none | the note |
| an account | that it was given, by whom, when and with which key | the words and the signature |
| what shows it genuine | that something does, by what kind of thing, by whom and when. A grade rests on that; a case asks for the words again | the words |

After a reduced copy the middle column holds for good. That something may be missing is told once for the whole record (`sourcePartStanding`), and never at one document.

## What was decided

1. **Every member who reads such words is asked for a passphrase,** also one who may see nothing of a source. That is nearly every member of most teams. The rule "who is told what" of `intake/source-parts` stands otherwise: neither an administrator, nor whoever makes the copy, nor a log learns who chose, how many did, or that anything stayed out. Being asked now says less than before, since it no longer hints that somebody knows a source. *Tradeoff:* more members have to act; but one of them who chooses is enough for the words that all of them read.
2. **A row is whole or absent.** Whoever sees a receipt, a note, an account or a statement reads all of its words today, so every part that has one has the same.
3. **What two parts say of one row** is therefore the same. What is held here already stays, and the row counts as read.
4. **A row names what it belongs to by something that is never given twice.** The parts are made days after the other tables may have been read, and where a copy is put back a number may since have gone to something else: a receipt's `seq`, an account's `n`. So a giver goes by document and instant; an account by document, number, member and instant; a note by its arrival; a statement by its own id.
5. **What was removed doesn't come back.** Each row rests on one that travels open (the receipt, the arrival, the account, the statement). Where that one isn't here, the words are passed over and count as read: counted as unread they would keep the part closed for good. So no part needs a mark of what was expunged there. An address cut here since comes back cut.
6. **A file cut from an archive here, before the archive's giver came back,** gets the giver with it: its receipt repeats the archive's, and it has no row in any part. *Tradeoff:* if the archive was expunged here in between, that file's giver stays unknown.
7. **The order of the owners:** `intake/inbox`, `intake/sources`, `substrate/people`, as today, then `intake/capture`, `intake/review`, `kernel/provenance`. The new ones rest on nothing that is locked. Provenance is last, so that once a receipt has its giver again, the note is back too: point 8 rests on that.
8. **Opening a document to the team while its words are closed.** They would then come back for the whole team, and the member who opens it isn't told so. So `limitedDocuments` of `intake/withholding`, by which the act tells what it shows (`OpeningTells`), names the giver, the custody and the note also where the receipt says that they aren't here. *Tradeoff:* after a reduced copy it names them too, though they never come.
9. **`OwnerLocked` gets `seesAny`.** `intake/source-parts` looks at every reading of a member's queue whether they may see something, whether or not a copy is taken, so that the time it takes tells nothing. Reading every giver of the record for that each time would slow everybody's queue. The three new owners stop at the first row found; the others may leave the field out, and `seen` is asked. *Tradeoff:* one field more in `kernel/store`.
10. **How long the parts become.** A row takes 300 to 500 bytes as a rule, so the shortest part, 4 MiB, holds about 10,000. Each of a giver, custody notes and an attestation may be 2,000 characters, and every file of an archive repeats its archive's. So an archive of 5,000 files with long notes can take the parts to the next length, 16 MiB, which 20 members make 320 MiB. *Alternative left:* a file's row could be left out where its archive's is in the same part. It is shorter, but the file's giver would be lost wherever the archive was expunged here first.
11. **`part_page` of `intake/source-parts`** stays `never`, and `earlier_parts` stays in both lists. A class `complete_copy_only` isn't built, nor is `ofCompleteCopy`, and `TeamCopyKind` stays where it is.

## The items, before and after

Every other item of these contracts was read against this and stands. The words of `intake/sources` and `intake/source-parts` are quoted as claude/tc-source-key leaves them.

| Contract | Bytes now | After, about |
|---|---|---|
| `kernel/store` | 91,515 | 91,800 |
| `kernel/provenance` | 83,244 | 85,500 |
| `intake/capture` | 91,896 | 92,600 |
| `intake/review` | 67,942 | 68,700 |
| `intake/sources` | 90,299 with the key | 90,400 |
| `intake/source-parts` | 24,533 with the key | 25,000 |
| `intake/withholding` | 63,500 | 63,700 |

None passes 100,000. The three that stand over 90,000 get only the words this needs, so none is cut for it.

### `kernel/store`

- `LeavesLocked`: "The table's rows are a source's: they leave in a complete copy alone, and there only locked, each member's part under a passphrase of their own." becomes "The table's rows are a source's, or words that may name whoever gave the team something: they leave in a complete copy alone, and there only locked, each member's part under a passphrase of their own."
- `LeavesLocked`: "While no complete copy is made, they leave in none." goes.
- `OwnerLocked`: "so that all that is locked is of one instant." becomes "so that all that is locked is of one instant. `seesAny`, where a package gives it, answers whether one of those rows says something beside its key, and stops at the first; it is for whoever asks no more than that, at each look."
- `OwnerLocked`: "What it puts back is seen by nobody who couldn't have seen it where it came from." becomes "What it puts back is seen by nobody who couldn't have seen it where it came from, unless a member's act here has shown its document to more members since."
- `OwnerLocked`, a field more, after `seen`:

  ```ts
  readonly seesAny?: (call: Call) => boolean;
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
   *  the instant, never by its number, which another receipt may have where the copy is put back; and it says at which
   *  address the capture came. It answers nothing in a call that is neither a member's own nor for one who is away.
   *
   *  Put back, they stand with their receipt again, for whoever sees it here; and with that of each file cut from it here
   *  meanwhile, which had no giver to repeat. What is held here already stays as it is. A row whose receipt isn't here,
   *  since its document was removed or came in after the copy's tables were taken, is passed over, and is not counted as
   *  one that couldn't be read. A giver that is the address the capture came at and nothing more comes back cut where
   *  that address was cut here since (`cutReceiptAddress`). */
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  export const provenanceLocked: (provenance: Provenance) => OwnerLocked<CallContext> = provenanceLockedImpl;
  ```

### `intake/capture`

- `CAPTURE_PACKAGE`: "It goes in a complete copy, and in a reduced one is named with no rows; once that is put back such a note reads as `null`, and what is missing is told there." becomes "It leaves locked (`captureLocked`). In a copy put back such a note reads as `null` until a part that holds it is opened, and after a reduced copy for good."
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
- The rule "the states of a copy's parts": "where something held of a source was expunged since they were read;" becomes "where something that leaves locked was expunged since they were read;"
- `registerLockedOwner`: "`intake/inbox`, then `intake/sources`, then `substrate/people`. What a part holds is put back in that order, so that each finds what it rests on." becomes "`intake/inbox`, then `intake/sources`, then `substrate/people`, whose rows are put back in that order, so that each finds what it rests on; then `intake/capture`, `intake/review` and `kernel/provenance`, whose words rest on nothing that is locked."
- `SOURCE_PARTS_ITEMS`: "to each member who may see something of a source and hasn't chosen" becomes "to each member who may see something that leaves locked and hasn't chosen"

### `intake/withholding`

- `OpeningTells`, at `giver`: "who or where it came from, as the member stated it;" becomes "who or where it came from, as the member stated it; told too where that isn't here, in a team's copy put back, since an opened part may bring it (`GiverNotCarried` of `kernel/provenance`), and so of `custody` and `note`;"

## Met

On paper, for the units below to make true:

- `kernel/provenance`, `intake/capture`, `intake/review`, `intake/sources`: the rows that waited for `qs50tj6m6` in [`p16-copies-declared.md`](p16-copies-declared.md), [`p16-store-copies.md`](p16-store-copies.md) and [`w5-sources.md`](w5-sources.md).
- `kernel/store`: the class for them, of [`p16-store-copies.md`](p16-store-copies.md): `leaves_locked`, and no new one. What [`w5-sources-contracts.md`](w5-sources-contracts.md) writes of `complete_copy_only` falls away, at `kernel/store` and at `kernel/provenance`.
- `intake/source-parts`, `kernel/store`, `slice/export`: of [`w5-source-parts.md`](w5-source-parts.md), everything "with the class `complete_copy_only`" falls away. `part_page` keeps its class.

## Owes

Two units, one after the other, both after claude/tc-source-key, whose contracts they change again, and before claude/tc-program. `main` is whole after each: a table that leaves locked must have its owner registered in the same pull request, since `app/plane` holds `sourcesUnready` empty.

**claude/tc-names-beneath,** four packages:

- `kernel/store`: the words, and the field `seesAny`. No other code.
- `kernel/provenance`: `GIVERS` takes `leaves_locked`, and `provenanceLocked` is written.
  - `seen`: the rows of `givers` whose receipt the call may see, by the reading that `receiptsOf` uses; none in a call that isn't of the interface's class with a session or `away`. A row: `document`, `at`, `came_at` (the address the capture came at, or `null`), `name`, `custody`, `attested`; its key is the document and the instant, with a space between.
  - `putBack`: finds the receipt by document and instant. It puts back only what that receipt says is withheld, under the receipt's number here; then the same for each receipt built on it, at any depth (`container_receipt`), that says so too and has no row. A name that is `came_at` and nothing more (`isSameAddress`) becomes the address the receipt states now, where the two differ.
  - `expungings`: how many tombstones its table has left (`tombstones` of `kernel/store`), which counts a giver cut with its address too. *Tradeoff:* it reads through all of the scope's, but only as parts are made and settled, and needs no counter.
  - Its `CLAUDE.md`, "Export classes", says what holds. Two notices are open, `n317q9hgw` (`j69h1r`) and `nzc2vycb5` (`xvmk0h`): this closes both.
- `intake/source-parts`: the words, and `seesSomething` asks `seesAny` where an owner has it. Two notices are open, `n01nen2cc` and `n6qpdspz3`, on the key; claude/tc-source-key closes them.
- `app/plane`: registers `provenanceLocked(provenance)` after `peopleLocked(people)`.
- *Cases:* the one of `kernel/provenance` that a table whose rows travel has a reading leaves out what leaves locked; that of a copy put back whose giver "never left" says in its name that it isn't here. One new: the givers, notes and attestations of a part come back, for whoever sees the receipt and for a file cut from it here meanwhile, a second time changing nothing; and one whose document was expunged here, or whose address was cut, comes back not at all, or cut.

**claude/tc-names-intake,** five packages:

- `intake/capture`: `NOTE` takes `leaves_locked`, and its comment no longer says that there is no class for it. A row: `arrival` (its key), `document`, `words`. It is put back where that arrival of that document is here and has no note.
- `intake/review`: `ACCOUNT_WORDS` takes `leaves_locked`. A row: `document` and `n` (its key), `by_actor`, `at`, `words`, `signature`. It is put back where that account, of that member and instant, is here and has no words.
- Both: `seen` by the sight of `heldAndVisible` of `kernel/record`, for a member's own call or one who is away; `seesAny`; `expungings` as in provenance; and the registration in `app/plane`, before `provenanceLocked`.
- `intake/sources`: `GENUINE_WORDS` takes `leaves_locked` and joins `sourcesLocked`. A row: `statement` (its key), `document`, `who`, `how`, `reason`. It is put back where that statement of that document is here and has no words, and the document is still held (a statement goes only at the consumer's next run), each text cut as every other there (`wordsCut`); and its document is told (`attributionsChanged`), since what a case may say has changed. Which statement governs doesn't change: one made here meanwhile is later.
  - `expungings`: `forgetGenuine` deletes with no tombstone, and only at the consumer's next run. So two numbers are added to the count: of statements forgotten so far, kept in `place` in the same transaction; and of those held whose document `documentsGone` names after the place read to. A copy completed between the removal and that run is so not left holding the words.
  - Its `CLAUDE.md`, "Export class", says what holds.
- `intake/withholding`: `keptTells` counts a receipt whose source is `not_carried` as `giver` where it `was` stated, and as `note` where it was an unnamed sender; and an in-hand locator with no notes as `custody`.
- `app/plane`: the root registers `captureLocked` and `reviewLocked`.
- *Cases:* `declared.test.ts` of sources and the case of capture's readings go by the new class. One new in each of `intake/capture`, `intake/review` and `intake/sources`, as provenance's; and in `intake/withholding`, that the opening names a giver, custody and a note that aren't here.

Neither adds a code, so neither runs the tests of `edge/words`.

## Owed by others

- `slice/export`, claude/tc-program, once both units are in: `giver_words` leaves the complete list of `COPY_LACKS`. The code stays, for the reduced list and for copies made before.
- `slice/restore`, `tool/team-copy`: nothing of their own. `kept_closed` and `only_locked` go by the class.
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
- The screens, claude/tc-screens: "Your part of a copy" on Your team is met by nearly every member, and says what is locked by the words above. No screen tells a receipt's giver, so none has to say that one is closed.
- `slice/case-preparation`: as [`w5-sources.md`](w5-sources.md) has it: a case that relies on words that aren't here asks for the statement again.

## For the canon

By his answer, for the architecture role to fold. The words are a reading, and not his:

- `j69h1r`: "A source's tables travel locked in a complete copy, and in a reduced one with no rows, as never-exported." becomes "A source's tables, and those of words that may name whoever gave the team something, travel locked in a complete copy, and in a reduced one with no rows, as never-exported."
- `5871np`: "sources included: who gave what, their details, consents, withdrawals and read log, all of it locked." becomes "sources included: who gave what, their details, consents, withdrawals and read log, and the words that may name whoever gave something, though every reader of a document sees them, all of it locked." And "It leaves out who a source is and what is held of them," becomes "It leaves out who a source is, what is held of them, and the words that may name whoever gave something,".
- `m99y27`, which goes with them, since it says who chooses a passphrase: after "for the key by which the secrets of those same sources are known." is added "Words that may name whoever gave the team something leave in the same way, under the passphrases of the members who may read them."

## Must act

- `kernel/store` * -> none: the unit is on paper alone.
- `kernel/provenance` * -> none: the same.
- `intake/capture` * -> none: the same.
- `intake/review` * -> none: the same.
- `intake/sources` * -> none: the same.
- `intake/source-parts` * -> none: the same.
- `intake/withholding` * -> none: the same.
