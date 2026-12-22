# Contract of `slice/operations`

Written 22 December 2026 (harvest map §6 items 309-313; survey C §1, §2.4, §3-§5, §7). Contract only, type-checked; no test run. "Old" is the read-only repository.

**In short.** A member asks that a document's address be watched, names a document to be fetched, or drafts a sweep of listing pages that an owner of its project puts in force. The system then fetches what those acts name and nothing else, as the member behind each, and records every look: the same, changed, gone, moved, held back, or what it could not tell and why. An administrator can pause all of it.

## What a member would meet that the canon does not state

**Settled, with the source**
1. The first "not found" is stated and flags nothing; a second look a day later confirms it (`9jg1bq`). A look between them that finds the document starts the wait again (old monitoring R4).
2. A changed source goes on reading as changed until a member takes the new version as the one to compare with (`raxyqd`). They are told once for each new version, not at each look.
3. Bytes that differ, where nobody can tell what moved, are reported and flagged as a difference (`vv9nz7`, `6c70ab`).
4. A sweep stops while its project is closed, and says so; it outlives its ratifier's ownership (Bob, K1094; `d43k4p`, `wsngq2`).
5. When the member behind an act leaves, it pauses until another takes it over (`zk9t2b`). That an owner takes over a sweep is one of the three details in Bob's open question `qwt7vb1b2`: provisional.
6. Members are told of every sweep condition that needs a look (Bob, K1036 (8)): the five of `phyj1j`.
7. Only an owner of the project sets a watch's own frequency, with a reason (Bob, K1019; `fbs21p`). So a watch made for no project follows what the document is: daily for a list, weekly for anything else.
8. A site that offers only `http` cannot be watched, requested or swept (`f79d4s`; Bob's open question `qepzek48a`): provisional.
9. A page that moves out of a sweep's scope, or off a named request's hosts, is not followed, and its target is shown (`vvbs2x`, `dmsfv8`).
10. A file no scanner can clear leaves the look "held out of use", never changed and never unchanged (`57ccjg`, Bob's open question `qt5nee3gx`): provisional.

**Decided by the session, with the tradeoff**
11. **Each project watches an address by a watch of its own,** and the team by one of no project. One project's frequency, last day or stopping never touches another's, and nobody is told of the other. *Tradeoff:* the canon speaks of one frequency for each address (T1). Two owners may set different ones, and the document's own list of observations shows both. *For:* one owner cannot slow another's watch, and no answer tells of a hidden project.
12. **A change is said only after the new copy's safety check and first reading** (`2kmeh7`, provisional). Until then the look reads "waiting", with since when. *Tradeoff:* a member hears hours later, against reading a file nobody has checked.
13. **A member's "check now" always works,** though the watch is stopped or ended, or fetching is paused: it is their own act and presents as them. *Tradeoff:* a pause for cost does not bind members.
14. **Any member who can see an act can stop it,** with no capability and without having joined the project (`0fbxqg`: "stopping breadth is never refused"). *Tradeoff:* an administrator who only sees a discoverable project can stop its watches. Every stop is in the history, and starting again needs a member of the project.
15. **Whoever last wrote, ratified or took over an act stands behind it,** and its fetches present as them. *Tradeoff:* a member who corrects a teammate's request becomes the one the sites see. The screen should say so before they save.
16. **Expunging a document stops every watch and request that would fetch it again,** in any project, and tells the member behind each. *Tradeoff:* an owner may lose a watch they wanted. Otherwise the next look would bring back what may not be held.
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

**Truly Bob's:** none new. Three of his open questions touch this contract (5, 8, 10) and stand as they are.

## Choices, with tradeoffs

1. **Three bundle types, one for each act,** in place of the old file inside a project's bundle. History, sight, holds and export come from the record. *Against:* a bundle for each watched address. They are not `kernel/record` rows because standing intent is written "through the record's one write path" (`c7fqcp`).
2. **An act for a project is restricted to it, discoverable or not, and released by nobody** (survey T9; `qxqtgv` is open). *Against:* a team cannot open a project's sweep to everyone; it drafts another.
3. **A watch directs its fetches as an act of the kind `request`,** and its look is logged under `watch`. Provenance and fetch know four kinds, and capture's standing order takes the two apart. *Against:* a receipt's word "request" covers a watch too; the id tells them apart.
4. **One fetch serves every watch of an address that is due,** and is directed by one of no project where there is one, so that its receipt can be told to everybody. Each watch has a look of its own.
5. **`standing-findings` is a consumer of its own:** the second half of every look fetches nothing, so it goes on through a pause.
6. **No archive fallback of its own.** `intake/fetch` tries archives once the fallback is due, inside any fetch. The consumer only asks again without waiting for the turn, since three failures of a monthly address take months.
7. **What moved is not kept, only kinds and counts.** `compareCaptures` works it out on asking. So no captured word lives here, and an expunging has none to remove.
8. **A version is compared only with one from the same address.** A request answered by a mirror after its publisher reads `other_address`, since `compareCaptures` refuses the pair.
9. **Findings on fields are told by `checkStanding`,** because an op's refusal carries a code and ids alone.
10. **News is a feed, not calls into the packages above,** so each is told once for each look (`8gg67j`) though it was away.
11. **A watched investigation is read through a slot,** and its watches stand while it is watched. The member's choice to watch is the asking (`0k5j2t`), so no machine turns monitoring on.
12. **`project_unread` stops sweeps.** An unfilled slot never lets through.
13. **Dropped:** the gathering file's own switches and its tick budget; the list of Drive addresses that hold a shell (`takeVersion` and `checkNow` are the remedy of `x9n757`); the docket watch (`slice/import`) and action deadlines (`slice/action`); `closed`, `idle` and credential tests.
14. **Not kept:** a question as what an act is for. A project alone can be named, since a question in a member's private matter has no sight the corpus can apply.

## What other packages must offer or change

**Blocks the implementation**
- **`intake/capture`**
  - `StandingOrder` states the formats an act takes (`null` for any), and `NotCaptured.why` gains the refusal. Today everything fetched is filed, so a sweep's format would file what it does not want.
  - How many of the given documents still wait for a member (at `collected`, not set aside), `null` when unreadable: a sweep's backlog. `heldCaptures` lists by member and project, for a session.
  - A document's address, read with no sight, so that expunging one finds the watches of its address in every project.
- **`intake/acquisition`**: for a call of the scheduler's class, how a document is watched (`DocumentProfile.kind.watching`) and whether its list could not be read. `textOf` admits a member and the assistant alone.
- **A reader of listing pages**: links with their text, feed items and sitemap entries, with bounds. `found/html-capture`'s scan gives links with no text, and capture's `linksOf` neither has the text nor admits the scheduler. *Recommend:* an additive, pure reader in `found/html-capture`, over the bytes file safety gives (`readForUse`).
- **`kernel/authority`**: whether one project is active, asked with no caller. `ProjectLister` needs the scheduler's call, and `Running` is told to members too.

**Blocks a part**
- **`kernel/authority`**: `WatchPause` names what a member follows and a policy. It should name watched addresses and named requests too. One reader is registered for each kind, so the composition root joins `standingBehind(…, "watch")` with that of `slice/following`; no code changes there.
- **`kernel/provenance`**: the comment of `DirectedByRequest`: a watched address too. No code.
- **The grammar of ids (`a7ncz0`)**: `WATCH`, `NREQ` and `SWEEP`, opaque.
- **The package that keeps a project's stage**: whether a project is closed. Until then no sweep runs.

**What the packages above give and take**
- `slice/following`: `registerAlsoWatched` (policies), `registerMeetingClock`, its half of the pause reader; it uses `setWatchEnd`, `watches`, `newsAfter`, `fetchingPause`. Its fetches stop with the same gate, which is fetch's.
- `slice/publication`: `restingDocuments` fits `registerRestingSources("finding", …)` through the root, one entry for each project. `slice/understanding`: the same for objectives, `registerWatchedInvestigations`, `registerWorkOrder`; it reads `newsAfter`. `slice/steps`: `newsAfter`.
- The root: `CaptureStart.forgetters` names this package.
- The linear-time matcher of a sweep's terms lives in this package: old `link-sweep/sweep-match.mjs` is pure and can be lifted.

## Questions

All technical. Each recommendation is followed meanwhile.
- **T1. `j323sj` and `fbs21p` against `fycvfs` and `m3nb22`.** The first two give an address one schedule and let a later owner's setting replace an earlier one's. Then a hidden project changes what an outsider reads, and one owner slows another's watch. *Recommend:* fold both: the schedule is the address's "as each project watches it", still one for all its versions.
- **T2. `t39epn`**: the slate names requests and sweeps. *Recommend:* add watched addresses.
- **T3. `0fbxqg`** says both "anyone" and "a member who may write the record". *Recommend:* any member who may see it; fold.
- **T4. `rgr3qn` (open)**: may the system capture afresh by itself where the held copy is a shell? *Recommend:* no, and close it: `checkNow` and `takeVersion` are the member's two acts (survey T16).
- **T5. `qxqtgv` (open)**, for this package: as choice 2.
- **T6. `z67wfz` (open)**, for this package: the Status items of `OPERATIONS_ITEMS`, each with something a member can do. A move raises none, since `9jg1bq` states it and never flags it; survey C had one.
- **T7. `n7m2m0`** calls an owner's adoption "the ratification". Any member of the project may watch the document too (`0k5j2t`), and that ends the proposal. *Recommend:* say so there.
- **T8. `1g9bz7`** files a sweep's documents "in the sweep's project". They are the team's, and only what they were captured for names the project (`fycvfs`). *Recommend:* fold the words.
