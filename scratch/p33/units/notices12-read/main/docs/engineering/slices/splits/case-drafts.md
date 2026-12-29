# `slice/case-drafts` split (112.9 KB, `main`)

> **The contracts are the packages' own now**, `slice/case-drafts` and `slice/review-copies`, and they hold where this drawing says otherwise. `NothingThere` and `ChangedFirst` are `slice/case-drafts`'; `case-drafts` and `review-copies` land together: see [`w9-case-drafts-contracts.md`](../port/owed/w9-case-drafts-contracts.md).

> **Mended on reading all the drawings together, 24 December 2026.** Drawn against `slice/case-preparation` undivided. By `case-preparation.md` the composer is `slice/case-checks`'. Litigation holds are read from `slice/litigation-holds`. A reader's words reach `review-copies` through `intake/inbox`.

**In short**
- Yes, into two: about 65 and 62 KB.
- `slice/case-drafts` keeps the draft and its words, with the assistant's proposals for them. `slice/review-copies` takes the copy: the evidence in it, who outside may read it, and what readers say.
- One slot is needed. Writing a draft must, in the same commit, take the evidence out of its copy, and moving or setting one aside must end its readers' links.
- **Cost for users:** the least of the four. 4 packages change an import, in 6 files.
- **Worst cost inside:** that slot is asked in every act that writes a draft. If it did its work late, one member's evidence could stand beside another's words. It must be exact, and both packages' tests must hold it.

## The pieces

| Piece | What it holds | Assigned + head, binding, new = KB | Source KB, about | Needs |
|---|---|---|---|---|
| `slice/case-drafts` | Each draft, its parts, stamps, writers and marks; its last change; the edition it would be and the naming for it; versions kept under a litigation hold; proposals | 54.2 + 10.8 = **65** | 140 | one slot, filled by the other |
| `slice/review-copies` | The evidence drawn into a copy and what is missing; the copy and its file; grants and their secrets; comments and acknowledgments; expunging; the slot for composing a case | 52.8 + 9.5 = **62** | 100 | `case-drafts`: about 24 types, and the promises below |

"Assigned" is measured, the present binding with the piece that keeps it. Heads are worked out from the names used. New: 6 KB in `case-drafts` and 5.4 in `review-copies`, guesses.

## What crosses

**Down.** `review-copies` takes ids, refusals and forms of `case-drafts`: `CaseDrafts`, `CaseDraftId`, `DraftUnknown`, `DraftMoved`, `DraftPublished`, `DraftAside`, `TextMalformed`, `TooMany`, `PositionMalformed`, `DraftPart`, `DraftParts`, `PartStamp`, `DraftStands`, `DraftCite`, `DraftStatedAs`, `EntryKey`, `LeftOut`, `CommentId`, `ReaderName`, `LastChange`, `DraftSeen`, `DraftFeedPosition`, `DraftsPage`, `EditRefused`.

New promises of `case-drafts` (3 KB): the draft whole, for a member and for a reader's link; that something joined the copy, which moves its date and its place in the list; taking away a part, a proposal or a kept version inside another's transaction; whether a name or a text may be kept.

**Up, by the one slot** (3 KB), filled by `review-copies` at startup:
1. the draft changed: take its evidence away, in this transaction;
2. draw it again, after the commit, and say whether it stands;
3. how many links are live, and end them all, in this transaction;
4. whether a comment is one of this draft's;
5. whether a caller may see what a cite names (it asks the composer).

The composer's slot (`registerDraftComposer`) moves to `review-copies`; `slice/case-checks` fills it there. `slice/action`'s reader of litigation holds stays with the draft.

Two things need no slot. An acknowledgment is of the statement at one stamp, so it lapses by itself when the stamp changes. A link ends by itself once its edition is published. Both are worked out so today.

## Acts that touch both pieces, and how each stays one act

Both live in the project's scope, so one transaction can hold both, handed on through the contract.

| Act | How it stays one |
|---|---|
| `startDraft`, `writeDraft`, `takeUpDrafting` | `case-drafts` opens; by the slot the evidence goes in the same commit; it is drawn again after, as today |
| `setDraftCase`, `setDraftAside` | the same, and the slot ends the links and counts them |
| `commentOnDraft`, `acknowledgeStatement`, `recordReading` | `review-copies` opens and writes, and tells `case-drafts` in the same transaction that something joined. The statement's stamp is read there |
| `drawCopy` | the evidence is `review-copies`'; the count by which an older drawing is overtaken goes with it |
| `expungeFromDraft` | moves to `review-copies`, which can reach every place it may name: it opens, clears its own, and calls down for parts, proposals and kept versions |
| `nameDraft` | `slice/case-preparation` opens, `case-drafts` alone writes, as today |
| `draftWasPublished` | `case-drafts` closes the draft; the slot marks the links ended |

## Facts with one holder

- `case-drafts`: what a part says, who wrote it, at which stamp; which edition the draft would be; when the draft last changed and what changed; which proposals wait.
- `review-copies`: what evidence stands in the copy; who may read it; who said what; who read the statement. So `statementFacts` and `draftFor` are answered there, `statementFacts` asking `case-drafts` who wrote the words.
- What rests on a document is told by both, each for its own: two readers registered with `intake/capture`, by name. Weeks of work stay in the one feed of `case-drafts`.

Two consumers in place of one: `review-copies` keeps the evidence, and `case-drafts` clears kept versions that no hold covers any more.

## Who uses it, and which piece each will use

By script, over the imports on `main` (7 packages, 9 files of source, 1 of tests; 5 and 1 change):

- the pieces of `slice/case-preparation`, which has a contract and no code yet: `case-checks` fills the composer and asks `draftFor` and `statementFacts` of `review-copies`; `case-evidence` asks `draftFor`; `case-preparation` calls `nameDraft` and `draftWasPublished` of `case-drafts`;
- `slice/filings`: `Leaves`, `CreditNotYours`, from `review-copies`;
- `app/plane`: starts both; the items from `review-copies`;
- `edge/words`: its file of codes becomes two;
- `slice/action`, `slice/case-signing`, `slice/projects`: unchanged. No screen imports it yet.

**Cuts looked at**

| Cut | Sizes | Verdict |
|---|---|---|
| The copy and its readers (this one) | 65 / 62 | chosen |
| The assistant's proposals apart | about 105 / 16 | doesn't bring the rest under 100 |
| Grants and the reader's door apart | about 100 / 20 | the evidence stays below, so moving a draft still needs a slot, for little room |

## Order of building

`case-drafts` with its slot, then `review-copies`. Until the second is there a draft can be written and has no copy. Best done before `slice/case-preparation` is built, which then meets the new names once.

## What is not known

- **Tables that move** (evidence, grants, secrets, comments, readings, expungings): free while no copy of Civicsmith holds real data; after that the rows must be handed over. I didn't look for whether any does. A link that is lost can only be made anew.
- The seam was checked by the imports of today's source files and by reading parts of `drawing`, `drafting` and `drafts`. `facts` and `expunge` were read by what they import.

## Questions for Bob

None. What members and readers see stays the same.

---

# Every item, by piece

By script from the contract: 165 items, 165 assigned, none missing, none twice. Bytes count an item with its comments and canon lines. The head of today's contract (5,869 bytes) and its section headings (0) are written anew for each piece.

## `slice/case-drafts`: 91 items

| Part | Bytes |
|---|---|
| assigned (measured) | 54,234 |
| opening words (guess) | 1,700 |
| imported types, headings, bound implementations (worked out) | 3,140 |
| new: the one slot, filled by `slice/review-copies` (guess) | 3,000 |
| new: the draft whole, its stamps, that something joined it, and taking a part away, for `slice/review-copies` (guess) | 3,000 |
| **total** | **65,074** |

- **binding** (8 of 12, 5,864): `CASE_DRAFTS_PACKAGE`, `CASE_DRAFTS_READINGS`, `CASE_DRAFT_ID`, `CaseDraftId`, `CaseDrafts`, `CaseDraftsStart`, `RegistrationRefused`, `startCaseDrafts`
- **shared by the ops** (whole, 4,458): `DraftUnknown`, `DraftMoved`, `DraftPublished`, `DraftAside`, `TextMalformed`, `TooMany`, `PositionMalformed`, `EditRefused`, `DRAFT_LIMITS`, `DRAFTS_PAGE_MAX`, `DraftsPage`, `DraftStands`
- **what a draft's sentence is** (whole, 4,801): `DraftCite`, `DraftCiteAsked`, `Unseen`, `CiteUnknown`, `DraftStatedAs`, `FramingUndeclared`, `DraftSentence`, `CiteKept`, `DraftSentenceAsked`, `KeepUnknown`
- **the parts of a draft** (whole, 9,971): `EntryKey`, `EntryUnknown`, `DraftFinding`, `QuestionUnknown`, `LeftOut`, `DraftDisclosure`, `DraftPerson`, `DraftWords`, `DraftPart`, `DraftWordsAsked`, `PartStamp`, `Began`, `DraftableByMachine`, `NeverDrafted`, `PartShown`, `DraftParts`
- **writing a draft** (10 of 11, 7,556): `PartWrite`, `DraftWritten`, `WordsRefused`, `startDraft`, `ProjectUnknown`, `writeDraft`, `setDraftCase`, `setDraftAside`, `DraftNotAside`, `takeUpDraft`
- **reading drafts** (whole, 3,385): `LastChange`, `ReaderName`, `ChangedBy`, `DraftListed`, `drafts`, `readDraft`
- **the versions kept under a litigation hold** (whole, 4,263): `DraftHolds`, `DraftHoldsRegistered`, `registerDraftHolds`, `draftHoldReleased`, `KeptVersion`, `keptVersions`
- **comments and acknowledgments** (2 of 11, 248): `CommentId`, `CommentUnknown`
- **what the assistant may draft** (whole, 8,010): `AccountFraming`, `ProposedSentence`, `Drafting`, `StatedAsRefused`, `FirstEdition`, `proposeDrafting`, `DraftingAsked`, `DRAFTING_WORK`, `askForDrafting`, `openDraftings`, `DraftingUnknown`, `takeUpDrafting`, `setDraftingAside`
- **removing what may not be held** (3 of 9, 1,905): `draftsResting`, `DraftFeedPosition`, `draftsWorkedAfter`
- **for the packages that prepare and sign** (5 of 9, 3,773): `DraftSeen`, `DraftStandsElsewhere`, `DraftNamedElsewhere`, `nameDraft`, `draftWasPublished`

## `slice/review-copies`: 74 items

| Part | Bytes |
|---|---|
| assigned (measured) | 52,803 |
| opening words (guess) | 1,700 |
| imported types, headings, bound implementations (worked out) | 2,427 |
| new: its own binding: declaration, readings, handle, start, consumer (guess) | 5,000 |
| new: which copies rest on a document (guess) | 400 |
| **total** | **62,330** |

- **binding** (4 of 12, 895): `GRANT_ID`, `GrantId`, `DemandKindReader`, `CoverReader`
- **writing a draft** (1 of 11, 778): `drawCopy`
- **what is missing, and the evidence drawn into a copy** (whole, 7,319): `MissingCheck`, `MissingToldTo`, `Missing`, `MissingShown`, `EvidencePart`, `CopyContradiction`, `CopyMaterial`, `CopyEvidence`, `Drawn`
- **the review copy** (whole, 9,759): `CopySentence`, `StatementShown`, `CopyWords`, `ReviewCopy`, `readReviewCopy`, `Leaves`, `CreditNotYours`, `CoverAbsent`, `ReviewCopyFormat`, `ReviewCopyFile`, `exportReviewCopy`, `CopyNotDrawn`, `CounselMatter`
- **grants** (whole, 5,547): `ReviewSecret`, `GrantEnded`, `GrantShown`, `DayMalformed`, `grantReview`, `GrantUnknown`, `revokeReview`, `grants`
- **the reader's door** (whole, 6,842): `LinkPresented`, `LinkUnknown`, `CopyForReader`, `MayBePublished`, `openReviewCopy`, `ReadingSent`, `READING_BOUNDS`, `ReadingsFull`, `ReaderHasJoined`, `sendReading`, `StatementMissing`
- **comments and acknowledgments** (9 of 11, 6,557): `CommentShown`, `commentOnDraft`, `commentsOnDraft`, `StatementReadings`, `OwnStatement`, `acknowledgeStatement`, `ReadingUnknown`, `ReadingGone`, `recordReading`
- **removing what may not be held** (6 of 9, 4,539): `ExpungedPlace`, `NothingThere`, `ChangedFirst`, `DemandKindUnlisted`, `expungeFromDraft`, `draftsExpungedUnderHold`
- **what members are told** (whole, 1,632): `ReadingWaitsCode`, `CopyEvidenceCode`, `CASE_DRAFTS_ITEMS`
- **the slot: composing a case from a draft** (whole, 4,688): `DraftWhole`, `Composed`, `ComposeRefused`, `DraftComposer`, `ComposerRegistered`, `registerDraftComposer`
- **for the packages that prepare and sign** (4 of 9, 4,247): `draftFor`, `StatementAsked`, `StatementFacts`, `statementFacts`

