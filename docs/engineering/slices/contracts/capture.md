# Contract of `intake/capture`

Written 22 December 2026 (harvest map §6 items 248, 285-291, 309-311, 313; survey A §1, §2.3, §2.7, §3-§5, §7). Contract only, type-checked; no test run. "Old" is the read-only repository.

*Integrated the same day: `integration-contracts-intake.md` says what was made for it (`judgeOrder`, `takeHandOver`'s comment, the log's reader for `request`; no new row in `found/runtime-limits`) and what item 315 changes here. Choice 20 is done: every capture takes fetch's `ArchiveSaveChoice`. Limit 9's second half still waits (the assistant's use of a login a member directs). For `intake/file-safety` and `intake/sources` the contract gained `registerFileUse`, `registerFilesForgetter`, `arrivalsOf`, `documentsGone`, `holdersOf`, the instant of `FileArrived` and the `releases` of `OpeningTells`.*

*Fitted on 22 December 2026 by `claude/s-b5-kernel` (`../below/b5-kernel-port.md`): the kernel's rows under "What other packages must offer or change" are made. `registerHoldCheck`, `requestsPaused` and `expungedStillHeld` are gone: the store's `askHold` asks the hold, and `CAPTURE_ITEMS` tells members what the two feeds were for. `CaptureStart` gains `items`.*

*Brought to harvest map §6 items 322 to 329 by `claude/s-b6-intake` (`../below/b6-intake-port.md`): a paid result's address is cut back (`cutPaidAddress`); `adjacentFrontier`; a file put in parts is read back and held to its digest; a run may capture with a login its member directed; who is told of bytes removed elsewhere depends on the ground. T1, T2, T4, T6, T8, T9 and T10 are folded; Q1 and limit 37 are with Bob (`qgzrajqmx`, `qjay4vwee`).*

## What is here, and what is not

| Asked for | Where the canon puts it |
|---|---|
| Captures, uploads, received material, held captures, release, set-aside | here |
| Capture requests | here (`SURVEY.md`): a member's "ask for a capture later" and an assistant's request. The *named request*, with its cadence and fallback addresses, is standing intent and is `slice/operations`' (`nz3eba`) |
| Redaction and expunging | here (`w2v7z3` implements `d5mrpb`) |
| The inbox, consent and withdrawal | **not here.** The canon gives them to `intake/sources` (`zrp515`), since "these are the most dangerous facts a team holds, so they share no tables with code that reads files from outside". Capture offers what the inbox stands on: `waitingFiles`, `admitPulled`, and the slot for its paid marks |
| Testimony ("record what you saw") | `slice/inquiry`'s. A photo or a recording a member made is here (`in_person`) |

## Refusals and limits a member would meet that the canon does not state

For the coordinator to bring to Bob. Those marked * are the likeliest to surprise.

**Who may act**
1. Every act that adds or changes something asks for the contribute capability: capturing, uploading, asking for a capture, weighing, setting aside, restoring, releasing, retiring, declaring an origin, redacting and expunging. Without it a member can read, answer a suggestion, stop their own request, and open to the team what they brought in.
2. Only its own member retries a refused request, or stops one still going. Anyone may name the same address themselves.

**Capturing an address**
3. A capture answers within seconds. A large file, a page's parts, its rendering and an archive's files go on by themselves, and the member finds them among their open requests.
4. An assistant's request ends unanswered after a day. A member's own waits until it is answered, refused or withdrawn.
5. A source that fails (rather than refuses) is asked again an hour and a day later for a request that waits its turn; then the request reads refused.
6. When a page comes back as an empty shell, Civicsmith does not keep the shell as a document (`v4374t`): it renders the page without being asked, and waits if no browser is free. Where the page cannot be rendered nothing is captured, and the record says that it looked and could not tell. A shell a member brings as a file is kept, and said to be one.
7. No capture waits for its files to be judged, but until they are, a document has no links, no picture of the page as it looked, and no say on whether it repeats an earlier copy.

8. * A capture made with a login goes on only while its member's call lasts: the login is never used unattended (`drdgpk`). What is left waits until the member signs in for it again. A file too large to fetch in one call is reached through the member's own browser.
9. A login cannot be given for a capture asked for later. One the assistant asked for goes on signed in only with a login its member directed it to use, in that run, while their session lasts, and never where the source charges.
10. A capture for a question in the member's own private matter is refused as naming an unknown question; the member names the project instead, or neither (choice 4).
11. A page is held to a number of parts and a volume of them (`found/runtime-limits`, `capture.part_count` and `part_budget_bytes`); what is over either is stated as not held.

**Files**
12. An archive is held to a number of files and a depth of archives inside archives (`archiveFiles`, `archiveDepth`), which `w55c14` does not state. One over the number is refused whole.
13. * A document over 5,000 pages, or a spreadsheet over about a million rows, that is within its size is taken in: how many it has shows only once it may be read, after its safety check. The screen states both figures beforehand, and the package that reads the file says then that it is over.
14. A file is stated as published at an address, or as held in hand with who has held it, never both. A paper with a posted copy is matched with that copy.
15. A file fetched in the member's own browser must begin its upload within the ticket's hour. The upload spends the ticket, so one dropped is begun again.
16. A file of an imported case has the lower of the letter its publishers stated for it and B, and C where they stated none; at C it cannot be released.
17. A file no kind fits is held to 100 MB, as a document is. The kind is judged from the first bytes, whatever the name says. A file over its limit is not kept at all.
18. An upload with nothing new for seven days is dropped.
19. A member is told that the bytes are held already only after sending all of them. Told earlier, anyone could test whether the team holds a file.
20. The letter a member may put on received or self-made material is B or C, never A. The canon says "a computed ceiling" and names none; B is what a fetched copy earns.
21. Words a member writes here are 2,000 characters at most. A page of any list holds 200 items.

**Material limited to projects**
22. * It is limited when it is brought in, or afterward by the member who brought it in, with the files cut from it and the open redacted copies made from any of them, while nothing outside the projects named rests on it (`72kdx3`, items 351 and 358). Something the member can't see may be what keeps it open: the refusal is then the same sentence, naming nothing (`qqns9h8cy`). An archive one file of which was published, or brought in by another member too, stays open whole.
23. * A file the member says was published at an address, or fetched in their own browser, cannot be limited: that is a public source.
24. * Limiting a file the record already holds openly is refused, and the member is told which document it is. Recording the arrival there would show the team who gave it. A file inside a limited archive that is held openly is named in the archive's own list and recorded nowhere else.
25. * Two members who bring in the same confidential file have two documents of it, each with its own giver, projects and right to open it. Neither is told of the other unless they may see it. The same holds of one member who limits it to other projects a second time, or brings it in for the whole team.
26. Opening an archive opens every file cut from it. One of its files may be opened alone, which tells the team the archive's name and giver; the member is shown that first.
27. Nobody but the member who brought it in can open it, an owner or an administrator included, and once they have left nobody can (item 357 (c)), unless they handed it on first to another member who has joined one of its projects (`zfxwwe`). The giver takes nothing back. Who receives it is asked nothing and finds it among what is limited.
28. A document whose bytes the team came to hold openly in the meantime is opened all the same (`72kdx3`), and the later of the two then stands under the earlier.
29. A redacted copy of limited material is opened to the team only by whoever could open the material.
30. A posted copy can be matched with a paper in hand only if Civicsmith fetched it, and it is open to the team: one a member only says was posted cannot corroborate.

**Release, set-aside, retirement**
31. * A document cannot be released while it is held for its safety check: a reviewer must see the source itself (`e74h97`), and it cannot be read yet. So a file no scanner can clear can never be released.
32. A document set aside must be restored before it is released.
33. Releasing with no co-attestation and no matched posted copy is cautioned, not refused.
34. While Civicsmith cannot tell whether a document is contested, it is released only by itself.
35. Setting aside or restoring several is all or nothing; releasing several answers each by itself.
36. Retirement needs a released document. One never released is set aside instead.

**Redaction and expunging**
37. * The original of a redacted document that is open to the team must leave the store: destroyed, or taken by a named person who shows, by its fingerprint, that they hold it. It can stay only if it was limited to projects from the start.
38. * Civicsmith redacts only the kinds its redactor can prove clean by reading its own copy back. For any other the member brings a copy they redacted themselves and states what it removes. Civicsmith cannot check such a copy, and says who made it.
39. The same member may redact and approve, so a team of one can.
40. A redacted copy cannot be made while the document is held for its safety check, nor approved while the copy itself is. A copy no scanner can clear can never be approved; the original can still be expunged.
41. Any contributing member who can see a document can expunge it, on one of the four grounds (Q3). Where its bytes stay in another document, the member is told of those they may see, and whoever may act on each other one is told that its bytes were expunged elsewhere, on what ground and when; but where the ground was that they are confidential, only if they could see the document that was removed.

**Suggestions**
42. A suggestion one member dismisses is gone for everyone on that question, until something new connects the two.

**A paid result**
43. * Marking a result as paid cuts its address to the end of its path, or to where the member cuts it, for good: taking the mark back does not restore it. It is cut for every capture of that very address that is theirs or came signed in, not for this one alone; it stays whole only where somebody else captured it as a public page, and the member is told so. The document then stands as a version of no address: the record says that it cannot tell whether a newer one is held, and it is compared with no other. Parts still to be fetched are given up. What was observed of the fetch goes too, so no web archive file can be written of it. Words that stand in the page itself stay. * While any litigation hold stands in the team, no result can be marked as paid: marking destroys what the hold keeps, and the words kept with a look belong to no document it could be asked of (`5qbxm3`). One captured signed in stays lowered meanwhile.
44. A file sent in parts that the store can no longer put together is held as altered, and says so, until the same file is sent again.
45. An archive that needs more memory than the main program has waits, held whole, and says that and since when (`k2b07q`).

## Choices, with tradeoffs

1. **One durable request stands behind every capture of an address,** the immediate one included, so "open captures", "requests for later" and the assistant's requests are one list with one way to resume. *Against:* a row for each capture.
2. **Capture answers for every act of the kind `request`,** its own by id and the rest through `registerNamedRequests`, since fetch, provenance and the log each take one reader a kind. *Changes `looks.md`*, where operations fills the log's reader for it.
3. **What a capture was made for is kept here, apart from the document,** and told only to a call that sees the question or project. Survey A would keep no such id in the corpus and ask through a slot. *For:* the held list per project works at once, and nothing is lost while a slot is empty. *Against:* a leak would be this package's; so the rows are exported never, and a blind check should start there.
4. **A question is named only if the team shares it.** One in a member's private matter reads as unknown; the project can be named instead.
5. **Information ids are opaque and carry no slug.** A limited document must not show in a sequence (`dcw5xt`), and an id outlives an expunging. *Against:* ids nobody can read, and `a7ncz0` says otherwise (T2).
6. **New bytes make a new document at once; repetition is judged afterwards.** Whether two copies differ only by machinery cannot be known before the verdict (`2kmeh7`). Once it is, the later copy stands under the earlier (`repeatsOf`), is no item to review, and is not "newer" where it repeats the version served just before it. A source that goes back to an older text makes that text the newest again. Only documents that every reader of the later may see are compared, so none tells of a limited one. *Against:* a page with a changing token leaves a document at each look.
7. **A page's parts are captures under their own digests, listed by the page, and become documents only when a member files one.** Homing a shared stylesheet at one page would refuse it to the next. *Against:* provenance needs a route for them.
8. **A file whose size is over one part is kept in parts as it arrives, then made whole** under its digest before anything is told of it. A digest is unknown until the last byte, and the store takes a file in parts only by its digest. The receipt is written when the last byte is in, and making it whole proves the parts (`kjq2q6`). *Against:* a large file is written twice.
9. **No daily budget for opening archives.** The old code had one (1 GiB, 40,000 files a day), which the canon does not know. The limits are those of `w55c14` and `found/runtime-limits`, counted over the outermost archive, and the alarm paces the work.
10. **An observation names no member.** *Against:* who looked is only in the log, where sight is asked.
11. **An uploaded file's stated address is a version of that address, and never "newer"** than a fetched copy: only a member says so.
12. **Whether a document is in use is read from the record at each use.** The survey's slot for it here is not needed; file safety only nudges (`useJudged`).
13. **A redacted copy keeps the original's letter.** One more hop would make it C, which can never be released, and nothing redacted could be published.
14. **The classes of removal are a closed list of this contract,** since the canon says "logged by class" and gives none.
15. **What was observed at each fetch is kept whole** (`transportOf`), as `fetch.md` question 4 asks, so web archive files can be written later.
16. **A link between two held documents is also an edge,** save where the target is limited: the edge would name it.
17. **A second sighting is recorded only between arrivals of the same sight and, where limited, the same member.** *For:* no giver is shown to readers they were not named for, and nobody is left without what was brought in for them. *Against:* more than one home for some bytes (T1).
18. **A file's paid mark is asked of each arrival,** so a later public fetch of the same bytes earns its own letter.
19. **`over_limit` names the kind** (`over_limit_pdf`), since an op's refusal carries a code and items alone; the figure is `CAPTURE_LIMITS`' for that kind.
20. **Dropped:** the question-by-parameter store service, compute measurements, site navigation comparisons, member-facing sentences. The co-archive setting is fetch's (`archiveSaving`), and each capture takes `ArchiveSaveChoice`.

21. **A cut address is no address to compare by.** Two searches on one service share what is left, and would read as versions of each other. *Against:* a paid page that did change is not told as newer.
22. **A cut reaches every arrival of that very address that is the member's own or came signed in; one public capture by another keeps it whole, in fetch and the log too.** *For:* `pv4be6` says "every place", and nobody's mark can take a public capture's address from another. *Against:* another member's signed-in capture loses its address by a mark they did not make; and where a public capture stands, the words do too, as an address anyone could have asked for.
23. **A file put in parts is read back once, as it is stored,** rather than at each reading of a page. *Against:* each large file is read once more, and bytes altered later are found only by the weekly scan.
24. **The folder of an address is asked of an archive's index once, and only for what was fetched unsigned.** *Against:* the archive learns that somebody asked for the folder; what appears there later is not listed.

25. **A cut is refused under any litigation hold,** as an expunging on the confidential ground is, and is made through the store's own `expunge`, the one way a row that is only added to can go. *Against:* a team under a hold for years marks no paid result meanwhile.
26. **What is kept to tell who could see a removed document goes once nothing holds its bytes.** *Against:* a second thing to clear.
27. **An arrival has an id of its own, which outlives an expunging** (`ARRIVAL_ID`, `arrivalNamed`), so that `intake/sources` can speak of one sending of one file. The document and the instant name it too, but go with an expunging, and would keep when it came. *Against:* the names of a removed document's arrivals stay, for administrators, and show how many there were and in which years.
28. **`documentsGone` says which documents still hold the bytes, and `null` for a removal on the confidential ground,** in a copy put back alike, so that no reader of the feed must apply `3d7khy` itself. *Against:* the owner of a published case is told of such bytes only by capture's own item.
29. **Whether an archive was the team's own redacted copy is kept on each file cut from it** (`Arrived.fromCopy`), not with the archive's own name, whose tombstone tells nothing of how a removed document came (`d5kpaf`). What the team made first stays its copy though somebody sends the same back. That a limited archive brought it too is told by `arrivalsUntold` of the file, and changes nothing here. *Against:* a sending of the copy itself is not told of by the file's arrival; and by the expunged archive's name alone nobody learns that it was a copy.
30. **What a published edition or entry carried of removed bytes is asked as they are removed, and only the place is kept** (`registerPublishedReader`, `documentsGone`'s `publishedIn`): never a digest, plain or keyed, by which contents could be tried. So the owners of a published case hear of the removal also where the same bytes were removed before and came in again. An entry is named by its number though it carries one copy, and so names that: the copy is what an owner may delete (`mtb4xp`), and couldn't be found otherwise. *Against:* one more thing for good beside a tombstone, that some removed document was among what an edition carried, or was the copy an entry carries, which administrators can read and look up in public; a removal made before the reader is registered names no place; and what only a published archive, or a covered copy, carries of a document is not found so.
31. **The log is told of the last attempt that may have asked the source, and of one held back before it asked only where there is none such;** what the member who left had tried is told as another takes the request over, in the name of the one who tried. How the last came out is told as of when it was made and by whom, whenever and by whomever the end is noticed. Whether an attempt asked is what fetch says outright of each answer (`SourceAsked`), and is read from nothing else: no refusal's code, no host. An archive asked in the source's place is not the source, so an attempt whose copy an archive gave, or that only went on with such a copy, hides none that may have asked, and one that asked an archive alone is still told of; where that copy isn't taken, both are told. *Against:* a request taken over that then brings its document in leaves that earlier attempt in the log too, as one member's own second attempt wouldn't.

## What other packages must offer or change

**Blocks the implementation**
- **For `cutPaidAddress`** (`pv4be6`), an item each, in the caller's transaction, taking the hold's answer (`HoldAnswer`), an address and the shorter one. **Done**, all three (`../below/b7-homes-port.md`). **`kernel/provenance`**: `cutReceiptAddress`, by each arrival's document and instant, so that a public capture's receipt keeps its own; it reaches the files cut from each by itself. **`slice/looks`**: `cutLookAddress`, called only where no public arrival keeps the address whole. **`intake/fetch`**: `cutAddress`, likewise, which takes neither the hold's answer nor the call's context. Once provenance's receipt is cut, fetch asks no archive for the address, and says `address_cut`.
- **For `documentsGone` and the item on bytes held elsewhere** (`3d7khy`): **done.** Keep the numbers `kernel/provenance`'s `expungeDocument` answers (`removals`) beside what is kept of the removed document, and clear it once `removalHolders` answers none for each and no file waits, archive or page holds the bytes. Provenance's `removedElsewhere` gives the ground and the day for a home; for an archive or a page that holds the bytes, which is no home of them, both are capture's own to say.
- **`kernel/provenance`**, (a) further homes for bytes whose home is limited to projects, open to the team or limited to other projects or by another member, telling none of another, and standing side by side once opened (T1); (b) routes for a page's part, a member's own browser and a redacted copy (`derived`: the original's digest, who made it, the removals by class and reason, and nothing else of an original the reader may not see). Capture answers the removals itself (`HeldDocument.redacted`), and the sender's note.
- **`kernel/record`**: `releaseRestriction` lets only an owner of one of the projects release. `72kdx3` gives it to the member who brought the material in, and to an owner only once that member has left. The owner of a type must be able to say which. Also used, on `claude/below3`: `expungeHistory`, `registerNewerDocumentsReader` (filled by `newerDocuments`).
- **`kernel/authority`**: the reader of active members fetch asks for, too.
- **`kernel/store`**: a third kind of file store, for files the system derives (the page as it looked; file safety's safe views), so none is ever taken for a capture. And, as `BELOW.md` says, the hold on an expunging's act and tombstone, and the hold check outside a purge.
- **`intake/fetch`**: an additive `judgeOrder`, which judges an order as `fetchAddress` does and sends nothing, so that a request is refused when it is made and not a minute later. And `takeHandOver`'s comment: its transaction is that of the commit that begins the upload, not the one that captures the bytes, so nobody sends 500 MB to be refused.

**For the implementation, as `kernel/record` and `kernel/grammar` now stand** (`../below/b6-kernel-port.md`)
- `INFORMATION_ID` is `declareIdKind("INFO", "opaque", "sequential", false, true)`: an id once written with a sequence and a slug still reads (`y3v11t`).
- A document made from another held document (a file cut from an archive, a page's part) is created with the record's `capturedFrom` naming it. It is then limited to every project the other is limited to, those its maker can't see included. Without it, a run could read a file whose archive a project keeps from AI (`c93069`), and a hold on that project would miss it (`zvg7vw`). A redacted copy names none: it may be seen more widely than its original.

**Blocks a part**
- **`found/formats-container`**: listing and cutting TAR, GZ and 7z. **Done** (`claude/below5`: `listPacked`, `cutPacked`), and this contract fitted to it. The archive that needs a window over 32 MiB waits and says so (`ArchiveWaits`) until **`fleet/archive-worker`** has read it: `CaptureStart.largeArchives` is its client, `null` where the team has none, as the redactor's is.
- **A foundation that redacts** (`Redactor`): PDF, office and text files, each proved by reading the copy back. **Done** (`found/redaction`), and this contract fitted to it: a passage within a paragraph, what the copy leaves out, what a person must look at, and whether a passage may still show elsewhere. Where a member reads what a refusal rests on and where the passage still shows: `redactionsOf` (`CopyRefused`).
- **`found/runtime-limits`**: a row for the upload part and for a file of no known kind.
- **`kernel/notice`** (on `claude/below3`): kinds for a capture completed while its member was away, with its grade note (`j59hcx`), a request paused because its member left (from `requestsPaused`), an expunging made under a hold (`expungedUnderHold`), and one whose bytes stay elsewhere (`expungedStillHeld`).
- **The package that removes a member**: shows `requestsToPause` first.
- **`kernel/record`'s newer-documents reader** (on `claude/below3`): "newer" is by when the source last served each, not by when it was first captured.
- **`kernel/provenance` or its users**: `CaptureReader` in `substrate/analysis` is file safety's to fill, not from the part reader, or the gate is passed by.

**What the packages above give**
- `intake/file-safety`: judges `filesArrived`; reads by `rawFiles`; calls `useJudged`. `intake/sources`: `waitingFiles`, `admitPulled`, `registerPaidReader`; a giver's identity, never here. `intake/acquisition`: `stateContentHash`.
- `slice/operations`: `captureUnder`, with `requestsUnder` and `requestsEnded` to follow what it began, `registerNamedRequests`, `registerWatchedReader`, `recordSourceStatus`. `slice/following`: the same three. `slice/assistant`: its `run` mandate at fetch, which holds the word-for-word rule; `registerRunReader`, which answers whose run it is; `requestsEnded`.
- `slice/contradiction`: `registerContested`. `slice/inquiry`: `asideActsOf`, for the asker's wait line. `slice/import`: `admitImported`.
- The root: `systemOf` and `systemKnown` from the jurisdiction profiles; `registerHoldCheck` with the store's own check; the captured files to this package alone; `edge` decodes an upload part's body to bytes.

## Provisional

- **`57ccjg`**: capture only reads whether a file is in use. Limits 31 and 40 follow from it.
- **Who takes over what paused**: here, any member who holds contribute and may see what the request was for (`takeOverCaptureRequest`). It touches requests, not sweeps.
- **`qbvmsv`**, **`2rav70`**: not touched. `eamk94`, `2kmeh7`, `07z5wt`, `2c79mb` and `61jach` are provisional in the canon and followed.

## Questions

**For Bob**
- **Q1. May a member limit material after bringing it in, within a short time?** (limit 22) `72kdx3` says "when bringing it in". A member who forgets has shown it to the team. *Recommend:* no. Others may have seen or used it, and hiding it then would only look like protection. The upload screen should ask plainly instead.
- **Q2. Should Civicsmith redact PDF and office files itself in the first build?** Removing words from a PDF for certain is hard, and a mistake exposes someone. *Recommend:* yes, as its own package that refuses whatever it cannot prove clean, beside the member's own copy, which works for every file at once.
- **Q3. Who may expunge a document?** `etn4a5` says "the same authority as release", which is any member. Expunging cannot be undone, so one member could destroy evidence. *Recommend:* keep any contributing member for material "unlawful to hold", which must go promptly, and ask a second member's agreement for the confidential ground, except in a team of one. The contract follows the canon until he answers.

**Technical**
- **T1. `jar177` (one home) against `72kdx3`.** If the first arrival of some bytes was confidential, a later public fetch of the same bytes is refused today, and the refusal says the team holds them. That hides a public document and exposes the confidence. Likewise a file one member limited and another brings in for other projects: one home would show the second giver to the first projects and hide the file from the second. *Recommend:* a home for each sight and, where limited, each member who brought it in, and a fold on `jar177` and `ep3cxn`.
- **T2. `a7ncz0` against `dcw5xt`.** The grammar gives information ids a sequence and a slug. *Recommend:* opaque with no slug, by recency (`72kdx3`, 22 December), and a fold.
- **T3. Settled, no question:** `v4374t` is settled and followed. `vpss8v`'s "unconditional" is about what a scan may find, not about a page that never arrived. A shell a member brings is admitted, since what limits the system's fetching limits nothing about what the store may hold (`229tgk`).
- **T4. `0khz0t` against `78jct7`.** One compares by the stable digest, the other says different bytes are a new document. *Recommend:* both hold, in time, as choice 6 says; add that to `78jct7`.
- **T5. `xq84nv` (open): a restricted tier for originals.** *Recommend:* settle it as limit 37: a document limited to projects is that tier, and there is no other.
- **T6. "Computed adjacency" (`0jk819`) is defined nowhere.** Capture fills the links channel alone, and the frontier says adjacency was not read. *Recommend:* define it as the addresses an archive's index lists in the same folder as a held document, and give it to `intake/fetch`, which holds those rows.
- **T7. `mz5naw`, `kjq2q6`, `nyat3n`, `43a06a`, `y4nzyn`, `k94ggf`, `1ad2pz`, `gp2mba`, `rvc2st`** stay open and block nothing. `kjq2q6` is answered by choice 8.
- **T8. `ceh9dm` and `1zj258` cite no owner for what a capture was for.** *Recommend:* say in `1zj258` that it is kept apart from the document (choice 3).
- **T9. How is an imported file's grade "adjusted accordingly" (`t036mr`)?** *Recommend:* as limit 16, and a fold on `t036mr`. The team's fetch of the edition is worth B at most, and cannot make the publishers' own copy better than they said it was.
- **T10. `crkvxx` is about requests that stand and are fetched unattended,** while `rf0e22` and `rrsk3k` let the assistant ask for one capture. No conflict; `requestCapture` no longer cites `crkvxx`. *Recommend:* say "standing" in `crkvxx`.
