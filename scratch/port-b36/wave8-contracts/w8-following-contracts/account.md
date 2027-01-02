# Account: w8-following-contracts

**Done.** On claude/w8-following-contracts (committed, not pushed; no pull request): four papers in docs/engineering/slices/splits/contracts/ and the page docs/engineering/slices/port/owed/w8-following-contracts.md. Nothing under packages/. Type-checked together with the papers of waves 4 to 7: no error in any paper. (`intake-file-safety.ts` was left out of that check, since it holds only what its package adds.) No test was run: there is none.

**Sizes, formatted / bound:** slice-follow-readings 77,911 / 79,757 (two checkers), slice-following 61,774 / 64,131, slice-watches 39,944 / 41,652, found-row-changes 6,975 / 7,404. None near 90,000.

**The 175 items:** main has the drawing's list, none more or fewer (source: e3f7cae96; unchanged on main since). By script, each stands in one paper: 112 word for word but for the handle, 63 changed, 66 new. `RowCounts` and `RowChanged` moved to found/row-changes and are passed on by follow-readings.

**One departure from the task text, on purpose.** The task asked that a follow expunged whole also take its addresses out of the log of looks (`forgetLookWords`), and for a sentence on `5d3t3q`. Item 624, on main, has since held both, for a follow too: it goes further than what Bob approved in 558 (c), and waits for his answer to `qny0exanm`. The papers leave the log as it is, say so, and need no 403. If he wants it gone, `forgetReadings` gets one call more.

**Changed items, with users on main:** none must act now, for these are papers. At the landing: `MarksTold` (slice/find `Marks`, ui/find; a job before), `PlanReader` gets `mattersSeen` (slice/plans, a contract alone), `FollowWordsItem`, `FollowEntry`, `followWordsExpungedUnderHold` (edge/words, app/plane), `SecondLook` (nobody but the words). The rest are comments.

**Notices taken, in the words** (closed by the landing, not here): n115fsra4, n78qx3m7p, npsqh258p in slice/following; nakhwgshs in slice/watches; nvxazjeqv in slice/follow-readings. netzz0wfn is ui/subjects' and stays there. None raised.

**Decisions, each with its tradeoff**
- follow-readings gives the order (`dueAmong`), following filters. It keeps, beside each turn, when it comes and after which instant none does, worked out anew in each change's transaction. *Tradeoff:* a derived instant on a row. A thing read while a list is paged may be told twice, never left out.
- `readingCut` is part of `followMoved`: one table of moves, a cut and a turn never apart. *Tradeoff:* another name than the drawing's.
- Filling `registerFollowed` answers a hold, and only by it are turns moved or readings forgotten. *Tradeoff:* one type more.
- Turns that passed are written into the follow's history through the slot (`passed`), the one write upward. *Tradeoff:* follow-readings calls into following's transaction part; else two histories would have to be paged as one.
- Unfilled slot: nothing is followed. Unfilled `registerReliers`: nothing is relied on, but expunging whole throws, so that it can't leave notes behind.
- Each consumer stands where its work is: `following-upkeep` in following, a new `watched-meetings` in watches.
- `followSubject` of what was expunged whole makes another follow under another id.
- Reading and comparing rows comes out as `found/row-changes`: follow-readings' source falls from about 275 to 195 KB (estimates). *Tradeoff:* one package, entry and pull request more.
- Watching or flagging several at once isn't written: `yjtmcf` and `2aj7dr` speak of one item; a screen can call the act for each.
- A link that serves only matters the call can't see is shown to it nowhere. *Tradeoff:* it reads as though no watch were linked.
- An archive's copy confirms no removal and undoes none. *Tradeoff:* a page back only in an archive goes on reading as gone until the source answers.

**For Bob, to be raised by whoever lands this** (on `mwn6jz`, no open question there; full text with context, options and costs in the page under "Owes"): whether a watch says that a project relies on it which the reader can't see. `mwn6jz` and `m3nb22` conflict. Decided meanwhile: only what the reader may see counts, so somebody may stop a watch a hidden project relies on. `qny0exanm` stands as asked.

**What the units that write the code must know**
- Order, four pull requests, main whole after each: (1) found/row-changes alone; (2) users: tools/world-following with the world of slice/registers; (3) users: `Marks` of slice/find with ui/find, edge/words, app/plane; (4) the landing: the three pieces, app/plane, edge/words and the inside of the starter. 1 to 3 side by side. All after capture, norms, acquisition and standing acts have landed.
- New handles in a start: following takes `readings`, watches takes `following`; slice/plans takes `watches` at its own job; slice/registers and slice/standing change no start. Only the world of slice/registers must start the pieces.
- app/plane: start in the order readings, following, watches; following is no forgetter any more, the other two are; its rebuild runs before follow-readings'.
- `NotRead` keeps its words under slice/following too, for ui/find and ui/intake look there.
- D rests on slice/action's `holdCheck` (nzpr2d8jd): until it answers for what belongs to no project, a confidential expunging of a team-wide follow would pass a hold.
- The coordinator's changes to ORDER.md, README.md and following.md stand in the page under "Owed by others"; the canon's words under "For the canon".
- Tools kept in the scratch folder: build.mjs (papers from source.ts and the plan-*.mjs edits), verify.mjs, titles.mjs, tc/make.mjs, report.txt (each changed item with its reason).
