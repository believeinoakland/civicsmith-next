# The published record's contracts: what item 316 settled

22 December 2026. The contract changes `FOR-BOB-published-sorted.md` lists for `slice/publication`, `slice/network` and `slice/public-read` (harvest map §6 item 316), and the new pure package `slice/seal-format`. Contracts and notes only; no code exists for any of them, and no test was run. Canon notices met: `nhdjd0y69`, `nnfej9mkh`, `n2yftnw4z`, `ne58c8539`.

Unchanged, since they wait for Bob: destroying a published file, `19f91f`, and a withheld source at grade D.

## The new package

**`slice/seal-format`** (canon `2bq4zc`): the form of a weekly seal and of its opening, moved out of `slice/network`.

- **Tier.** Slices, beside `slice/case-document`. It can't be a foundation: it uses the ids, digests and slug of `kernel/grammar`, which is above that tier (`r5xmbv`), and it holds a specification in words, which a foundation doesn't (`6dcx6m`). A package of the slices tier may be used by others of the same tier without a cycle (`pg6v0z`).
- **Name.** It holds the form of a seal, as `slice/case-document` holds the form of a case.
- **What moved unchanged:** `SealWeek`, `weekOf`, `weekSpan`, `SealFormat`, `SEAL_FORMAT`, `SEAL_DEPTH`, `SealedWork`, `SealPlace`, `weekStatement`, `OPENING_LINES`, `OPENING_BYTES`, `Opening`, `openingSpecification`, `readOpening`, `checkOpening` and their codes.
- **What is new:** `readWeek`, to read a week back from a table; `SealedProject`, once an unnamed part of `Opening`; `workDigest`, `projectDigest`, `pairDigest` and `rootAt`, so that the package that seals and the one that checks have one maker of each digest; `writeOpening`; `SEAL_TOKEN_BYTES`.
- **What changed:** `Opening` names its case and edition itself instead of through `slice/publication`'s `EditionRef`, since that package carries the store.
- **What stayed in `slice/network`:** which work counts (`WorkCounted`), which weeks open (`OpeningMade`), and when.

The fold is `ctk6nxvdy` (`docs/canon-index/population/rulings/fold-316e.json`).

### Text for the harvest map

> **The weekly seal's format is a package of its own, `slice/seal-format`** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243, carrying out item 316 (g); `../engineering/slices/contracts/published-changes.md`). It is pure: the week, a line of a seal, every digest, the text a timestamp is over, an opening's text and its check, and the published specification. `slice/network` seals and opens by it, `slice/public-read` serves the openings, and `tool/case-checker` checks them. It stands in the slices tier beside `slice/case-document`, since it uses `kernel/grammar` and holds words, neither of which a foundation may. *Tradeoff:* one more package, against a stranger's checker that carries a database or a second copy of the digests. With it: administrators are told that a week has gone 14 days without its timestamp, but not which week, since of a hidden project an administrator sees only its existence, name and owners (`nvzqqy`). *Tradeoff:* they learn less, against learning when a hidden project was worked on. Folded as `ctk6nxvdy` (`fold-316e.json`).

## What changed

### `slice/publication`

| Change | Why |
|---|---|
| `orderedWords` is gone. `nextEdition` gives a title, claim, role or strength that an order withholds as withheld by that order. The docket's quotation of what changed uses the format's own words | Limit 17; `t5w5rx`. The words and the withheld form are `slice/case-document`'s |
| An order that names a finding's role or strength also withholds it in what the next edition says of this one | Found on rereading: an order entered after the next edition would have left the same statement showing there |
| `filesOwed` names a workbook's cleaned copy and the readings of a calculation's identifiers. The manifest has every signature: documents, observations and the chain's questions | Notice `ne58c8539` (`fp4kz9`) |
| No file of a standard whose text isn't free is owed, and one is refused (`file_not_named`). `whereIs` says such a document is named and not carried | Notice `n2yftnw4z` (`rjqgja`, `z2ae71`) |
| `PublicationStart.displayName`, and `PublishedEdition.displayName`: the team's name as it was at publication, in the manifest and the complete edition | `j4vjy6`: the case shows "the name as the team called itself when it published". Read in the commit, so no caller can give another |
| `CASE_PART_BYTES` keeps a part within the published limits for an archive (500 MB, 2 GB unpacked, 10,000 files), not the 256 MB a Worker reads at once | Limit 31; `m6fqwb`, `w55c14` |
| `readPosition`, `PublishedList`, `position_unknown` | A position comes back from strangers. It is judged by its form alone, so the answer tells nothing of what is published or withheld |
| `publishedFileSize` | An empty file has no range to read. A withheld file's size isn't told |
| `signingKeys` | The key list reads it at each answer. A key that signed only a member's account of a document isn't in it: listed, it would let a case signed by any contributor pass as the team's |
| `anyFindingWithheld` | A finding's page says it without walking every case |

### `slice/network`

| Change | Why |
|---|---|
| The seal's form is imported from `slice/seal-format` | Q8 |
| `sealsBehind`, an administrator's look, and `SEAL_LATE_DAYS` (14). It says whether the seal or only the timestamp is lacking, and why | Limit 70. It is a look and not a queue item: no act of a member's would bring the timestamp (`13278s`) |
| It never says which week | Found on rereading: a week is sealed only where members worked, so naming it could tell an administrator when a hidden project was worked on (`nvzqqy`) |
| `NetworkStart.ops`; `registration_refused` in place of `consumer_unregistered` | It now provides an op |

### `slice/public-read`

| Change | Why |
|---|---|
| Why a team exists may have 100,000 characters (`accountWhy`) | Limit 38; `58segb` |
| The domain is asked through `intake/fetch` (`fetching`). `DomainAsker` and `DomainAnswer` are gone | The sorted page |
| A check that could not begin is no verdict: `DomainUnasked` says why (`host_held`, `requests_spent`, `own_hosts_unread`). After `DOMAIN_STANDS_DAYS` (3) with none made, the verdict is `undetermined`, for `not_checked`, worked out at each reading, so it holds even if no consumer ran | Notice `nnfej9mkh` (`j9bded`) |
| `PUBLIC_READ_ITEMS`: a Status item tells administrators that the domain is no longer shown, and offers `checkDomain` and `claimDomain` | Limit 40. It goes through `kernel/notice`, since an administrator can act on it |
| `/public/cases/<case>/editions/<edition>/seals` (`SealsPage`, `readOpenedSeals`), filled by a third consumer, `public-seals`. Each opening is also a file, by its digest, so a reader can hand it to the checker, and `checkFingerprint` knows it | Item 316 (f). The door still reads the published scope alone |
| An opening with a line whose naming an order withholds is withheld whole, its week unsaid. Where the whole edition is withheld, so is the number of openings | `t5w5rx`, `m3nb22` |
| The page says that none was opened so far, never that no work was done; and that lines stay closed is not said | `t3ek38` |
| The seal's specification is served with the case file's | Q8 |
| `CheckerBuild.releasedAt`: the page leads with where the release publishes the program, then gives the team's own copy. `sealFormats` | Notice `nhdjd0y69` (`k08bds`), limit 52 |
| The key list counts a published notice, once notices are built | `tsdy52` |
| A finding's page says that `next` stands after the last edition listed | Found on rereading: a position taken from `publication` after an edition left out would name that edition's place |
| A case is headed by the name of its publication; the page around it, by the team's name now | `j4vjy6` for the first, limit 44 for the second |

## What a member or a reader meets that the canon does not state

For the coordinator (`RULES.md` 4). Each follows from what was settled.

- A domain also stays shown, for up to three days, while the team's own pace holds its host. The canon named only two causes, requests spent and unreadable addresses; the reason is the same, and `j9bded` now names all three (item 320).
- One line under an order hides the whole opening it is in, up to 100 lines. *Cost:* other lines go with it. An opening can't be cut without being another text.
- Administrators learn that a week lacks its proof, not which one.
- An administrator can dismiss the domain's notice but not switch it off for others.

## What other packages must do

| Package | Change |
|---|---|
| `slice/case-document` (under way) | Nothing more: its branch has `WithheldByOrder` in `PreviousEdition`, `orderedWords`, `material_signature`, `workbook`, `passages_only` and the manifest's `displayName`. **When it merges:** `slice/publication` takes `OrderRef` from it in place of its own, and its notes on `nextEdition` become checkable by type |
| `tool/case-checker` (under way) | Import `slice/seal-format`, and take openings beside a case file. For each: `readOpening`, `checkOpening`, and what neither can judge: its team, case, edition and project are the case document's, and each line's record is one the document names. Say what an opening does not prove, by `Opening`. Its bounds for a part are the published limits of `archive`, as `CASE_PART_BYTES` has them |
| `found/signatures` | A token's imprint checked by itself against a digest, for `timestamp_differs`. `claude/below3` reads the instant (`timestampInstant`) but checks the imprint only of a whole response |
| `intake/fetch` | `callService` gives the status with `body_too_large`. Until then a domain whose "not found" page is large reads `undetermined`, not `absent`. **When `claude/below3` merges**, `AttestFailure` gains `other_request`, and `SealHealth` and `SealLate` take it with no change here |
| `kernel/record`, `kernel/authority`, `kernel/credentials` | As the sorted page lists; nothing here changes it |
| `dist/bundler` | Publishes the checker's program and digest with each release, and gives that address in `CheckerBuild.releasedAt` |
| Composition root | Gives `slice/publication` the display name through a function that asks `displayNameOf` when it is called, since `slice/public-read` starts later. Binds `PUBLIC_READ_ITEMS` to the catalog and gives the hold. Starts `slice/network` before `slice/public-read`. Lists `claimedHost` among the team's own hosts at each asking. Gives `network` its hold on ops |
| `edge/words` | Words for `DomainItemCode`, for `sealsBehind`'s codes, for what an opening does not prove, for the display name's not being signed, and for `none opened so far` |
| `slice/case-signing`, when written | Says before signing which weeks open (`weeksToOpen`), as `t3ek38` asks |
