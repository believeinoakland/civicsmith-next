# `slice/import`: findings of the blind check

Judged against the canon entries the package implements, `contract.ts`, the contracts of its dependencies and the four standards groups. The package's own tests were not run. Probes ran in workerd over the package's own test world, outside the repository; "probed" says that one showed it, "read" that it is from the code alone. Paths are under `packages/slice/import/`.

## Defects

### V1, defect: a withdrawal refused once is refused for ever

- Where: `src/docket.ts:110` (`keepEntry`: any held entry that is not withheld is passed over).
- What: an entry first read where the one before it was left out (a stale or shortened page) is kept as `chain_breaks`. When the docket is whole again the same entry verifies, and it is never judged again. Its withdrawal moves nothing, and the reading says `read`.
- Evidence, probed: entry 1 left out, entry 2 a withdrawal: `refused, chain_breaks`. Entry 1 put back and read again: 2 is still refused, `publisher.withdrawn` is `null`, and the acceptance is not raised by it. The same holds of `takes_back_nothing` (read).
- Breaks: canon:4k6wt1, canon:pvj60k, canon:evhzgm; `PublisherStanding`.

### V2, defect: an altered file that comes late takes a sound one's place

- Where: `src/keeping.ts:183` (`addFiles`, `INSERT OR REPLACE` with no look at what is held now), reached from `src/bringing.ts:682` and the `forEdition` branch of `keep`.
- What: what an edition lacks is listed as a bringing in opens its files, and not looked at again as they are kept.
- Evidence, probed: a first bringing in for a missing file holds an altered copy and waits on a publisher that doesn't answer. A second completes the edition with the sound file; all three findings recreate and are accepted. The first then goes on, ends `done, added`, and the finding reads `did_not_recreate`, its acceptance `suspended`, the document `differs`.
- Breaks: `BringingFor` ("a sound copy taking the altered one's place"); `nothing_missing`; canon:q6r1jt.

### V3, defect: a document expunged is fetched and filed again with the next edition

- Where: `src/bringing.ts` (`listFiles` looks for `REMOVED` in the one edition alone), `src/filing.ts:38` (`nextToFile`).
- What: editions of a case share most documents. Nothing remembers that one was expunged but the edition it was expunged from, so another edition brings its bytes back, and files them with capture by itself.
- Evidence, probed: the lease of edition 1 is expunged as unlawful to hold and reads `removed`. Edition 2 is asked for: the lease is `filed` there, as a new document, with no member told.
- Breaks: canon:2tmbhk, canon:tnxf4b, canon:9vk4q9; `ExpungedPlace` ("its file and its text are gone from here").

### V4, defect: an expunged document stays in every copy that had not filed it

- Where: `src/filing.ts:207` (`forgetOne` finds materials by the filed document alone, never by digest).
- What: its own comment says it is removed "from every edition that holds them". One that holds the same bytes unfiled keeps them, and `fileMaterials` can file them again.
- Evidence, probed: a second copy, brought in apart and `held_back`, has the same lease. After the lease is expunged and two days pass, the second still reads `held_back` and the file is still in the store.
- Breaks: canon:2tmbhk; `ExpungedPlace` ("its file and its text are gone from here a moment after").

### V5, defect: what a publisher said of itself is kept again after it was expunged

- Where: `src/keeping.ts:133` (`saidKey(who, what)`), called from `recheck` with `stake_untold`.
- What: the mark is one digest of the identity and the stake together. The team's page gives no stake, so the same identity has another digest there and is kept.
- Evidence, probed: `publisher_says` expunged, `says` is `null`; `checkAgain`; `says` holds the same identity and its words again, with `stake_untold`. The package's own case reads the docket page alone, which gives both. Any change of the stake brings the identity's words back too (read).
- Breaks: `expungeImported` ("Words the publisher still serves are not kept again when they are next read"); canon:2tmbhk.

### V6, defect: the address a case gives itself is taken for one a member gave

- Where: `src/acting.ts:497` (`givenBy` is `member` wherever the edition came from an address, while the address asked is `before?.address`).
- Evidence, probed: edition 1 from files, its keys read at the case's own address. Edition 2 from another address, whose team page gave nothing. Both read `address_of_the_case`. `checkAgain` with no publisher asks the case's own address and marks it `givenBy: member`: the edition is `shown`, no caveat need be stated, its documents are filed by themselves, and the keys' mark stands for the whole project.
- Breaks: canon:bdshj6; `PublisherShown`, `AddressOfTheCase`; rule 8 of the package's `CLAUDE.md`.

### V7, defect: documents of an edition not shown to be its team's are filed with no member's act

- Where: `src/checking.ts:223` (`done` goes back to `waits` whatever `shown` is), `src/filing.ts:38` (`nextToFile` doesn't ask).
- What: an edition that was `shown` and filed by itself, and no longer is, files whatever is added to it later. One that stops being `shown` while its files are being filed goes on too (read).
- Evidence, probed: `shown`, one document filed, one missing; the key is taken off the page; `key_not_listed`; the missing file is sent; it is `filed`, and the history has no `documents_filed`.
- Breaks: `importedMaterials` ("Those of any other edition are filed by a member's act alone"); canon:bdshj6, canon:t036mr.

### V8, defect: a file is recorded as fetched for a member who did not ask for it

- Where: `src/filing.ts:102` (`onBehalfOf: edition.by`, `directedBy` the edition's first bringing in); `HELD` keeps no act (`src/tables.ts`).
- What: a file added by a later bringing in is recorded under the first member and the first act. With several archives, each file is also said to come from the first archive's address (`src/bringing.ts:536`, `files[0]?.got`; read).
- Evidence, probed: ann sends files that lack the lease; bo asks for the case by its address, which adds it. Provenance: `onBehalfOf: ann`, though ann's act fetched nothing.
- Breaks: canon:dn5xhj; `ImportedEdition` of `kernel/provenance`.

### V9, defect: taking a file out of an archive can hang for ever

- Where: `src/bringing.ts:587` (`await first.done`) after `src/files.ts:118` (`putStream` answers `files_unavailable` before it reads the stream).
- What: the checker settles `done` only as the stream is read. Where `putStream` never began, it never settles, and the run neither ends nor fails. `putStream` does that while a file of that digest is being removed, and for 20 minutes after a removal was stopped part way (`DROP.going`).
- Evidence, probed: with such a row for the lease, a bringing in from files had not ended its run after 12 s, where the other probes end whole cases in a few seconds.
- Breaks: canon:kr2j97, canon:p5p0rd.

### V10, defect: a refused announcement hides the new edition

- Where: `src/docket.ts:214` (`announced` reads every listed entry, verified or not).
- What: an entry whose signature fails counts as having announced the edition, so its own signed text is not asked for; and the refused entry moves nothing.
- Evidence, probed: edition 2 published and listed, with a `new_edition` entry refused as `signature_fails`: the reading is whole and `newer` is `null`. With no entry at all the same edition is found.
- Breaks: canon:pvj60k; `PublisherMove` ("its docket entry or its own signed text"); rule 6 of `CLAUDE.md`.

### V11, defect: a newer edition held here stops being one when its announcement is taken back

- Where: `src/keeping.ts:106` (`showNewer` passes over a move an entry told of, and leaves it `verified_by` the entry), `src/moves.ts` (`standing`).
- Evidence, probed: entry 1 announces edition 2; it is brought in beside edition 1; entry 1 is taken back. Edition 2 is held and signed, and edition 1 reads `newer: null` with nothing raised. In the other order it would be raised (read).
- Breaks: `PublisherMove` ("which undoes nothing of one its signed text shows"); `Acceptance` ("raised too once it is brought in beside this one, however it came"); canon:4k6wt1.

### V12, defect: a new edition already taken back is raised when a court order ends

- Where: `src/docket.ts:142` (`keepEntry` keeps the move of an opened entry without looking at its `taken_back`).
- Evidence, probed: a `new_edition` entry withheld by an order; a later entry takes it back; the order ends. The entry reads `takenBack: 2`, and the move is raised on the acceptance with `takenBack: null`.
- Breaks: canon:5zc3q9; `Acceptance` ("What the publisher takes back is raised no longer").

### V13, defect: the same case asked for by two members at once is told as files added, and checked twice

- Where: `src/bringing.ts:682` (`already` with anything brought is always `add`).
- Evidence, probed: ann and bo ask for one address. ann's ends `new`; bo's ends `added`, every file being written again, the history says `files_added`, bo is told `files_added`, and the edition is queued for a second check and its `seen` moves, though nothing was lacking.
- Breaks: `Bringing` (`already`); `nothing_missing`; canon:343836 (an act is refused for a change that is none).

## Gaps

### V14, gap: a case with no signature is accepted with nobody stating that whose it is isn't shown

- Where: `src/gaps.ts:60`.
- Evidence, probed: a case file without `case.md.sig` is `signature_not_held`, its findings `recreated_in_part`. Its only gap is one file missing from a part, named alike with any other file of that part and cause. Accepting it states no `publisher_not_shown`.
- Breaks: `acceptImported` ("A case not shown to be the team's it names is accepted only by a member who states that"). The contract's `Caveat` has no `why` for it, so the type needs one.

### V15, gap: an original given and then expunged reads as never carried

- Where: `src/reads.ts:336`; `forgetOne` leaves no cause for a material with no path.
- Evidence, probed: the original of what a case only names is sent, filed and expunged. It reads `removed` until the consumer runs, and `not_carried` from then on.
- Breaks: `ImportedMaterial` (`removed`); canon:tnxf4b.

### V16, gap: what goes from here under a hold by capture's expunging is not in the feed

- Where: `src/filing.ts` (`forgetOne` never writes `UNDER_HOLD`).
- Evidence, probed: under a hold, a document is expunged as unlawful to hold; its file goes from here, and `importsExpungedUnderHold` answers nothing.
- Breaks: `importsExpungedUnderHold` ("the expungings made here while a litigation hold covered the case"); canon:5qbxm3. If capture's own feed is meant to stand for both, the contract should say so.

### V17, gap: how an entry's key stands is never told again

- Where: `src/docket.ts:110`, `:115`, and `keysFor`, which asks only for new entries.
- Evidence, probed: a withdrawal read while the team's page is down is `not_told`. The page answers, a member's check reads its keys, the docket is read again: still `not_told`. A move keeps the same mark (read), and one first read as `not_listed` stays under the item code `key_not_listed`.
- Breaks: `EntryKey`; canon:tsdy52.

### V18, gap: an edition the publisher lists and this copy could not confirm is not said

- Where: `src/docket.ts:222` (`newerShown` answers `null` for a page that can't be had or read).
- Evidence, probed: edition 2 is listed and its page is not found: the reading is `read`, `newer` is `null`, `readAt` is now. Nothing says that an edition is listed there.
- Breaks: canon:72gswq (never that nothing changed); rule 5 of `CLAUDE.md`.

### V19, gap: a docket nobody watches says when it is tried next

- Where: `src/docket.ts:284`.
- Evidence, probed: `readDocketNow` of a case with no watch answers `next` an hour on; in three days the docket is asked for no more.
- Breaks: `DocketRead` ("when it is tried next", `null` where it isn't).

### V20, gap: a gap found later is said to be raised before the acceptance was given

- Where: `src/items.ts:386` (`edition.at`).
- Evidence, probed: brought in on 22 December, accepted on 27 December, a gap found after: the To-do's `raised.at` is 22 December.
- Breaks: `ACCEPTANCE_RAISED`; the item's `raised` in `kernel/notice`.

### V21, gap: a file the publisher serves with other bytes is said to be a host that gave no answer

- Where: `src/bringing.ts:629` (`lacks("source_failed", false)`), read.
- What: asked for by itself, a file whose bytes aren't its digest's is dropped and told as `source_failed`. The same bytes in an archive a member sends are kept and read `differs`, and the finding `did_not_recreate`; here it is `recreated_in_part`.
- Breaks: `NotCome` ("for the reason fetch gives"); `ImportedMaterial` (`differs`); canon:q6r1jt.

### V22, gap: refusals and codes no test shows

- Where: `test/workers/`.
- What: none names `not_a_session` for any authored op; `own_lens_unreadable` (the builder's report says so); `registration_refused`; the item codes `address_gone`, `page_not_read`, `docket_shorter`, `browser_unread` and `waits_for_member`; the reasons `pause_unread` and `requests_spent`; `public_format_unknown`, `public_page_too_large`, `public_page_malformed` and `public_page_other`, for a case and for a docket; and the list `otherCopies`. No case has two bringings in of one edition under way together, two editions sharing an expunged document, or an entry that is sound at a later reading: V1 to V4 and V13 are there.
- Breaks: canon:2nzkzj, canon:gjgwft.

## Standards

### V23, standard: a reader given at the start is used by nothing

- Where: `contract.ts` (`ImportStart.joined`); `src/` never reads it.
- What: the root must supply what has no effect, and the doc comment says that import takes "a member's place in a project".
- Breaks: canon:xh1y8s (a contract item's comment is its promise).

## Looked at and found sound

Every citation's title is its entry's now; `biome check` is clean; no old id, `TODO` or foreign SQL. An address in a case is asked for its publisher's pages alone, on its own host. A flag, a project's rerun and its applied statements showed in no answer, count, page position or refusal to a call that may not see them, by the code and the package's own cases. A finding that did not recreate can't be accepted, and an acceptance in force is of one edition alone.
