# `slice/publication`: report of the contract round

22 December 2026, branch `claude/contract-publication`.

## Done

- The package is scaffolded as the merged ones are: `contract.ts`, `CLAUDE.md` with its keys generated from the canon, `package.json`, `tsconfig.json`, `test/tsconfig.json`; the root `tsconfig.json` and the lock file name it. There is no `src/`: the round is a contract with no implementation.
- The contract covers the published record whole: ids and numbers for preparation, verifying a signed edition, carrying its files, publishing, links, docket entries, court orders and stamps, the reads, the case file and the feed.
- The choices, the refusals a member would meet, what other packages must change and the questions are in `publication.md`.
- Nothing the canon asks of this package was put off. Publishing at a set time waits by Bob's ruling (§6 item 82); nothing here stands in its way.

## Checks

- The package and what it depends on type-check, and Biome is clean on its folder.
- No test was run, kept, dropped or added.
- Every citation's title was written from the canon today. 87 keys were cited then, 89 after the fixes; three are provisional (`3a0xv6`, `ddhejm`, `d6fmy1`).

## Contract changes and notices

- No other package's contract was changed. No package uses this one yet, so no notice is needed.
- Open notices on `slice/publication`: none.
- `slice/basis` and `slice/case-document` were not edited. `slice/case-document` needs three small changes, listed in the notes.

## Departures from survey E

| Survey | Here | Why |
|---|---|---|
| `commitCaseEdition` and `commitFinding` | one `publishEdition` | no case is ever public in part |
| `appendStamp` | none; the entry writes its stamps | an entry and its stamp cannot disagree |
| case file built after the commit | its manifest is fixed in the commit, only the archives come after | a leg can name an edition's manifest at once |
| publication fills time's timeline slot | it does not | it holds no entity ids |
| publication imports no `kernel/credentials` | it does, to ask the key's standing | the package entry says it verifies the signed act itself |

## Tests the build owes

One for each refusal code, and these:

- a planted member's name, held reference, photo original and unpublished id, searched for in every row, file and answer;
- no file held before a signature verifies, and none answered before the commit;
- a commit stopped at each step leaves nothing; a retry answers `before`;
- two cases prepared at once that share a finding;
- each order effect over an edition, a document, a file, a field and an entry, by every read, and in a second case that carries the same document;
- a withdrawal of all, then a new edition, which is not withdrawn;
- `case-files` stopped after each archive, run twice at once, and with a file gone;
- parts at and over `CASE_PART_BYTES`, and one manifest giving one set of bytes;
- entries of an unknown format, out of order, or altered.

Old tests worth porting then: `publication`'s `published`, `services`, `g54-casefile`, `g47t-registry`; `public-read`'s `court-orders`; `docket`'s `place` and `court`.

## Questions

Six, in `publication.md`, each with a recommendation the contract follows. Three concern court orders and one a response with no archive copy; these change what readers see or owners can do. Two are technical.

## Fixes

From the blind verification (`publication-verify.md`), 22 December 2026: 23 fixed, V14 in part; 1 rejected. There is no code, so the test each finding calls for is listed below for the build. Only type-checking and Biome were run.

| Finding | Result | Why |
|---|---|---|
| V1 | fixed | `OrderedPart` says what an order on a document reaches in signed texts; the page and the files follow one rule |
| V2 | fixed | an order on a field reaches the same words wherever they are a whole field; `file` and `field` name their own edition, so one entry serves several |
| V3 | fixed | `nextEdition` gives a withheld title or claim as `orderedWords`, and `edition_stale` judges against that |
| V4 | fixed | new refusal `words_under_order`, for editions and entries; `material_under_order` covers a document only named |
| V5 | fixed | the digests stay, since signed texts state them; the contract now says so, with the cost, and gives the true reason the signature is left out |
| V6 | fixed | a withdrawal's stamp gives the reason or the order that withholds it |
| V7 | fixed | an order's stamp and move name the order by case and entry |
| V8 | fixed | the header and `CLAUDE.md` list all six reads |
| V9 | fixed | a naming an order withholds is given and marked, not left out |
| V10 | fixed | question 1 is put with `7jqj2r` (K1493) and `rrece3` beside `0dzqr5` |
| V11 | fixed | `CarriedFile` is gone; `readyEdition` and `readyEntry` ask the store for each file and size |
| V12 | fixed | files are carried only for a cleared act; only a race between two acts can still leave one |
| V13 | fixed | the key is asked again after the files are carried, and what that leaves open is said |
| V14 | fixed in part | `signedAt` has a lower bound and both facts are named as the caller's word; `delivered` is not taken from the call, since a resumed run is not the session that delivered |
| V15 | fixed | new refusal `case_not_drawn`; the store's id ledger tells |
| V16 | fixed | an entry on every edition says `through` which, and is stale once another is published |
| V17 | fixed | `EntryCapture` has a grade; the two departures are stated, and one is question 6 |
| V18 | fixed | `EntryDay`, and new refusal `entry_misdated` |
| V19 | fixed | a grant and its end cannot be taken back; entries that name the grant stand |
| V20 | fixed | `docketEntryAt` |
| V21 | fixed | every chain finding, document and observation has its own signature; `signaturesOf` gives them |
| V22 | fixed | the reason a contradiction's side is never linked (`dj60qc`) is given, the proposed fold is corrected, and a link gives a move |
| V23 | rejected | the scheduler's `heal` is called on any request and arms a wake that has already come (`8v5qqb`), as this one has; the comment now says so |
| V24 | fixed | the missing refusals are listed; a holder of standing may now have a statement listed (`ta9082`) |

### Contract changes

No other package's contract uses this one (`grep` over `packages/*/*/contract.ts`), so no notice is needed.

- **New:** `orderedWords`, `EvidenceUnsigned`, `clearEdition`, `clearEntry`, `readyEdition`, `readyEntry` and their values, `EditionRefusal`, `EntryRefusal`, `RefusalDetail`, `CaseNotDrawn`, `WordsUnderOrder`, `FileNotCarried`, `EntryDay`, `EntryMisdated`, `PartSignature`, `signaturesOf`, `docketEntryAt`, the `linked` move.
- **Changed:** `SignedEdition`, `verifyEdition`'s detail, `filesOwed`, the carrying functions, `publishEdition`, `appendDocketEntry`, `NextEdition`, `EntryCapture`, `OrderedPart`, `EntryBody`, `DocketEntry`, `nextDocketEntry`, `Withholding`, `Stamp`, `ShownDocument`'s promise, `Naming`, `Move`, and what `EditionStale`, `EntryStale`, `EntryFinal`, `OrderUnmatched` and `MaterialUnderOrder` mean.
- **Gone:** `CarriedFile`; `FilesDiffer`, now `FileNotCarried`; `SigningInFuture`, now `SigningMisdated`.

`slice/case-document` needs two more things, listed in `publication.md`: a place in the case file for the signatures of evidence and of questions deeper in the chain, and a way to withhold a finding's role and strength in `PreviousEdition`.

### Tests the build owes for these

- V1, V2, V6, V9: one order on a document and one on a claim, then every read, file, stamp and entry searched for the words, in the next edition, a second case and a quoting entry.
- V3, V4: a next edition with `orderedWords` publishes; one with the words, and an order's entry that repeats them, do not.
- V7: an order on case A's docket stamps case B's edition, and names A.
- V11, V12, V13: a file never carried; each refusal met before any file is held; a key revoked while files are carried.
- V14, V15, V18: each bound on a date, and an id never drawn.
- V16: an edition published between a withdrawal's signature and its commit.
- V19, V20, V22: a grant taken back is refused; an entry read by number; a link's move.
- V21: a document's signature missing, extra, or over another digest.
- V23: a publish that stops before `armCaseFiles`, then an ordinary request.
