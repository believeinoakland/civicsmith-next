# Contract of `slice/operations`

Written 22 December 2026 (harvest map §6 items 309-313; survey C §1, §2.4, §3-§5, §7). Brought up to date the same day, before its code (items 340-367; `contract-inquiry-operations-port.md`). Contract only, type-checked; no test run. "Old" is the read-only repository.

**In short.** A member asks that a document's address be watched, names a document to be fetched, or drafts a sweep of listing pages that an owner of its project puts in force. The system then fetches what those acts name and nothing else, as the member behind each, and records every look: the same, changed, gone, moved, held back, or what it could not tell and why. An administrator can pause all of it.

## What a member would meet that the canon does not state

**Settled, with the source**
1. The first "not found" is stated and flags nothing; a second look a day later confirms it (`9jg1bq`). A look between them that finds the document starts the wait again (old monitoring R4).
2. A changed source goes on reading as changed until a member takes the new version as the one to compare with (`raxyqd`). They are told once for each new version, not at each look.
3. Bytes that differ, where nobody can tell what moved, are reported and flagged as a difference (`vv9nz7`, `6c70ab`).
4. A sweep stops while its project is closed, and says so; it outlives its ratifier's ownership (Bob, K1094; `d43k4p`, `wsngq2`).
5. When the member behind an act leaves, it pauses until another takes it over; for a sweep, any contributing member of its project (`zk9t2b`; Bob, item 357 (c)). Taking it over ratifies nothing: the owner's ratification stands (`wsngq2`).
6. Members are told of every sweep condition that needs a look (Bob, K1036 (8)): the five of `phyj1j`.
7. Only an owner of the project sets a watch's own frequency, with a reason (Bob, K1019; `fbs21p`). So a watch made for no project follows what the document is: daily for a list, weekly for anything else.
8. A site that offers only `http` can be watched, requested and swept; what comes in says that the connection was unprotected, and is graded no higher than an archive's copy (`f79d4s`; Bob, item 348 (b)). Fetch refuses it until its change merges.
9. A page that moves out of a sweep's scope, or off a named request's hosts, is not followed, and its target is shown (`vvbs2x`, `dmsfv8`).
10. A file no scanner can clear leaves the look "held out of use", never changed and never unchanged, and no member puts it into use (`57ccjg`; Bob, item 357 (b)).

**Decided by the session, with the tradeoff**
11. **Each project watches an address by a watch of its own,** and the team by one of no project. One project's frequency, last day or stopping never touches another's, and nobody is told of the other. *Tradeoff:* the canon speaks of one frequency for each address (T1). Two owners may set different ones, and the document's own list of observations shows both. *For:* one owner cannot slow another's watch, and no answer tells of a hidden project.
12. **A change is said only after the new copy's safety check and first reading** (`2kmeh7`, provisional). Until then the look reads "waiting", with since when. *Tradeoff:* a member hears hours later, against reading a file nobody has checked.
13. **A member's "check now" works though the watch is stopped or fetching is paused,** but not after its last day (`068rfb`: "no look is written for it") nor for a closed address (16): it is their own act and presents as them. *Tradeoff:* a pause for cost does not bind members.
14. **Any member who can see an act can stop it,** with no capability and without having joined the project (`0fbxqg`: "stopping breadth is never refused"). *Tradeoff:* an administrator who only sees a discoverable project can stop its watches. Every stop is in the history, and starting again needs a member of the project.
15. **Whoever last wrote, ratified or took over an act stands behind it,** and its fetches present as them. *Tradeoff:* a member who corrects a teammate's request becomes the one the sites see. The screen should say so before they save.
16. **Expunging a document stops every watch and request that would fetch it again,** in any project, and tells the member behind each. A redacted copy closes nothing, since the original stays (item 351 (c)). The address is then closed to every watch, request and sweep, "check now" included, until a member's own act, asked for since, brings a document in there. *Tradeoff:* an owner may lose a watch they wanted. Otherwise the next look would bring back what may not be held. Where the document was limited to projects, only acts judged against it stop, and nothing says so to others.
17. **A member who left and is reactivated** has their paused acts run again without a take-over. *Tradeoff:* nobody confirms it, against asking the same person twice.
18. **A watch follows its address wherever it moves,** and says where (`9jg1bq`: "compared there"). Requests and sweeps do not (9).
19. **A document cannot be watched without a public address.** One drawn from an upload is watched at the address its giver stated, and compared with the uploaded file.
20. **The figures**, all from the old code: 10 addresses for a request; 20 scope prefixes, 10 listing pages, 20 terms, 100 fetches a run and a ceiling of up to 1,000 waiting for a sweep; anomaly (over 3 times the median of 8 runs and over 5, or none where 2 are usual) and silence (4 empty runs). None is a default budget: whoever drafts a sweep states the figures, and the owner ratifies them.
21. **A sweep is daily, weekly or monthly,** never hourly, as in the old code. *Tradeoff:* a fast-moving listing page needs a watch of its own.
22. **What a sweep fetched and did not want** (another format) still counts against its budget.
23. **A link is skipped as "already held" only where the whole team may see the document held.** Where only a document limited to projects has that address, the link is fetched: skipping it would tell that the document exists.
24. **A project's own proposal to watch a source, once declined by an owner, is not made again** for that document. Anyone may still watch it.
25. **When fetching resumes, each act is due once,** however many turns it missed.
26. **The due list holds watched addresses beside requests and sweeps.** `t39epn` names only the last two; a member running it by hand needs all three (T2).
27. **An archive's copy is never read as the source still standing:** the look says by which route it came.
28. **The assistant may propose a watch, a request or a sweep.** A member takes it up as their own act, and a sweep taken up is still unratified (`crkvxx`).
29. **A document limited to projects is watched only for one of them** (`72kdx3`), so no watch names it to others.
30. **A link of a format the sweep does not take is not asked for again until the sweep is changed.** Links never tried go first, so none is starved. *Tradeoff:* a file later replaced by a wanted format is missed.
31. **A sweep's run ends at its next turn at the latest,** even while a listing page still waits for its safety check. *Tradeoff:* that page's links wait for a later run.
32. **A project's ordinary "still the same" is kept with its looks and not written on the document;** a change, a removal and a shell are. *Tradeoff:* a document watched only by a project may show no date of a last look to others, who could otherwise tell that someone watches it.
33. **A link is "watched throughout" only by a watch made for the whole team,** for the same reason. *Tradeoff:* a project's own watching does not raise the verdict.
34. **A "check now" never lengthens the interval,** and any change, removal, refusal or look that could not tell returns it to where it starts.
35. **Setting a project's proposal aside needs a member who has joined it,** as taking it up does.
36. **A list read only in part is watched for its substance alone,** and says so (`602wa6`), so that an entry nobody read isn't told as gone. *Tradeoff:* a new entry in a very long list may be reported as a difference nobody can name.
37. **An address is open again by an act asked for after it was closed,** a member's own upload said to be from there included. *Tradeoff:* a capture asked for before the removal doesn't open it.
38. **A document can't be limited to projects while a watch or request outside them is judged against it** (`72kdx3`). *Tradeoff:* the member stops those they see first, and of others is told only that something may rest on it. The other choice, stopping them in the same act, would end a colleague's watch with no word, since telling them would tell of the document.
39. **A search finds a request by its title and description, and a sweep by its title,** save a stopped request. *Tradeoff:* a stopped one is found in the list of requests alone, as addresses and terms are on the act's page. A search knows who sees the act and not who sees its document, and only a stopped one may be judged against a document since limited. For the same reason a team request can't be set going again, nor be moved to compare with, a document limited to projects.

**Truly Bob's:** none. The three questions this contract waited on are answered (5, 8, 10).

## Choices, with tradeoffs

1. **Three bundle types, one for each act,** in place of the old file inside a project's bundle. History, sight, holds and export come from the record. *Against:* a bundle for each watched address. They are not `kernel/record` rows because standing intent is written "through the record's one write path" (`c7fqcp`).
2. **An act for a project is restricted to it, discoverable or not, and released by nobody** (survey T9; `qxqtgv` is open). *Against:* a team cannot open a project's sweep to everyone; it drafts another.
3. **A watch directs its fetches as an act of the kind `request`,** and its look is logged under `watch`. Provenance and fetch know four kinds, and capture's standing order takes the two apart. *Against:* a receipt's word "request" covers a watch too; the id tells them apart.
4. **No two acts share a fetch.** Each directs its own and presents as its own member, so `Look.as`, the receipt and the route are true of the act they are told under, and a hidden project's watch changes nothing another project reads. *Against:* an address two projects watch is asked twice at each turn, paced like any request.
5. **`standing-findings` is a consumer of its own:** the second half of every look fetches nothing, so it goes on through a pause.
6. **No archive fallback of its own.** `intake/fetch` tries archives once the fallback is due, inside any fetch. The consumer only asks again without waiting for the turn, since three failures of a monthly address take months.
7. **What moved is not kept, only kinds and counts.** `compareCaptures` works it out on asking. So no captured word lives here, and an expunging has none to remove.
8. **A version is compared only with one from the same address.** A request answered by a mirror after its publisher reads `other_address`, since `compareCaptures` refuses the pair.
9. **Findings on fields are told by `checkStanding`,** because an op's refusal carries a code and ids alone.
10. **News is a feed, not calls into the packages above,** so each is told once for each look (`8gg67j`) though it was away.
11. **A watched investigation's watches are made in the member's own act:** `slice/projects` calls `watchInvestigation` in the act by which an investigation is watched, its sources change, or it is watched no longer. Its record is in the project's own scope, so the two writes follow one another (`p832q6`) and the call can be repeated. Such a watch waits while its project is closed or deactivated, as a sweep does. The record takes a binding transition from a member's call alone (`97q32s`), so a consumer could not make them. *Against:* that package must call at each of the three.
12. **`project_unread` stops sweeps.** An unfilled slot never lets through.
13. **Dropped:** the gathering file's own switches and its tick budget; the list of Drive addresses that hold a shell (`takeVersion` and `checkNow` are the remedy of `x9n757`); the docket watch (`slice/import`) and action deadlines (`slice/action`); `closed`, `idle` and credential tests.
14. **Not kept:** a question as what an act is for. A project alone can be named, since a question in a member's private matter has no sight the corpus can apply.

## What other packages must offer or change

**Done since the first round.** `intake/capture`: `StandingOrder.formats` and `archives`, `format_not_taken`, `stillWaiting`, `documentFacts`, `broughtByMember`, and both comments. `kernel/authority`: `activeProjectReader`; a watch covers addresses and requests. `intake/acquisition`'s contract: `kindsTold`, with a list read only in part. `found/html-capture`: `readListing`. The ids (`a7ncz0`). `slice/projects`' contract: whether a project is closed (`standingReader`).

**What still blocks the code**

| Package | What | For |
|---|---|---|
| `intake/fetch` | the figures of the archive fallback as set (`fallbackFigures`), and `http` where a site offers no better (`f79d4s`). Both are written on `claude/s-fetch-browser`, not merged | `archive-fallback`, `StandingOrder.archives`; an address that offers only `http` |
| `intake/acquisition` | its code: `kindsTold`, `compareCaptures` | every look that brought new bytes; how often a watch looks |
| `intake/file-safety` | its code: `readForUse` | listing pages |

Until then these can be written: the three acts, their history, proposals, the pause, the due list, who takes over, closing an address, and looks that found equal bytes, a removal, a move or a refusal.

**Blocks a part, and not the start:** `slice/projects`' code: until its reader is registered no sweep runs, nor a watch that stands for an investigation.

**In this package's code:** decode a page's bytes with `found/formats-container`'s `decodeText` before `readListing`; a sweep whose page is an index of sitemaps reads no document from it (`vvbs2x`). `stillWaiting` takes 200 documents at a time, and a ceiling may be 1,000.

**Has no owner:** the monthly figure of the larger machines (`hgsrwd`), which `browser.md` leaves to this package. Nothing here knows how long a container was awake: fetch, file safety and the document readers each start their own, and the entry is in none of this package's groups. *Recommend:* a small package or op where administrators see what the copy uses, with a reader from each package that starts one. No screen or act here waits for it.

**What the packages above give and take**
- `intake/capture`: the root names this package in `CaptureStart.resting` and gives it `actsResting`. `slice/find`: `OPERATIONS_TEAM_TEXTS`.
- `slice/following`: `registerAlsoWatched` (policies), `registerMeetingClock`, its half of the pause reader; it uses `setWatchEnd`, `watches`, `newsAfter`, `fetchingPause`, `addressClosed`, `watchReader`. Its watched reader is joined with `watchedReader` by the root, since capture has one slot. Its fetches stop with the same gate, which is fetch's.
- `slice/publication`: `restingDocuments` fits `registerRestingSources("finding", …)` through the root, one entry for each project. `slice/projects`: the same for objectives, and `watchInvestigation`; it reads `newsAfter`. `slice/understanding`: `workServes`, with which the root fills `registerWorkOrder`, asked for the act and for what it is over (`over`), the stronger answer standing; it takes nothing from `newsAfter`. `slice/steps`: `newsAfter`.
- The root: `CaptureStart.forgetters` names this package.
- The linear-time matcher of a sweep's terms lives in this package: old `link-sweep/sweep-match.mjs` is pure and can be lifted.

**The items of `qq843j` that are not raised here**, each its finder's: a required successor overdue is `substrate/time`'s, which keeps progressions; a duplicate document, a link's verdict established or changed, and a shell captured and not citable are `intake/capture`'s (`repeatsOf`, `linkVerdicts`, `Completeness.shell`). `CAPTURE_ITEMS` has none of the three yet, and `substrate/time` declares no item.

## Questions

All technical. T1 to T4, T7 and T8, and the five folds this contract asked for, are folded (item 340).
- **T5. `qxqtgv` (open)**, for this package: as choice 2.
- **T6. `z67wfz` (open)**, for this package: the Status items of `OPERATIONS_ITEMS`, each with something a member can do. A move raises none, since `9jg1bq` states it and never flags it; survey C had one.
- **T9. `72kdx3`** speaks of what "rests on" a document. *Read:* a watch or a request judged against it does (38). *Recommend:* no fold; the entry leaves to each package what rests on it.
