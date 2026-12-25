# `intake/sources` split (119 KB, branch `claude/p11-arrivals`)

> **Three pieces, not two:** the locking of a copy's source part stands above both in `intake/source-parts`, which is written, not moved. The contracts hold where this drawing says otherwise: those of `inbox` (70 KB) and `sources` (90) are the packages' own, and that of `source-parts` (22) is in [`contracts/`](contracts/). What each promises beyond this drawing: [`w5-sources-contracts.md`](../port/owed/w5-sources-contracts.md). The users are brought into step by one chain of three jobs for this family, `analysis` and `publication` together, since six of the nine worlds stand in all three lists ([`ORDER.md`](ORDER.md), wave 5); the first is done: see [`w5-starts.md`](../port/owed/w5-starts.md). Beside it `kernel/store` gets the two classes of a table that travels locked, before the code.

> **Moved, not written anew** (item 530, 24 December 2026): pull request 406 changes a package on `main` and rebuilds none. It rests on capture as pull request 400 had it; the capture it will stand on is written anew, behind the contracts drawn in [`capture.md`](capture.md).

> **Mended on reading all the drawings together, 24 December 2026.** The present binding is counted with `inbox`, but its names are not: `SOURCES_PACKAGE`, `Sources`, `SourcesStart` and `startSources` stay with `intake/sources`, and `inbox` writes its own under its own name.

> **Taken in by the contract job** (item 556, 25 December 2026, Bob): a source's records go into a team's *complete* copy, locked with the passphrases of the members who may see them, and can be opened after it is put back; what shows a document genuine and paid marks go into both kinds of copy. `m99y27` no longer says "never exported". Both pieces keep such rows. It added some 22 KB, and so the third piece.

**In short**
- Yes, it can be cut: two packages of about 55 and 76 KB.
- `intake/inbox` keeps what arrives from outside and what members do with it. `intake/sources` keeps who a source is, what they consent to and what may be told of them.
- `sources` uses `inbox`, never the other way. No new slot is needed: a source's answer becomes a kind of inbox item owned by `sources`, by the hold that other packages' kinds have already.
- An earlier study said no, because "the inbox and sources go both ways". They do today, by five links. Each can be turned, as below.
- **Worst cost:** a source's withdrawal, which must never be lost, refused or hidden, is then kept by `inbox` and understood by `sources`. That promise between the two must be exact.
- `sources` is about 1 KB over the 75 KB line, so it may need two checkers.

## The pieces

| Piece | What it holds | Contract KB | Source KB now | Asks of the other |
|---|---|---|---|---|
| `intake/inbox` | The doorbell and its bounds; every item with its file, words and contact; the secret a sender presented, and so the sender's id and pseudonym; what members did with an item; the gatekeeper; the removal of an item and what still holds its file | 46.8 assigned (the present binding included) + 3.9 head + 4 new = **55** | 130 | nothing |
| `intake/sources` | A source's history, its details, readers and the log of reading; consents and withdrawals once recorded; who gave each arrival; who knows a source; what shows a document genuine; paid marks; what may be shown | 66.7 + 3.6 + 5 binding + 0.7 new = **76** | 109 | `inbox`: 14 types, and the promises below |

"Assigned" is measured from the contract. "Head" is worked out by script from the names used. "Binding" and "new" are estimates.

## What crosses

By script, over the types that items name: `sources` takes 14 names from `inbox` (`Audience`, `BoundReached`, `ConsentTo`, `Detail`, `EntryId`, `InboxId`, `ItemStanding`, `ItemUnknown`, `Pseudonym`, `Removed`, `SourceExpunged`, `SourceFeedPosition`, `SourceId`, and the handle). `inbox` takes none. The words an answer is written in (`SourceAnswer`, `ConsentTo`, `Detail`, `EntryId`, `Audience`) are declared in `inbox`, since an item shows them.

The five links that go up today, and how each is turned:
1. **A knock makes a source.** `inbox` holds the row that says a source exists: its id, the digest of its secret, its pseudonym. `sources` asks it to make one for a giver a member states, and keeps all that is learned of them.
2. **An answer is seen by whoever sees its source.** The kind's owner says who sees an item (`InboxKindSpec.seen`), as for every other package's kind. `sources` is the owner.
3. **Pulling or clearing an item changes what may be told.** `inbox` offers a feed of items that changed, and `sources-tell` follows it. The contract says already that such changes may be told at the consumer's next run, and that `attributionOf` is asked again before anything is signed or published.
4. **What an item was made of is read by the sight of a source.** That is a question downward: which items this sender sent, and which of them the call sees.
5. **A removal's rows are shared.** Each piece keeps its own, and its own feed of removals made under a litigation hold.

New promises of `inbox` (about 4 KB): make a sender; find the sender by a secret, in the same time whether or not it is known; the items of a sender; the item of an arrival, kept though the document is gone; the answers that wait; the feed of changed items; mark an item recorded inside its owner's transaction; cut an address out of a reason; and, for the kind `answer`, a hold with three rights no other kind has: an item taken without being counted, one that nobody may discard, and one whose time moves on when it is sent again.

## Acts that touch both pieces, and how each stays one act

| Act | Writes in | How it stays one |
|---|---|---|
| `answerAsSource` | `inbox` alone (item and count) | `sources` judges the secret and the question, then calls down. A withdrawal waits in one place |
| `recordAnswer` | `sources` (the consent), `inbox` (the item is recorded) | `sources` opens the transaction and hands it down |
| `recordGiver`, "someone new" | `sources` (the statement), `inbox` (the new sender) | the same |
| `markPaidResult` | `sources` (the mark, evidence and reasons), `inbox` (reasons), `intake/withholding` and what it cuts | the same, within the one check of the litigation hold, as today |
| `pullItem`, `fileItem` | `inbox`, and `intake/gathering`'s `admitPulled` | as today |
| `expungeItem` | `inbox` alone; `sources` follows the feed | one package |
| `expungeDetail` | `sources` alone | one package |

## Facts with one holder

- `inbox`: what came, when, by which secret, and what became of it; which document and which arrival an item became; whether a withdrawal still waits; how many came; who still holds a removed item's file.
- `sources`: who gave an arrival that a member brought in; how far a source is known; what stands of their consent; whether they withdrew what they gave; whether a document is shown genuine; whether an arrival is a paid result.
- Who gave an arrival that came through the inbox is `inbox`'s fact. `sources` asks it there and answers for both kinds.

## Who uses it today, and which piece each will use

Items used on `main` (inbox / sources), by the canon's record of uses, tests included:

- `slice/docket` 25/2 and `slice/case-drafts` 15/1: their own kinds of inbox item, in `inbox`; `restsOf`, `withdrawalsWaiting` and `attributionsChanged`, in `sources`.
- `slice/inquiry` 5/4 (`restsOf`, `sameGiver`, `isShownGenuine`, in `sources`), `slice/case-preparation` 1/1.
- `slice/contradiction`, `slice/import`, `slice/steps` 3/0 each, `slice/assistant` 1/0: the handle and the start of their test worlds.
- `ui/intake` 6/14, `ui/entry` 2/0; `ui/document` imports the package but no named item is recorded. `app/plane` 4/1 and `edge/words` 7/10 bind both.
- `intake/file-safety` is given `waitingFile` by the composition root and imports neither. `substrate/organisations`' slot is filled by `sourceReader`, in `sources`.

The record of uses is of `main`. The branch adds `arrivalsGiven` and what goes with it, for the packages that keep by which arrival something came.

## Order of building

After the four pieces of `intake/capture`: `inbox`, then `sources`. Of that family `inbox` uses all four, `gathering` for `admitPulled` alone; `sources` uses `capture`, `review` (`heldDocument`) and `withholding`. Neither uses anything of the `acquisition` family, which uses nothing of theirs. So the pieces of all three packages together make no cycle (the order is in `capture.md`).

## What is not known

- The new promises and the bindings are estimates. If `sources` comes out clearly above 75, the givers can move down (`recordGiver`, `sourcesOf`, `giversStated`, `arrivalsGiven`: about 10 KB), which gives about 65 and 66 KB. That costs one slot, since `inbox` would have to ask who may see a source.
- The canon gives a reason for this package standing alone: these are the most dangerous facts a team holds, so they share no tables with code that reads files from outside. The cut keeps to it. `inbox` holds what strangers sent, with their contacts and pseudonyms; names and details are in `sources` alone.
- The seam was checked by the imports of today's files and by reading `view`, `givers` and `paid`; no other function was traced.

## Questions for Bob

None. What members and sources see stays the same.

## Every item, by piece

By script: 146 items in the contract, 146 assigned, none missing, none twice. Sizes are bytes with their comments. The items of the present binding are counted with the piece named; every other piece writes a binding of its own.


### `intake/inbox` (71 items)

- **binding** (6456): SOURCES_PACKAGE, Sources, ActiveMember, WaitingForgetter, SourcesStart, SecretKeyMalformed, startSources
- **what arrives, and its limits** (9424): INBOX_ID, InboxId, ArrivalBounds, KNOCK_BOUNDS, ANSWER_BOUNDS, KNOCK_BYTES_MAX, SECRET_CHARACTERS_MIN, CONTACT_MAX, BoundReached, BoundTold, doorbell, Handed, KnockerSecret, Pseudonym, KnockReceipt, KnockEmpty, KnockTooLarge, SecretWeak, knock
- **other kinds of thing that wait in the inbox** (8082): InboxKindName, InboxKindSpec, InboxKindMalformed, InboxKindTaken, InboxHold, bindInboxKind, Counted, boundOfKind, receiveItem, PullStated, FileItemCode, ItemFiled, fileItem, itemRecorded
- **the inbox, as members see it** (13788): ItemUnknown, ItemStanding, GatekeeperReason, ItemHandled, Removed, InboxItem, inbox, inboxItem, waitingFile, TurnedAway, knocksTurnedAway, pullItem, DISCARDS_KEPT_DAYS, discardItems, returnItem, Gatekeeper, gatekeeper, setGatekeeper
- **a source** (1273): SOURCE_ID, SourceId, Audience, EntryId, Detail
- **consent** (978): ConsentTo, SourceAnswer
- **what may be shown** (186): SourceFeedPosition
- **expunging** (4126): SourceExpunged, expungeItem, expungedUnderHold
- **what members are told** (2219): FileHeldCode, SOURCES_ITEMS

### `intake/sources` (75 items)

- **a source** (8450): SourceUnknown, SourceRung, SourceEntry, Source, source, givenBy, sourceReader
- **who gave a document** (5719): NotGiven, NotTheBringer, recordGiver, ArrivalGiver, sourcesOf, GiverStated, giversStated
- **what stands behind a source and their document** (4689): sayKnowsSource, ShownGenuine, GenuineStated, recordShownGenuine, shownGenuineStated, isShownGenuine
- **what becomes known of a source** (9695): SourceAttribute, DETAIL_MAX, Revealed, Revealing, SourceEvidence, PublicAt, DisclosureMalformed, EvidenceMissing, ReadersMissing, EntryUnknown, ConsentMissing, recordDisclosure, DetailWithheld, EvidenceRead, readDetail, DetailRead, detailReads
- **consent** (9877): AskId, NoSecret, ClaimUnconfirmed, askConsent, AnswerUnrecognized, answerAsSource, ConsentId, ConsentEntry, consents, ConsentUnknown, readConsentEvidence, GivenMalformed, recordAnswer, recordConsent, recordWithdrawal
- **what may be shown** (22440): Shown, mayBeShown, Rests, WithheldReason, SourceTold, TimestampsShown, Attribution, attributionOf, restsOf, sameGiver, withdrawalsWaiting, ArrivalGiven, arrivalsGiven, Withdrawn, withdrawnOf, attributionsChanged
- **a result from a paid service** (4232): SERVICE_MAX, ArrivalUnknown, PaidMark, markPaidResult, paidMarks, paidReader
- **expunging** (1371): expungeDetail
