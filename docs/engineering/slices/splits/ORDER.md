# The order of the splits, and the held pull requests

Written on paper, 24 December 2026, after reading the 25 drawings together (rulings 525, 528 and 529); the 26th, `norms`, was put in afterward. Nothing was built or run. Brought into line the same day with item 530, by which capture, acquisition and the docket are written anew. What becomes of the other held pull requests is still a proposal, Bob's or the session's to decide.

**In short: 74 pieces, 14 waves, 150 jobs:** 26 for contracts, 74 for pieces, 50 for users and landings. 33 pieces are written, 41 moved. (Before item 530: 68 pieces, 21 and 47, and 127 jobs. The ones more are `docket-inbox`, `addresses`, `captured-files` and `people`, wave 3's two jobs for users, and one for the users of `people`. Since 25 December also `patterns` and `source-parts`, three jobs more for the users of capture, and four for wave 5's, whose three families share one chain of three; and by the contracts of waves 6 and 7 five and two more.)

**Where it stands** (25 December 2026, `main` at pull request 579):

- **Waves 1 to 3 are complete.** The last to land were `slice/ai-use` (547) and what stays in `intake/fetch` (544).
- **Wave 4:** the contracts of all three families are written and folded. On `main` are `captured-files` (542), which nobody starts yet; the starts of capture's pieces (546) and the first of the four jobs for its users, with the archive worker bound (569); `interest-checks` (562) and `people` (575) with their code; the starter of norms (550) and its users (558). What is left: three jobs for capture's users, its four pieces, which land together, then 403; `organisations`; the two pieces of norms.
- **Wave 5:** the contracts are written (548, 549, 552) and folded (551, 557, 559). On `main` are the starts (566), the second job of the users (579), `found/part-locks` (567), and of the two classes of a table `leaves_locked` alone (565): `complete_copy_only` isn't built until Bob answers `qs50tj6m6`. What a refusal's detail names reaches the caller (568), so nothing on `kernel/ops` holds `analysis` any more. What is left: the third job of the users, then the pieces.
- **Wave 6:** the contracts are written (561) and folded (563). On `main` are the starts of `text` and `interpretation`, with the one starter of the family for the tests' worlds. What is left: `judgeBytes` of `intake/file-safety`, the three jobs for the users and their worlds, then the three pieces, which land together, and one job after them.
- **Wave 7:** the contracts of both families are written (571, 573) and folded (574, 578), but for one sentence on the log of looks that waits for Bob ([`w7-operations-contracts.md`](../port/owed/w7-operations-contracts.md), "Held"). No code has moved.
- **Wave 8:** both contracts are being written.

## How a split goes

A job changes at most five packages and ends in one pull request (489). Some packages have up to 30 users, and an item that moves *above* the old package can't be passed on by it. So the names go first:

1. **Names (wave 1).** Each new piece of a package with code is made as a package that only passes its items on from the old one, handles by a second name. Nothing else changes, and the program is whole at every merge. `names.test.ts` of `app/plane` must first learn that an op passed on is one op and not two.
2. **Users (wave 1).** Each user takes its items from the new names, once for all families. Without step 1 this would be 53 jobs, family by family, and some landings of 20 packages and more.
3. **Contracts, one job a family.** All its pieces' contracts together, new promises included, read against the whole of today's by somebody else, before any code. What the `*-build.md` designs ask of a package goes in here. The size is measured then: **over 100 KB no code is written; over 90 it is cut again.** So the drawings' two pieces became three for `analysis` and for `sources`.
4. **Pieces, one job each,** from the lowest up, each checked blind and whole; two checkers from 75 KB. But in the family of `fetch`, `addresses` lands first, then `attestations`, `member-sign-ins`, `fetch`, since `fetch` can't lose an item before the piece above holds it. In that of `organisations` the pieces above land first too, `interest-checks` and `people`, and `organisations` ends with what is left. In that of `capture`, `captured-files` lands first, by itself, then the other four together. In that of `sources`, `source-parts` lands by itself, after the other two. Where the code is moved, each lands by itself. Where it is written or comes from a held branch, the family lands as one pull request, for the old package goes whole: its pieces and `app/plane`, five at most. What a held pull request changed in other packages is carried over in the wave named below, each change checked blind.
5. Then the old name stops passing on. `kernel/record` and `kernel/authority` go on passing on what went beneath them, for good: 48 and 44 packages use them.

`record-declared` and `members` need no step 1, `docket-signing`, `docket-inbox`, `interest-checks`, `captured-files` and `addresses` have no users to move, and the four slices without code get their new contracts at once in step 3.

## The waves

**M** moved: code by uncompacted builders, on `main` or on the branch named, cut and moved as it is; that of `ai-accounts` on the conditions of item 557. **W** written from the contract: never built, thrown out (481), a compacted builder's (482, 495), or held and not moved (530). Within a family the order is as listed. "Contract first" names what must be exact before the rest of the family starts.

| Wave | Families side by side | Contract first | Jobs: contracts + pieces + others |
|---|---|---|---|
| 1 | 29 new names; 55 users; the readers of files (398, 404, 411, then what 405 changed under `found/`) | none | 0 + 0 + 19 (6, 11, 2) |
| 2 | **M** `record-declared`, `record`, `passages`; **M** `members`, `authority`; **M** `case-facts`, `case-document`, `case-judging` | what is declared, as the record asks it; where a member stands | 3 + 8 + 0 |
| 3 | **M** `time`, `calendar`; **M** (400, its part of fetch, with `kernel/provenance`) `addresses`, `attestations`, `member-sign-ins`, `fetch`; **M** `ai-catalog`, `ai-accounts`, `ai-use` | an event as the whole team sees it; `registerMemberPlaces`; what was used of an account; how the gateway is told of a team's own AI (534) | 3 + 9 + 2 (users of `calendar` 1, of `attestations` and `member-sign-ins` 1) |
| 4 | **W** `captured-files`, `capture`, `gathering`, `review`, `withholding`; **M** `interest-checks`, `people`, `organisations`; **M** (396, its part of norms) `norms`, `norm-binding`; 403 lands | filing a document in an open transaction, and the slot after it; `takeUpInNorms`, and the slot beside norms | 3 + 10 + 9 (users of capture 5, of people 1 and of norms 2, all before their family lands; 403) |
| 5 | **M** (406) `inbox`, `sources`, then **W** `source-parts`; **M** (396) `datasets`, `analysis`, `patterns`; **M** (401) `public-docket`, `publication` | the kind `answer`; a table's rows whole; the slot by which an order's reach is asked, written out in full; the two classes of a table that travels locked, in `kernel/store` | 3 + 8 + 6 (one chain of three for the users of all three families; two of sources and one of publication; below) |
| 6 | **W** `text`, `interpretation`, `acquisition` | the landing; `judgeBytes` of `intake/file-safety` | 1 + 3 + 6 (`file-safety` 1; the starts, users 2 and worlds 1, all before the family lands; 1 after it) |
| 7 | **M** `standing-acts`, `operations`, `sweeps`; **M** `content`, `renditions` | `registerActKind`; for `content`, wave 6 | 2 + 5 + 2 (users of `operations`, 1 before `standing-acts` and 1 after the family; the worlds of `content` go with wave 6's users) |
| 8 | **W** `inquiry`, `question-reading`, `citing`; **W** `follow-readings`, `following`, `watches` | `HeldQuestion`, `writeHeld`; `registerFollowed`, and who gives the order of what is due | 2 + 6 + 0 |
| 9 | **W** `found/register-files`, `registers`, `register-imports`; **M** `import`, then `import-arrivals` and `import-lens`; **M** `contradiction`, `contradiction-acts`; **M** `case-drafts`, `review-copies` | the five promises of comparing and filing rows; `keepEdition`; `raiseCandidate`, `keepAct`; the slot of a draft's copy | 4 + 10 + 0 |
| 10 | **W** `docket`, `docket-inbox`, `docket-signing` | what a filing would be, judged before it is filed; the slot by which an expunged filing takes its suggestion. Otherwise the contracts stand, from the branches of 407 and 410: the docket's is divided, and both take the new names | 1 + 3 + 1 |
| 11 | **W** `understanding`, then `reevaluation` and `aspirations` | `decisionsBy` | 1 + 3 + 1 |
| 12 | **W** `project-stances`, `project-journal`, `projects` | `gate`, `registerLife` | 1 + 3 + 2 |
| 13 | **W** `case-evidence`, `case-checks`, `case-preparation` | `reachOf`, `materialOf`, `composeCase` | 1 + 3 + 1 |
| 14 | **W** `action`, `litigation-holds`, `action-dates` | `ActionHeld`, `entryIn`, `registerLawCites`; cut again if `action` passes 90 KB | 1 + 3 + 1 |

- **Side by side:** the families of a wave, except that they land one after another, since each touches `app/plane`. In wave 2 the record lands first. Contracts may be written a wave ahead. A family need not wait for the whole wave before it, only for the packages it uses: `ai-accounts` can go at any time after wave 1, `case-document` too; `publication` waits for `capture` only by the fault of 401.
- **What each wave makes stale.** After wave 1 the items keep their text and their names, so users run their tests once and have nothing to change. Users that must change are counted above as "others": in wave 3 those that take a new handle in their start, each job before the code moves (`calendar`: `obligations`, `norms`, `following`; `attestations` and `member-sign-ins`: `capture`, `docket`, `network`; and the tests' worlds), after `capture` those that #400 names (`file-safety`, `sources`, `operations`, `following`, `restore`; tests of others), after `norms` the tests' worlds of `obligations`, `standards`, `analysis`, `judgments`, `law` and `policies`, and of `case-drafts`, `contradiction`, `docket`, `following`, `import`, `inquiry`, `registers` and `steps`, with `tools/world`: all of them start norms, none can wait, and all move before the code by one starter, before `analysis` the tests' worlds of `case-drafts`, `contradiction`, `docket`, `import`, `inquiry` and `steps`, which start it by hand, before `sources` the same six, before `publication` these with `network`, `public-read` and `restore`: all nine move in one chain, before `acquisition` the starts of `find`, `content`, `contradiction`, `operations`, `following` and `inquiry` and the worlds of these and of `registers`, `docket`, `import`, `case-drafts`, `steps`, `standing`, with `tools/world`, none of which can wait, and after it `find`, `content`, `contradiction`, `operations` and `ui/document`, for what the new contracts tell, before `standing-acts` the starts and worlds of `following`, `import` and `registers`, and after it `ui/intake`, before `content` the ten worlds that start it, with it `inquiry` (ahead of it) and `standing` (in its landing), and after it `ui/document` and `ui/find`, after the docket the root and the words, and after waves 11 to 14 the packages that have a contract alone, `filings` and `ui/settings`.
- **In wave 4 the users of `capture`, `people` and `norms` move first.**
  - *Capture:* today each new handle is `Capturing` by another name, and when the code lands they part. So `gathering`, `review` and `withholding` first get their own start and handle on `main`, while they still pass their items on. Then each user takes the handles, and each test's world starts the pieces through one starter, `startCaptureFamily` of `tools/world-capture`: five jobs, the starts (546) and four for the 15 packages that were left. The landing then changes the pieces, `app/plane`, `edge/words` and the starter. The archive worker is bound ahead of it, with the first of the four. Only `file-safety` takes the handle of `captured-files`, and it changes its start in this wave anyway.
  - *People:* one job makes `substrate/people` as a package that only passes its items on, and moves `slice/export`, `ui/subjects`, `ui/find` and `ui/intake` to it, with `peopleOf` in `tools/world` for the tests of `analysis`, `obligations` and `export`.
  - *Norms:* two jobs. The first gives `norm-binding` its start on `main`, while it still passes its items on, and makes one starter of norms and binding for the tests' worlds. The second brings each user and each world into step at one stroke: the four users take `bindings`, and the thirteen worlds that are left (that of `policies` moves with the first job) the starter, so no world is opened twice and no package's tests run twice for it. The landing then changes the two pieces, `app/plane`, `edge/words` and the starter, and one line each of `slice/following`, of `ui/subjects` and of the tests of `standards`.
  - *Where the starters stand:* each in a package of its own beside `tools/world`: `tools/world-capture` and `tools/world-norms`. `tools/world` rests on packages whose own tests need the starter (for norms: `obligations`, `analysis`, `policies`, `contradiction`, `inquiry`), and Turborepo refuses such a circle. Each rests only on what its family rests on.
  - Which user takes what: [`w4-capture-contracts.md`](../port/owed/w4-capture-contracts.md), [`w4-organisations-contracts.md`](../port/owed/w4-organisations-contracts.md) and [`w4-norms-contracts.md`](../port/owed/w4-norms-contracts.md), "Owed by others"; how a world takes the starter of norms: [`w4-norms-starts.md`](../port/owed/w4-norms-starts.md), "Owes".
- **In wave 5 six jobs stand beside the contracts and the pieces.** Each is on `main` before what it is named with, and `main` is whole after each.
  - *The users of the three families, one chain of three jobs for all.* Six of the nine worlds, those of `case-drafts`, `contradiction`, `docket`, `import`, `inquiry` and `steps`, stand in all three lists. Family by family each would be opened three times and its package's tests, the longest there are, run three times; three units side by side would meet in the same files. So the starters of all three stand first, and each package is opened once.
    1. *The starts.* `inbox` and `public-docket` get their own start while they still pass their items on, `datasets` and `patterns` their declaration, and tests one starter a family, each in a package beside `tools/world`, as in wave 4: `tools/world-sources`, `tools/world-analysis`, `tools/world-published`. The last has the tests' publishers too.
    2. `docket`, `public-read` and `case-drafts` take the new handles from `app/plane`, and their worlds and that of `contradiction` the starters. After the users of capture and of norms, whose jobs open the same files.
    3. The worlds of `import`, `inquiry`, `steps`, `network` and `restore` take them, and `ui/published` three types in a line.
  - *Then each family lands* in one pull request that changes its pieces, `app/plane`, `edge/words` and the inside of its starter, and no world; publication's changes `docket` too. The three in any order, one after another; analysis after the job on `kernel/ops` by which a refusal passes on what its detail names (568), which isn't counted.
  - *Sources, two more.* `kernel/store` gets the two classes of a table, `complete_copy_only` and `leaves_locked`, with `slice/export` and `edge/words`, before that family lands; checked blind. The second is in (565); the first waits for Bob's answer to `qs50tj6m6`, and no table is sorted into it before. `found/part-locks`, a new foundation for the cryptography, with the comment of `kernel/credentials`, at any time after it; last `source-parts`, by itself. Nobody uses it before `slice/export` makes a complete copy.
  - *Publication, one more:* a second landing, by which one document is deleted from an edition that stays (item 606), with the note that tells of it.
  - In full, with who takes what: [`w5-sources-contracts.md`](../port/owed/w5-sources-contracts.md), [`w5-analysis-contracts.md`](../port/owed/w5-analysis-contracts.md) and [`w5-publication-contracts.md`](../port/owed/w5-publication-contracts.md), "Owes"; how a world takes the starters, and what is left to each landing: [`w5-starts.md`](../port/owed/w5-starts.md), "Owes". Where a contracts' page counts the jobs family by family, this chain stands in their place.
- **In wave 6 six jobs stand beside the contracts and the pieces,** as in waves 4 and 5: each new handle is `Acquiring` by another name until the code lands, and `main` is whole after each job.
  1. *`intake/file-safety`,* alone: `judgeBytes`, `soundSince` and the daily look. Before the pieces.
  2. *The starts.* `text` and `interpretation` get their declaration, readings, start and handle while they still pass their items on, and tests one starter of all three, `startAcquisitionFamily` of `tools/world-acquisition`, a package beside `tools/world` as the others are.
  3. *Users:* `content`, `contradiction` and `inquiry`, with their worlds, `tools/world` and `app/plane`.
  4. *Users:* `find`, `following` and `operations`, with their worlds, the world of `registers` and `app/plane`.
  5. *Worlds alone:* `docket`, `import`, `case-drafts`, `steps`, `standing`. All three after the users of capture, whose jobs open the same files.
  6. *After the family has landed:* `find`, `content`, `contradiction`, `operations` and `ui/document`, for what the new contracts tell.
  - The landing, before the sixth, changes the three pieces, `app/plane`, `edge/words`, the inside of the starter and the list in `slice/restore`'s test, and no world.
  - Who takes what, and how a world takes the starter: [`w6-starts.md`](../port/owed/w6-starts.md), "Owes"; why, and what the landing owes: [`w6-acquisition-contracts.md`](../port/owed/w6-acquisition-contracts.md).
- **Added to wave 3 by item 534:** the contract job of `ai-accounts` also takes in `fleet/keyholder`, whose contract and code change: Civicsmith tells the gateway of an AI a team brings itself. What each must promise stands in [`ai-accounts.md`](ai-accounts.md). The jobs above don't count it. The custom providers of *listed* AIs are no part of it: the installer makes them (item 535), and the job only says so in the comment on `KeyDoor.custom`.
- **Not counted:** what a blind check sends back; a piece split again (3 jobs or so); the canon's entries for 49 new packages and their keys, which the architecture role folds before a family lands; what the designs ask of `money`, `obligations`, `steps` and `guides`; and the six slices never built that stand under 100 KB: `determinations` before wave 14, then `case-signing`, `filings`, `escalation`, `plans`, `assistant`.

**The likeliest to be compacted,** in this order. All are written. For the pieces of item 530 the first figure is what the held code came to when it was first whole, four fifths to nine tenths of what it is now, after its mends, which is the second. A new writing may come out shorter or longer. The other figures are the drawings' estimates. No tests are counted. The largest built singly without compaction had 350 KB, with contracts of 33 and 93.

| Piece | Source, KB | Contract, KB | Where it is cut next |
|---|---|---|---|
| `gathering` | 300 to 345 | 81, measured | archives (about 50 of source, 6 of contract), then uploads |
| `capture` | 216 to 256, `captured-files` being out | 88, measured | none is drawn |
| `interpretation` | 265 to 304 | 80, measured | proposals and stated readings (48 and 19) |
| `acquisition` | 260 to 295 | 68, measured | calibration (27 and 11), which can then stand lowest |
| `follow-readings` | 275 | 66 | reading and comparing rows, as a package of `found/` (about 80) |
| `registers` | 230, `register-files` being out | 74 | no further cut is drawn |
| `action` | 225 | 94 | what an action says, and its course (contracts of about 47 and 60) |
| `docket-signing` | 215 to 246 | 75 | none is clean; "deleting for cause" was looked at and turned down |
| `text` | 190 to 220 | 90, measured | none is drawn |
| `understanding` | 195 | 74 | what the system noticed (contract about 19) |
| `case-checks` | 190 | 65 | its composing half; not drawn |
| `docket` | 130 to 170, `docket-inbox` being out | 82 | none is drawn |

`review` (115 to 130), `withholding` (85 to 95), `captured-files` (about 44) and `docket-inbox` (about 40, a guess) are small. The first cut takes little from the largest: `gathering` without its archives is still 250 to 295. So if one is compacted, its next cut may need a second.

**The docket is cut before it is written** (decided by the session, 24 December 2026): its contract is 95.4 KB, step 3 cuts anything over 90 again, and nothing of it is written now. `docket-inbox` comes out, as drawn in [`docket.md`](docket.md).

**Canon entries.** `docket-inbox` has none yet, since wave 1 makes no name for it; it gets one, with its keys, before wave 10 lands. `addresses` has its own since 25 December (`6g04pm`), and so have `captured-files` (`9rk3s8`), `people` (`7nmas2`) and `interest-checks` (`b62mnn`), whose key lists come with their folders. `patterns` has one too (`7gn8qh`). So have `source-parts` (`p3j3mz`) and `part-locks` (`7y9861`), whose key lists come with their folders. The 29 names of wave 1 have theirs since 24 December (item 529); each implements what its old package does until the keys are divided. When a family lands, its old package's own entry is reworded and the keys divided, and with them, where they name it: `ybn987`, `ywmjnp`, `py1ncz`, `xr1qja`, `xcrk91`, `kp42a9`, `prhh8k`, `djmt8c`, `q74d9r`, `rrmfw0`, `n86pp6`, `fzfabr`, and the `see` links of `s614wy` and `cn8n77`.

## The held pull requests

None of the eleven merges as it stands: 525 forbids landing one with a fault, and 528 landing a contract over 100 KB.

### Decided: 400, 405, 407 and 410 are written anew, and 406 is moved (item 530)

- **Written anew, eleven pieces:** `captured-files`, `capture`, `gathering`, `review`, `withholding` (400); `text`, `interpretation`, `acquisition` (405); `docket` and `docket-inbox` (407); `docket-signing` (410). Each from its contract alone. **Whoever writes one opens neither the held code nor `main`'s** (`BUILDERS.md`, rule 9), nor the pull requests' descriptions, which tell how that code works.
- **The contracts stay.** The contract job (step 3) takes them from the branches and divides them as drawn.
- **406 is moved,** into `inbox` and `sources` (wave 5): it changes a package on `main` and rebuilds none. `source-parts`, which it has nothing of, is written.
- **The checkers of these eleven get the faults already found,** each those of its own piece, by the contract item they name. As with a builder's account (rule 7), they read them once their own findings are written:
  - The whole readings, as the checkers returned them, on the branch `claude/p11-evidence`, in `docs/engineering/substrate/workflows/evidence/readings/`: capture 42 findings, acquisition 42, docket 30, docket-signing 28.
  - The earlier docket's checks, on `claude/p9-docket-evidence`, in `docs/engineering/slices/port/owed/p9-docket-qa/`.
  - What was found after those readings stands only in the descriptions of the four pull requests, under "How it was checked" and "Left open". Most of capture's was about which attempt the log of looks is told of, and most of the docket's about a file cut from a redacted archive.
- The four branches stay. Each pull request is closed unmerged once its last piece, and what is carried over from it, has landed.

**What the four changed in packages they don't rebuild** is carried over as 406 is: the change is taken from the branch, fitted to what `main` then has, and checked blind. By comparing the branches:

| From | Package | What changed | Carried over |
|---|---|---|---|
| 400 | `intake/fetch` | each answer says whether the source was asked (`SourceAsked`) | wave 3, in the pieces of `fetch` |
| 400 | `kernel/provenance` | no two receipts of a document have one instant | wave 3, in the pull request of the piece `fetch` |
| 400 | `slice/operations`, `slice/following` | `capture_stopped` counts as a stop of our own | wave 4, users of capture. `following` is written anew in wave 8 and keeps it by its contract |
| 400 | `app/plane`, `dist/bundler` | the archive worker is bound and named | wave 4, both brought forward: with the first job of capture's users, ahead of its landing. `largeArchives`, by which gathering uses it, comes with the landing |
| 400 | `edge/words` | words for capture's new codes, and three refusals worded anew | wave 4 |
| 400 | the tests of 16 packages, and `tools/world` | one line to start capture; in `file-safety`, `restore` and `registers` a few cases too | wave 4, by the new contracts, since each piece now has a start of its own |
| 405 | `found/formats`, `found/formats-pdf`, `found/reading`; comments of `found/readers-civic`; their words | which lists a note spoils (`apart`, `misses`), a page read in part, `file-unavailable`, what a PDF's page source answers | wave 1, a job of its own, after 398, 404 and 411 |
| 405 | `edge/words`, one test of `slice/content` | acquisition's words; a page and rectangle compared, not a `ref`'s words | wave 6 |
| 407, 410 | `app/plane`, `edge/words`, `tools/world`, the root's `tsconfig.json` | the docket's packages started, their words, and more that a test's edition can state | wave 10 |

**`slice/publication`** and the tests of `public-read`, `inquiry`, `case-drafts`, `network` and `import` differ on the docket's branches too, but by 401's commits alone (and, in three of those tests, 400's one line). They come with 401.

### Still a proposal: the other six

**The rule I propose:** the branch stays, and its pull request is closed unmerged once its last piece has landed. Its contract is the source of the pieces' contracts, and its code is moved, not written again. Each piece is checked blind, whole, as if new, with the branch's "Left open" list given to the builder: each line is mended, or shown to be no fault (526). **If a piece's first check finds more than three serious faults, its code is left and the piece is written from its contract.** I would hold 406's two pieces to the same measure.

| Pull request | Proposal | Cost |
|---|---|---|
| 398, 404, 411 | **Landed first, together, as one,** with today's `intake/acquisition` and `found/reading` mended in the same job: `styles-untold` counts as no loss of text, the two new codes are told to members, web links are kept out of `besideText`, `textLost` is read. That ends the faults they name | 1 job, in `acquisition` on code that is replaced in wave 6. Waiting for wave 6 instead costs no job, but holds 396 and lets `found/formats` drift |
| 396 | **Contract kept, code moved** into `datasets`, `analysis` and `patterns`; its one fault (numbers kept as text) is mended there, once 398 has landed. Its change to `substrate/norms` (100,586 bytes) lands a wave earlier, in the two pieces of `norms` | waves 4 and 5 |
| 403 | **Landed as it is after wave 4,** its imports mended. No known fault; it waited for a fault of `main` in capture. Its lines in `slice/registers` go when that is written; the promise stays | 1 job |
| 401 | **Contract kept, code moved** into `public-docket` and `publication`. Its fault (what was deleted as unlawful can come back by another document of the same bytes) is mended with what the new capture tells. Its commit 4a843341 alone (a docket entry says that it carries a cleaned copy) goes to `main` now, in a job of its own (533; under way on 24 December), and isn't carried over again | wave 5, in the chain of the three families' users, and a second landing |
