# Civicsmith re-architecture: handoff

Brought up to date early on 23 December 2026 (UTC). The newest "Now" section comes first and governs; the older ones below it are history: the substrate, its contracts, then the kernel; the section of 19 December records the canon's population (waves 0 to 7 done). The sections from "The situation" onward were written on 17 and 18 December and still hold, except where "Now" below says otherwise. Read it whole before anything else. The repository's `CLAUDE.md` holds Bob's standing approvals; it governs.


## Now (23 December 2026, early, kept by Port #6): the published case's form settled; Port #5 has finished

**This section governs.** What each merged unit leaves for other packages is in one table, [`OWED.md`](../engineering/slices/port/OWED.md): read it in place of the reports.

**Questions for Bob:** the rule is in the root `CLAUDE.md`, "Questions for Bob" (item 379; pull request 270, which only Bob merges). What the older sections below say of who raises them, and of sending `FOR-BOB-*.md` files to the discussion session, no longer holds. Those files are closed: each question in them was raised in the viewer or settled without him.

**On `main`,** pull requests 222 to 271 (those from 260 on are new since this section was last written):
- *Built:* old Word and Excel files (228); limiting material afterward (231); sources and the inbox (236); fetching through the team's own browser, and `intake/capture` over it (242, 256); a published case's form, whole: contradictions, carried outcomes, determinations, and a member's credit kept from edition to edition (238, 258, 267); providers' programs run by the keyholder itself (235, 249); where each provider takes a key (253); the second round against leaks (254); an assistant's run over the team's record alone, and one opened with no session (257); **`intake/file-safety` (261)**; pages offered only over `http`, and both sign-ins forgotten with a page (266).
- *Contracts:* projects (224), case preparation (234), inquiry and operations brought up to date (243), the assistant and its worker (244), signing (245), determinations and action (246), our own browser tool (247), standing questions (257), **filings, escalation and plans (262)**.
- *Decisions:* harvest map §6 items 366 to 379 (260 recorded 372 and 375). The next free number is 380. The search engines compared, with a trial (259, 263, 264, 271); the approved rule on low-risk files restored (265).

**Port #5 has finished** and handed everything to Port #6: write to it no more.

**Running now, all started by Port #6.** Each unit merges itself. The arguments are in `../engineering/slices/workflows/`; the discussion session's readings that some of them rest on are in `rulings-read/` there.

| Unit | Branch | Arguments |
|---|---|---|
| Putting a copy back: each `OwnerRebuild`, who gets in first, the files of imported cases. Landing (pull request 269) | `claude/s-restore-owners` | `signing-leaks-restore.json` |
| The assistant's contracts by items 373 and 374; when to ask again, on a refusal; the edge kind `cites`. Landing (pull request 268) | `claude/s-assistant-search` | `assistant-search.json` |
| Whether each plan allows unattended work (items 376, 378); a key given to a provider's program; the programs still missing | `claude/s-ai-accounts3` | `ai-accounts3.json` |
| The code of `intake/acquisition`, then of `slice/content` | `claude/s-acquisition`, then `s-content` | `acquisition-content.json` |
| Plans, escalation and filings by Bob's later rulings, with folds; then file safety by the low-risk rule, and the structure of RTF and mail | `claude/s-plans-fix`, then `s-file-safety2` | `plans-safety.json` |

**Look at, as they land:** that `s-ai-accounts3` loads "ruled out" for no plan (item 378); that `s-restore-owners` covers the four derived tables of `intake/capture` and publication's new table `removed_under_hold`.

**Next, in this order** (Bob may change it):
1. After `s-content`: the code of `slice/inquiry`, `operations` and `find`, then `following`.
2. Before the code of filings and action: a unit in `found/jurisdictions` for the starter templates of Bob's D8, with the phrasings, evidence standards and legal organizations they need (`s-plans-fix` lists them). Before the first case is signed: `intake/sources` records which member knows a source, and what shows a document genuine.
3. Then `steps`, `contradiction`, `case-drafts`, `import`, `docket`, `understanding`, `registers`, `projects` (with the op that keeps a member's own advocacy text, `rdj7v6`), `case-preparation`, `case-signing`, `determinations`, `action`, `filings`, `escalation`, `plans`. Each one's notes in `contracts/` say what comes before it.
4. What nobody holds: the composition root, `edge`, the screens, the installer.

**Holds:**
- **Fetch no results page of Google's, or of another search engine.** Which engine is the default is open, in the viewer (`qhk6kjbpg`); build the setting and name no engine. `../engineering/slices/SEARCH-ENGINES.md` compares them.
- **Publishing at a set time** stays in the contract of signing; its code waits until after the beta (item 82).
- **The browser tool** goes to no browser's store until Bob confirms it is ready (item 377).

**The discussion session is Arch #7** (session_018BhcedRPjCEk2cRNvpdqdT). Send it each unit's text for §6 before it is recorded, and ask it for each number. Still to be recorded: on 372, the texts of the assistant, its runs, `s-ai-accounts2` (being corrected), `s-leaks2`, `s-case-form` and `s-case-form2`, and the contracts of plans (being corrected); on 375, file safety's (being corrected) and `s-small-fixes`'.

**Bob's wishes of 22 December:** use workers more, for small asks too, and send them paths, not texts. Until 26 December usage is limited: few, well-chosen workers.

## Now (22 December 2026, night): capture and our own browser built; the contracts reach level 9

*Superseded by the section above.* The one below it was kept by Port #5 through the day: its tables of owed items hold the detail that the list here names, and its rows on work since merged are history. Paths start from `../engineering/slices/` unless they say otherwise.

**On `main` since the morning,** pull requests 171 to 221: the changes below intake (171), the contracts of content, operations, find, following and inquiry (173), how AI accounts connect (187), testing AIs (181), a pasted key by the keyholder (204), the gate's results in the list and the accounts, with budgets, lending and privacy checks (212), `dist/ai-scorer` (221), putting a copy back, large archives and very large documents (188), procedure guides and opaque ids for norms (182), what levels 4 and 5 wait on (185), leaks closed in the substrate (208), leads in an export (207), the form of a published case (216), `intake/capture` (211), `fleet/browser` (218), and the contracts of `slice/registers`, `steps`, `contradiction`, `case-drafts`, `import`, `understanding`, `docket`, and intake's next three brought up to date (201). The open notices were taken in Bob's order (§6 item 354): only `intake/fetch` is left of step 2.

**Running in Port #5** (session_018Bhcef5ZvxVbUjENzuxKV5), "the runner". Each unit lands by its own pull request (`docs/engineering/substrate/workflows/units.js`). Leave its branches to it; it messages you as each merges, with what its report leaves. If it is silent for two hours, take over.

| Chain, in order | Branches | Arguments |
|---|---|---|
| `intake/capture`'s second round (items 351 and 357 (c), and what operations, find and following ask), then the code of `file-safety`, then of `acquisition` | `claude/s-capture2`, `s-file-safety`, `s-acquisition` | `intake-code.json` |
| The code of `intake/sources`, then the contract of our own browser tool (item 359) | `claude/s-sources`, `contract-browser-tool` | the same |
| `intake/fetch` by our own browser, with its 25 notices | `claude/s-fetch-browser` | `fetch-browser.json` |
| `fleet/provider-programs` with no token in our hands (item 361); it stops to report if the platform can't | `claude/s-provider-tokens` | `providers.json` |
| Word before 6, Excel before 5, and structure in pieces | `claude/s-old-formats` | `case-format.json` |
| The contract of `slice/case-preparation` (`slice/projects`' is written and has landed or is landing) | `claude/contract-projects`, `contract-case-preparation` | `l7.json` |
| Harvest map §6 item 366, a court's order and a whole edition deleted | `claude/item-366` | |

**Next, yours to start,** in this order (Bob may change it):
1. **At once,** since none meets the branches above: (a) the contracts of `slice/determinations`, `action`, `filings`, `escalation` and `plans` (`survey/g-action.md`; litigation holds belong with action or plans), and of `slice/case-signing` once `case-preparation`'s has merged; (b) the contracts of `slice/assistant` and `fleet/agent` (`survey/f-assistant.md`, `survey/i-openai.md`: OpenAI comes first, item 335; item 353 (b): a member's unattended work on their own subscription opens its secret by a context that is not `away`, with a test); (c) `DisclosedContradiction` in a published case, with its words, checks and checker (`contracts/contradiction-port.md`), before `case-preparation`'s code.
2. **After `s-capture2`:** one unit for the second round against leaks and the four answers of item 360 that are not built yet; one for putting a copy back (each package's `OwnerRebuild`; who gets in first is Bob's `qkzk4t8w7`). Then `intake/capture`'s nine points for our own browser, once `s-fetch-browser` has merged (`contracts/browser.md`).
3. **After `s-acquisition` and `s-fetch-browser`:** the code of `slice/content`, then `inquiry`, `find` and `operations`, then `following`. What each waits on: `below/integration-below8.md`. Then `steps`, `contradiction`, `case-drafts`, `import`, `docket`, `understanding`, `projects`, `registers`, whose notes in `contracts/` each say what others must change first.
4. What nobody holds: the composition root, `edge` and `dist/bundler`; adapters for the AI providers newly allowed (`PROVIDERS.md`); marks on the AI list told to Bob inside Civicsmith, never by e-mail (item 361, `dist/ai-list`, notice `nfq5styyf`; the means is still to be designed); publishing retired sets and results of the gate (`17dm6j`); a place for a member's sign-in that must end without its holder. The rest of the "Owed" table below.

**Decision texts:** items 360, 362 and 363 are recorded and folded. Ask Arch #5 (session_018BhcedDca5G2A3TQnLqcf5), the discussion session, for each number, and for a reading against Bob's rulings; record several on one number. The next free is 367. New to know: 361 (a secret is passed by reference, never by value; which providers' plans are offered; marks on the AI list never by e-mail), 364 (a lender's own work doesn't count against their loan's limit), 365 (Bob: "Keyholder counts": `fleet/keyholder` stands as built, `qafbt92xm` answered), 366 (an edition is deleted whole or not at all; the rest comes back in a later one). Each unit's own text goes on a number when it merges; Port #5 records those of its branches, or sends them to you.

**Bob's questions** are in the canon viewer (`canon questions`), raised by Arch #5 alone: send it each `FOR-BOB-*.md`, and check that it is there before saying so. **Only Bob can do, later:** read the seven procedure guides before the first release (consent decree first), and have a lawyer check the points in `port/b7-guides-port.md`; make the key that signs the list of AIs; set the pass marks after the first measuring run; open trial accounts with AI providers, OpenAI first; allow `registry.cloudflare.com` in the environment when our container images are to be built and pushed (none ever was). The token in the environment may now use containers; only a test he approved has.

**Lessons of the day.**
- Every pull request a worker opens costs this session a long notice, even unsubscribed at once: make units fewer and larger, and answer such notices in a few words. This session went from nothing to 60% in under four hours, much of it on notices and small updates.
- Scratch folders are shared: give each agent its own, and keep your scripts in one no agent uses. A worker's script once stood in the place of this session's, and was run.
- A chain does not wait for the slowest unit; a joined stage does.
- Four processors carry about eight workers at once.

## Now (22 December 2026, evening, kept by Port #5): the slices' level 0 and the published record built; intake's code next

**Merged today, pull requests 131 to 169:**

| Packages | Merged |
|---|---|
| Kernel, foundations, substrate | What the slices and intake need below them: #131, #142, #146, #155, #160 |
| `found/reading`, the document readers, `.doc` and `.xls`, large PDFs | #133, #154, #140 |
| `fleet/pdf-worker`, `ocr-worker`, `sheet-worker`, `file-scanner` | #135, #137. No scanner image was ever built or run |
| `slice/basis`, `slice/case-document`, `slice/seal-format`, `tool/case-checker` | Contracts and code: #134, #144, #150, #152, #153 |
| `slice/publication`, `slice/public-read`, `slice/network` | Contracts #139, #150; code #162 |
| `slice/looks`, `bias`, `export`, `guides`, `ai-accounts`, `intake/fetch` | Contracts #138, #147, #149; code #165. **Build nothing on `slice/ai-accounts` until `claude/ai-routes` merges:** it still handles tokens, against items 332 and 333 |
| `intake/capture`, `file-safety`, `sources`, `acquisition` | Contracts alone: #145 |
| Canon folds, provider facts and terms, harvest map §6 items 314 to 336 | the rest |

**Still running in Port #4** (session_018BhcedWseP9swXJGaqPhLm), "the runner". It stays open until each has merged, and messages you. Leave their branches to it; if it is silent for an hour, take over. Each batch is one workflow that merges itself. Its arguments are in `../engineering/slices/workflows/`.

| Batch | Branch, and its units' | What it brings | Arguments |
|---|---|---|---|
| Below intake | `claude/below6`, `claude/s-b6-*` | Items 322 to 329 in the kernel, readers, intake's contracts, `substrate/time`. First stage integrated | `below6.json` |
| Contracts, levels 4 and 5 | `claude/contracts-l45`, `claude/contract-*` | content, operations (integrated); find, following, inquiry | `l45.json` |
| Three new units | `claude/new5`, `claude/s-restore`, `s-archive-worker`, `s-structure` | Putting a copy back and taking an export; large archives; structure in pieces | `new5.json` |
| How AI accounts connect | `claude/ai-routes`, `claude/s-keyholder`, `s-provider-programs`, `s-ai-routes` | Two fleet programs, then `slice/ai-accounts` changed | `airoutes.json` |
| Testing AIs: **merged**, pull request 181 | `claude/ai-tests` | `found/ai-gate`, `dist/ai-list`, `fleet/ai-tester` | `aitests.json` |

**Running in Port #5** (session_018Bhcef5ZvxVbUjENzuxKV5), which took over on 22 December at 18:10 UTC. The first two start from `claude/below6`, merged since (pull request 171):

| Batch | Branch, and its units' | What it brings | Arguments |
|---|---|---|---|
| Intake's capture: **merged**, pull request 211 (its hold lifted: `8rmqvz` is met, `zfxwwe` and `72kdx3` go to the next unit) | `claude/capture` | Its §6 text and folds (`5d3t3q`, `pv4be6`, `gse9ge`) await a number, with `below7`'s follow-ups and `sub-leaks`' | `capture.json` |
| Intake's code, two chains, started: 211 has merged | `claude/s-capture2`, then `s-file-safety`, then `s-acquisition`; beside them `s-sources`, then `contract-browser-tool` | Capture's second round; the other three packages; the contract of our own browser tool (item 359) | `intake-code.json` |
| Providers' own programs | `claude/s-provider-tokens` | Bob, item 361: a secret is passed by reference, never by value, so nothing of ours but the keyholder's mechanism carries or opens a token; and which plans are offered. If the platform can't do it, tell Arch #5 what it can before building more | `providers.json` |
| Guides and norms: **merged**, pull request 182 | `claude/below7` | Its decisions 1 to 5 await a number | `below7.json` |
| Our own browser: contract merged (pull request 180), code under way | `claude/browser`, `claude/s-browser` | `fleet/browser` | `browser-code.json` |
| Below levels 4 and 5: **merged**, pull request 185 | `claude/below8` | Its decisions and two folds (`a7ncz0`, `sm6c0p`) are item 353, to be recorded | `below8.json` |

Since the evening of 22 December each unit lands by itself, by `docs/engineering/substrate/workflows/units.js`:

| Chain | Branches | What it brings | Arguments |
|---|---|---|---|
| AI accounts, one after another | `claude/s-pasted-key`, `s-ai-join`, `s-ai-scorer` | A pasted key by the keyholder (item 347); the gate's results in the list and the accounts, with items 344 and 348 (d); `dist/ai-scorer` | `ai-join.json` |
| Contracts of level 6: **merged**, pull requests 195, 196, 197, 200 | | `steps`, `contradiction`, `case-drafts`, `import`. Item 358, with `intake-next`'s, is being recorded and folded on `claude/item-358`; 359 and 361 are Arch #5's, 360 is being recorded here (`claude/item-360`: the notices, `sub-leaks`, `capture`), and the next free is 362 | `l6-*.json` |
| Contracts of levels 7 to 9 | `claude/contract-understanding`, then `contract-projects`, then `contract-case-preparation`; beside them `contract-docket` | One contract each. After them: case-signing, determinations, action, filings, escalation, plans, and the assistant with `fleet/agent` | `l7.json` |
| Public registers: contract **merged**, pull request 194 | `claude/contract-registers` | `slice/registers`. Eight packages change before its code; first measure whether a whole federal cycle fits the store (`contracts/registers.md`) | `registers.json` |
| Intake's next contracts: **merged**, pull request 201, all their notices closed | `claude/s-intake-next` | What `intake/capture`, `intake/fetch` and others must change: `../engineering/slices/contracts/intake-next.md`. Its §6 text and six folds are to be recorded with those of the level 6 contracts, on one number asked of Arch #5; agreed: a member may not limit material another member also brought in | `intake-next.json` |
| Rows that tell of hidden ones: **merged**, pull request 208 | `claude/s-sub-leaks` | Its §6 text awaits a number | `sub-leaks.json` |
| Open notices: steps (3) and (4) of Bob's order **done**, pull requests 199, 206, 215, 217 | `claude/s-notices-*` | Their §6 texts (`notices-*-port.md` in `../engineering/slices/below/`) await one number, with those of `capture`, `sub-leaks` and `below7`'s follow-ups | `notices.json` |
| The form of a published case | `claude/s-case-format` | Items 343, 348 (f) and 351's deletion for cause in `slice/case-document`, `publication`, `public-read`, `tool/case-checker` | `case-format.json` |
| Exports, then old files | `claude/s-export-leads` then `s-old-formats` | Leads in an export (348 (c)); Word before 6 and Excel before 5 (351), and very large documents in `found/reading` and `found/redaction` | `case-format.json` |

**Next, yours to start,** in this order (Bob may change it):
1. After `claude/below6`: the code of `intake/capture`; then `intake/file-safety` and `intake/sources`; then `intake/acquisition`. First do what its report (`../engineering/slices/below/integration-below6.md`, "In no unit yet") leaves without an owner: capture waits on two rows of `kernel/provenance` and `slice/looks` there.
2. After `claude/contracts-l45`: the code of `slice/content`, `operations`, `find`, `following`, `inquiry`. Its `integration-contracts-l45.md` lists canon folds owed before it reaches `main` (agree with the runner who makes them) and what blocks the code of content and operations.
3. The contracts of the next levels of `SURVEY.md`, from level 6 on, each checked blind before its code.
4. The contracts of `slice/assistant` and `fleet/agent`, once inquiry, find and content have theirs. OpenAI comes first (item 335, `../engineering/slices/survey/i-openai.md`: no scoring or classifying of people; an opaque id for each member).
5. The smaller owed items:

| Owed | Where the detail is |
|---|---|
| Left by the published record and level 0: guides' expunging, tests of `slice/network` and `public-read` with the real `intake/fetch`, a list of `slice/case-document`'s record fields | `integration-slices-pub.md`, `integration-slices-l0.md`, `integration-case-tools.md` in `../engineering/slices/port/` |
| **Before a first case is published:** the project id form, `sameCell`'s two cases, a clean copy that is the file itself | `integration-case-tools.md`; `integration-contracts-l45.md` |
| Composition root, `edge` and `dist/bundler` (nobody's yet): every slot, reading and alarm the reports name; the checker published with each release; the Worker's `limits.subrequests` above 20,000, after checking Cloudflare's maximum, or `readyEdition` made resumable | the integration reports, "Left for other packages" |
| Kinds of action with no guide yet: seven procedure guides | `integration-below6.md`, 5 |
| Checks against real things: the four export renderings against their published standards; `intake/fetch` against one page, Drive, archive and timestamp; scanner images; memory in a deployed Worker; a named key at Cloudflare's gateway | `integration-slices-l0.md`; `../engineering/foundations/port/file-scanner-port.md`; `../engineering/slices/contracts/provider-facts.md` |
| `fleet/browser`: its contract is on `main` (pull request 180). Its folds are item 345; its code is under way; then `intake/fetch` (16 points) and `intake/capture` (9) after `claude/capture` | `../engineering/slices/contracts/integration-contracts-browser.md` |
| Nothing in a case tells the hour an unnamed source's material came in (item 343, on `main`): `slice/case-document`'s format, after `claude/new5` and before `slice/case-preparation`; then `tool/case-checker`, `intake/fetch`, `intake/capture`, `intake/sources`, `found/signatures`, `found/images` (does it keep dates in Excel and PowerPoint comments?). Seven notices | `../engineering/slices/contracts/unnamed-source-time.md` |
| Reading a picture beside a page's text (`found/reading`, then `intake/acquisition`'s contract) | `integration-below6.md`, "In no unit yet", 4 |
| Titles only: notices `ncjd4s493`, `neej8xysf`, `nbrfrqw0s`; three citations of `ddfese` in `slice/publication` | with the notices pass |
| **Done.** The container header test (22 December): a container's direct request names nobody; with interception on it does, so keep it off. Look again at the first deployment, from a source outside Cloudflare. Pushing our own images from a session needs `registry.cloudflare.com` allowed | `measurements/container-headers/RESULT.md` |
| With the code of levels 4 and 5 (from Port #4): titles of `j323sj` (operations, and its keys), `ddfese` and `3ez2qf` (inquiry); following compares datasets over the memory bound, and text neither JSON nor delimited (work owed, not a limit); operations lets an administrator set how often the team's own watch runs, touching no project's, if its code can (item 340 (a) has nobody) | item 340 |
| Notices open from the folds of 338 to 340: `kernel/dimension` `m3hdz1`; `slice/bias` `3ez2qf`; `slice/publication` `ddfese`; `intake/capture`, `substrate/time` `qq843j`; `substrate/ties` `gkmjxa`, `qe31gt`, `jxdmhc` | `canon notices` |
| `slice/ai-accounts`, after `claude/ai-routes`: a member's budget used up passes to the next account available to them, in the order they rank (item 344, which answers `qj44xbqsd`) | item 344, once on `main` |
| Testing AIs (`claude/ai-tests` merged, pull request 181), one batch after `claude/ai-routes`: first `slice/ai-accounts` and `dist/ai-list` take the gate's results and the tester's contract, with item 344; then a new program in `packages/dist`, apart from `dist/ai-list`, which opens and scores teams' sealed results and runs the gate on Civicsmith's own listed AIs. Until both, no AI can pass any part. No site may offer the test until a pasted key goes round the main program (`fleet/keyholder`). Its decisions are item 346; the new program is `dist/ai-scorer` (`egx6tw`). **Decided, to be recorded and folded with this batch (`6444ny`):** the tester never holds a key. A key pasted for a test goes from the browser to `fleet/keyholder`, which adds it to the tester's calls and destroys it when the run ends, since item 333 makes the keyholder the only program of ours that can open a token. *Tradeoff:* a test needs the keyholder up, and one more step in each call, and a team's result rests on two programs: whoever altered its keyholder could alter what the tester sees. Item 347, agreed by Arch #4 with two conditions: the key is bound to the one public https address the administrator stated for that run, every other refused, private ones included (`rkzt3a` says so); and the keyholder passes requests and answers unchanged but for the credential, the bundle still made and sealed inside the tester. `6444ny`'s body and why are reworded | `../engineering/slices/port/integration-ai-tests.md` |
| A lawful demand's kind checked against the profiles in `slice/looks`, `intake/capture`, `intake/sources`, `substrate/organisations` (`9vk4q9`), one unit after `claude/capture` | `../engineering/slices/port/integration-below7.md` |
| Before the first release a lawyer checks the points `b7-guides-port.md` lists, and Bob reads the seven guides (consent decree first: is that kind still needed?) | `../engineering/slices/port/b7-guides-port.md` |
| Bob's six answers of 22 December (item 348): `slice/export` takes leads shared with a project and their looks, leaves out private ones, says so and tells each author (`awqq55`; after `claude/new5`). A site that offers only `http` is fetched, the capture saying it was unprotected and graded no higher than an archive's copy (`f79d4s`, `3r3zkk`: `intake/fetch`, `intake/capture`, `fleet/browser`'s `not-https`). The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit; a founder who chose no assistant gets none (`0d89fp`, `6j100t`: `slice/ai-accounts`, with the joining batch). Words that call a case's words an exception to words-as-codes are reworded (`19f91f`, `f2amss`: `slice/case-document`) | item 348; `canon notices` |
| Six more answers of Bob's (item 351, Arch #5's): a redacted document's original stays as it is, seen by whoever could see it (`8rmqvz`: `intake/capture` does the opposite; **hold its merge to this**); a limit to projects can be set later, while nothing outside them rests on it (`72kdx3`: `intake/capture`, held to it as to the first); such material goes to an outside security company only by the member who could open it to the team (`f36f29`: `intake/file-safety`); `>=B` means B and better (`0ych53`: `found/query`, `slice/find`); Word before 6 and Excel before 5 are read (`xycnc7`: `found/formats`, `found/reading`); an edition can be deleted for cause (`mtb4xp`, `7jqj2r`, `t5w5rx`: `slice/publication`, `slice/public-read`) | item 351 |
| Providers' rows are no longer provisional: `../engineering/slices/PROVIDERS.md`, verdicts in `../engineering/slices/survey/provider-terms/VERDICTS.md`. Adapters for those newly allowed. Waiting on Bob: `q2q26fk3y`, `qt3w6631f`, `qafbt92xm` | item 336 |
| **The open notices, in the order Bob set on 22 December (item 354, Arch #5's: "Port #5 should settle the remaining notices in the order you proposed"):** (1) running units finish, each taking its packages' notices; (2) `intake/fetch`, `file-safety`, `sources` and `acquisition` are settled before the code of content, operations, find, following and inquiry; (3) meanwhile, the packages nobody is changing; (4) rewordings beside other work. Each is read against code and contract, never closed by its title. Tell Arch #5 the count when (2) is done | `notices.json`; `canon notices` |
| `slice/assistant` and `fleet/agent`, in their contracts and with a test: a member's unattended work that runs on their own subscription (`jhjpfs`) opens its secret by a context that is not `away`, since one so marked opens none; `away` stays for standing questions | item 353 (b); Arch #5 |
| **Nothing can be put back until:** each package offers an `OwnerRebuild` (`kernel/record`, `slice/network`, `publication`, `public-read`, `guides`), and record, provenance and authority carry what it needs. One unit, after the kernel's notices and `claude/capture`. Who gets in first after it is Bob's question `qkzk4t8w7` on `ghdev7`, in the viewer | `../engineering/slices/port/integration-new5.md` |
| Item 357, Bob's: (a) our own browser tool: **in the first build** (item 359, Bob), contract right after `intake/capture`'s received route: a package of its own in the tier `tool`, and a place in `SURVEY.md`; bound by `qpt20g`, `w3w457`, `sm9h8n`: optional, one act of the member's, never unattended, what they are shown first, received material's grade, the saved file still works for everyone, the narrowest browser permissions, a store's review holds up nothing else; (c) a member who limited confidential material hands it, before leaving, to another member of the named projects, who stands in their place; with no hand-off nobody opens it or sends it out, and no owner does (over item 310 and part of 351). Any contributing member of a project takes over a sweep. Whoever removes a member sees a count of what that member holds. `intake/capture` (**hold it to this, with `8rmqvz` and `72kdx3`**), `intake/file-safety`, `slice/operations`, `kernel/authority` (`zfxwwe`, `zk9t2b`); (e) privacy checks, given to `claude/s-ai-join` | item 357; `canon notices` |
| After `claude/s-case-format` and before `slice/case-preparation`: `DisclosedContradiction` in a case can't state what `kz6rn4` and `w6sevv` ask; format, words, checks and checker together | `../engineering/slices/contracts/contradiction-port.md` |
| Before the code of steps and contradiction: `slice/network` counts work kept as rows; `slice/inquiry`'s contract gives `openFor` legs, a typed read of held claims and projects' conclusions without sight; `kernel/authority` a private-matter read | `steps.md`, `contradiction.md` in `../engineering/slices/contracts/` |
| What `slice/import` and `case-drafts` ask of others before their code: caveats in `slice/case-document`; `NamedBytes.files` with `slice/export` and `slice/restore`; `intake/sources` counts a reader's items by link; weeks of drafting only in `slice/network` | `import.md`, `case-drafts.md` in `../engineering/slices/contracts/` |
| The population map check, for some 15 maps, not run since items 352 to 356 (slow) | `docs/canon-index/population` |
| **Decided, to be recorded and built with the second round against leaks:** a canceled event dates nothing: no norm, post or amount. Older AI test results join after a new version of the gate only where that version says which older sets it still scores (`eesct0`). To fix there too: half a surrogate pair in an annotation's text (`kernel/record`); an interest check says when it was cut at 500 facts (`substrate/organisations`); `na8ews6dy`, an edition deleted for cause, in `kernel/store`; `n50`-like notices raised since | `notices-kernel-port.md`, `notices-substrate-port.md` |
| Second round against leaks, one unit after `claude/capture`: `kernel/provenance`'s `receiptsAt` and `awaitingDetermination`, and feeds that take no caller, answer no row number; `GUD` ids opaque; `money`, `analysis` and `obligations` neither show nor sort by a put-off event's day (`na71jfhft`; `nk226thwf` on policies). **Decided, to be recorded with it:** a norm dated by a canceled event has no date; only the system's own sight asks `arisingIn` whether all duties are met, so a member isn't told `partial`; `placeInStage` doesn't refuse for an item the caller can't see: both are placed, and whoever sees both sees the conflict (*tradeoff:* two items can stand in a one-item stage until then) | `../engineering/slices/below/sub-leaks-port.md` |
| Marks on Civicsmith's AI list reach Bob by Civicsmith's own means, never e-mail (item 361): `dist/ai-list` | item 361 |
| Litigation holds: with `slice/plans` or `slice/action`, no package of their own | `../engineering/slices/survey/g-action.md` |
| Programs of AI providers, after Arch #4's new research on terms: add adapters for those newly allowed; the 17 and 12 of the first survey are provisional | item 336; `../engineering/slices/survey/provider-terms/` |
| Lines to Bob, not questions, not known to have reached him: the assistant loses a login when its member signs out; turning archive saves off drops those waiting; no built-in AI until the founder answers; and what members see of `claude/below6` | `integration-below6.md`, decisions 4, 5, 7, 8 |
| Open contract notices, each read before it is closed | `canon notices` |

**Bob's open questions, 22, all in the canon viewer** (`NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`). Contracts go by each one's "Now" until he answers.
- *Capture and files:* `qjbbebhsb` our own browser tool; `q9axa8kze` who sees a failed capture; `qepzek48a` sites with only `http`; `qjay4vwee` the original of a redacted document; `qgzx0xvt7` confidential files to a security company; `qgzrajqmx` limiting material later; `qjbx1rhhd` Word and Excel before 1993; `qt5nee3gx` files no scanner can clear; `qwt7vb1b2` three details on leaving members.
- *AI accounts:* `qj44xbqsd` a member's account past a project's limit; `q0j0fxmkw` lending an API account; `qjje6q12q` the built-in AI's cost; `qyj8d028q` OpenAI and the privacy check. `qbhbw454w` providers' programs and `qxd2kjm9m` ChatGPT sign-ins wait on Arch #4's research.
- *Cases and the rest:* `qe69t5mq5` destroying what is published; `q8hrb1sck` an order over a whole edition; `qenzjckx1` a withheld source at D; `qsmj61z44` a case's fixed words; `q3nfwcgb2` leads in an export; `qx1fqqjnt` withdrawing a teammate's guide; `qveq1w5bf` what grade `>=B` means.
- *Not yet raised:* reading a document in one's own language, on `6mxbdz` (`FOR-BOB-l45.md` on `claude/contracts-l45`). Look also for a `FOR-BOB-*.md` from each batch above.

**Only Bob can do, later:** make the key that signs the list of AIs; set the pass marks after the first measuring run; read the five procedure guides before the first release; open trial accounts with AI providers other than Anthropic, OpenAI first.

**Decision texts waiting for a harvest map §6 number:** `integration-slices-pub.md` and `integration-slices-l0.md` (in `../engineering/slices/port/`), then those of `integration-below6.md` and `integration-contracts-l45.md` and of the other batches as they merge. The discussion session, now "Arch #4" (session_018BhcegEoqYUH5asH8KBnze), gives out the numbers; 337 is taken, 338 to 340 are Port #4's, 341 is Arch #4's, 342 Port #4's, 343 this session's, 344 Arch #4's, 345 (the browser's contract) and 346 (testing AIs) this session's, all on `main`, 347 this session's (the tester's key), 348 and 351 Arch #5's (Bob's answers in the viewer), 349 and 350 this session's (`claude/item-349`), 352 is `slice/registers`', 353 is `claude/below8`'s, checked by Arch #5 and still to be recorded with its two folds (together with 352, when its contract merges), 354 and 355 Arch #5's (the notices' order; a member lends an API account, given to `claude/s-ai-join` in `integration-ai-routes.md`), 352, 353 and 356 (`claude/new5`'s) are being recorded and folded on `claude/item-356`, 357 Arch #5's (five more answers of Bob's), and the next free is 358. Port #4 has finished and holds nothing. K4405 names the readers of registers' formats as a foundation of their own (`register-readers`). "Arch #5" (session_018BhcedDca5G2A3TQnLqcf5) has replaced Arch #4. Bob answered `q9axa8kze`, `qepzek48a` and `q3nfwcgb2` "As recommended." on 22 December; Arch #5 folds them, and the code that touches them follows its notices. Where the providers' evidence stands: `../engineering/slices/survey/provider-terms/judging/WHERE-IT-STANDS.md`

**Lessons.** Bob's questions still go in the viewer, but one session raises them, since two were raised twice on 22 December: send the FOR-BOB text to the discussion session (Arch #5), and check that it is there before saying so. Give each unit that depends on no other a workflow and a pull request of its own: `level.js` joins a stage only when its slowest unit is done, and finished units once waited over an hour and a half (Bob asked why batches ran so long, as Port #4 relayed). Keep a joining step only where units meet in the same packages. A worker's pull request subscribes the session to its notices, so its prompt tells it to unsubscribe at once (`level.js` now does). A workflow's agents take no messages: put everything in the prompt. Remove a worktree only after its workflow has ended. NODE_OPTIONS on this machine raises Node's memory and hides failures that a small heap would show. The week's usage limit was in its warning zone on 22 December; it resets on 26 December at 11:00 UTC (3:00 am Pacific).

## Now (22 December 2026, last): intake and the slices surveyed; the changes below them under way

**Read these, not the seven survey reports:** `../engineering/slices/SURVEY.md` (36 packages, levels, how the surveys' disagreements were settled), `BELOW.md` (what the kernel and substrate change first), `SUMMARY.md` (what members see; Bob has it). Decisions: §6 items 309 and 311; Bob's answers to the summary's questions are 310, the discussion session's to record. 312 is reserved for the fleet workers and the document readers.

**Bob, 22 December, on how to work:** no test is run unnecessarily, ever (the building skill's "Tests"; CI now tests only what a pull request changed and what depends on it, and nothing after a merge); the coordinating session does its reading, joining and merging in workers, which write reports to files and return a few lines, so it never compacts.

**Running when this was written (05:35 UTC, 22 December), in the porting session before yours** ("the runner"). Each is a workflow of its own; those marked * merge themselves through a worker. The runner stays open until they finish and messages you as each one merges. Do not start work on their branches while it runs; if it has gone silent for an hour, take over from the branches on origin.

| Work | Branches | What is left |
|---|---|---|
| Kernel changes of `BELOW.md`, wave 1, then wave 2 * | `claude/below`, `claude/below2`, units `claude/below2-*` | pull requests, one for each wave |
| Document readers and `found/reading` * | `claude/found-readers`, units `claude/readers-*` | one pull request |
| Contracts of `slice/basis` and `slice/case-document` * | `claude/slices-contracts-a` | one pull request; then their code |
| Fleet workers: pdf, ocr, sheet, file-scanner | `claude/fleet-*` | the runner starts a worker to integrate them on `claude/fleet` and merge; §6 item 312 to be written then |
| Canon entries for the 36 packages (#129) * | `claude/canon-slices` | merging |

**Next, yours to start:**
1. **The slices' level 0 contracts,** as soon as `claude/below` has merged: `../engineering/slices/workflows/level0-contracts.json` holds the six units. Put your scratchpad path and your commit trailer in it, make the worktrees it names from `origin/main` (the units' and `contracts-l0`), then `python3 docs/engineering/substrate/workflows/mk.py docs/engineering/substrate/workflows/level.js <args.json> <scratchpad>/l0.js contracts-l0 "The slices' level 0 contracts"`, and run Workflow with that `scriptPath`.
2. The code of `slice/basis` and `slice/case-document`; then levels 1 and 2 of `SURVEY.md` (contracts, then code), each batch by one workflow that merges itself (`level.js`: `units` or `stages`, `before`, `integrate`).
3. `fleet/agent` and `fleet/ai-tester` after `slice/ai-accounts`' and `slice/assistant`'s contracts; `found/ai-gate`, `dist/ai-list` (canon `yjrk1d`, `fk82ka`).

Every contract follows `../engineering/slices/contracts/RULES.md`: nothing the canon calls for is put off by a session (Bob, §6 item 313: "You don't say what get's built first, I do."), and all AI provider support goes in at once, subscription keys as well as API keys. Bob has been asked, in the discussion session, about files no scanner can clear (`57ccjg`), a released file's use (`f37tfh`), who takes over a paused sweep, a withheld source at grade D (`qbvmsv`), and the rest of `SUMMARY.md`. The next free §6 number is 314 (tell the discussion session first; 312 is the porting session's).

**Lessons.** A pull request opened from a session subscribes it to notices: unsubscribe from those that merge themselves, since each notice costs context. Check "complete" against the canon's package list and each package's own notes, not the handoff: two foundations were reported complete that were not. New code has always been larger than the old, so size a package by that.

## Now (22 December 2026, later): the substrate is complete; the foundations lack the fleet workers

**Merged since the section below:** level 5, `substrate/analysis` with `found/calc`'s deferred points (#116, §6 item 301; `PORT-LEVELS.md`): all fourteen substrate packages are merged. Also #110 (Bob's "Author alone", item 304, and item 305 in ties), #113 (`found/readers-civic`, `text-chain`, `recognisers`, item 306), #114 (document vocabulary: offices' words in jurisdiction profiles, the language's words in one shared list keyed by language, item 306 (b)), #115 (`found/images`, item 306 (f): a PNG is never turned by its own data, Bob's K4831 (10)). No notice is open anywhere. 

**Foundations complete:** the last two, `found/formats-pdf` and `found/html-capture`, are #118 (§6 item 308, with the discussion session's check that lazy-loaded images and addresses inside `noscript` are captured). **Correction (22 December, the next session; Bob pointed it out):** the foundations are not complete. The five fleet workers, which the canon lists under Foundation packages (`9191zw`), were left out: `fleet/pdf-worker`, `ocr-worker`, `sheet-worker` and `file-scanner` are being ported on branches `claude/fleet-*`; `fleet/agent` waits for the assistant's survey, since it rests on what `slice/assistant` offers. Check a claim that a tier is complete against the canon's package list. If #118 is still open when you start, check its CI and merge it. §6's next free item is 309 (tell the discussion session first). Owed from 308: `found/runtime-limits` rows for the ceilings formats-pdf and html-capture still name in code; lazy backgrounds and real-address placeholders in html-capture.

**Owed, each recorded:** a reader of a project's confidentiality from `slice/projects` for analysis' fence (`j5jjrt`, item 301); `kernel/record`'s per-file sight before a slice gives members a bundle's files (item 298); a window on time's event read past 500 (item 300).

**Next:** the next tier's survey (intake and the slices), whose contracts rest on the substrate's and the foundations'; then its contracts, level by level, as the substrate's were.

## Now (22 December 2026): the substrate's levels 0-4 merged, level 5 and the remaining foundations under way

**Merged since the section below** (each ported, verified blind and fixed with `../engineering/substrate/workflows/level.js`, then checked by the coordinator: whole suite, Biome; record `../engineering/substrate/PORT-LEVELS.md`):
- Level-1 follow-ups: #95 `kernel/record` row sight (item 293), #96 `found/passages`' code (294), #97 contracts from captured text and time's 1 November holidays (295), #98 `kernel/instance` fiscal-year doc.
- Level 2: #100 `money` (296), #101 `norms` (297). Level 3: #103 `law`, `standards`, `policies` with a norms-core follow-up (298), #104 `organisations` (299). Level 4: #107 `obligations`, `judgments` and their follow-ups (300; 302 is the discussion session's ruling on a stay's end). #108 `found/formats` (303).
- No notice is open at or below level 4; only `substrate/analysis` (g5dgnf) has open notices, taken at its port.

**Decisions to know** (all in §6, numbers 293-303; 301 is reserved for level 5):
- Undetermined, never refused, where the record cannot settle a fact: a fiscal label whose year no profile settles is held with its period undetermined (canon `xsghym` refolded; item 222, `8ghvb1`); an obligor under a law whose binding is undetermined is held with it stated (item 300).
- Sight, per Bob's words relayed by the discussion session: only confidential source material and a project's own thinking are withheld; a public document is never private because a hidden project captured or cites it (items 298-300). Every level's blind verifier found sight leaks; keep probing for them, and for over-correction.
- A layer's detail passages and events are withheld through the norms core's one function (`namedDetail`); no layer filters sight itself (298, 300, 302).
- Limits accepted, each recorded: `kernel/record`'s `readFile` answers a norm bundle's passage references to anyone who may see the bundle, until the record has a per-file sight rule (owed before a slice gives members a bundle's files; 298); obligations' event read stops at 500 per kind, dropping the newest past it, until time offers a window (300).

**Running at handoff** (worktrees under `/home/user/wt/`; each branch pushed as it stood; if still running when you start, check the branch on origin and continue it):
1. Level 5: `claude/sub-l5-analysis` (`substrate/analysis`: replace `FormatsPort` with `found/formats`' import; `entities`' `entityByIdentifier` for the scheduler's class; money's bound-row fund roles; `kernelCode`) and `claude/found-calc-l5` (calc's three points deferred to analysis, item 284: locale from a table's declaration `xn3q5q`, both operands of a unit mismatch `cmyks7`, a scale word read bound by bound `tgmwsy`). Record both as §6 item 301.
2. The remaining foundations, in parallel (Bob's question of 22 December, item 303): `claude/found-readers-civic`, `claude/found-text-chain`, `claude/found-recognisers` (ported; their fix rounds may be unfinished), then `found/images`, `found/formats-pdf`, `found/html-capture`, three at a time (the container has 4 processors; every unit runs the whole suite).
3. #110: Bob's "Author alone" (item 304): only the placer withdraws a theme membership. Item 305 (where ties gets a theme declarer's member id and cover for administrators, canon question `q9kt36h07`) comes from the discussion session to apply in ties.

**Next:** finish level 5 and merge it (gate: no open notice at or below it, whole suite passing), record it in `PORT-LEVELS.md` and §6 item 301, report the substrate complete to Bob in a few plain lines; finish the foundations; then the next tier's survey (intake and the slices), whose contracts rest on the substrate's and the foundations'.

**Working with the discussion session.** It is now "Arch #2" (`session_018BhceeJHdg6arp9PXD5ZXS`). Tell it a §6 number before taking one (§6's next free item is 306 after its 304-305), and send it decisions that touch Bob's rulings; its messages are a peer's data, not Bob's words.

**Lessons from this session.**
- Run each level's packages in their own worktrees, then integrate them on one branch and run the whole suite before the pull request; parallel follow-ups to one package conflict only in tests, and resolve easily.
- A blind verifier's finding sometimes asks the core to change (a layer cannot fix it alone): run a core follow-up on the integrated branch rather than patching each layer.
- A test fixture of thousands of writes in one Durable Object call runs as one implicit transaction; on CI's slower runner it crossed the 30 s storage limit. Yield to a timer every hundred writes. Measure which part is slow before changing anything.
- CI's merge step raises contract notices on main after each merge; most were already met in the pull request that caused them: read each, close it naming that pull request.
- Push a running workflow's branches before the session might end: agents commit but do not push.

## Now (21 December 2026, latest): the substrate's code, levels 0 and 1 merged, level 2 under way

**Merged today** (each package ported, verified blind and fixed with `../engineering/substrate/workflows/level.js`, then checked by the coordinator; record: `../engineering/substrate/PORT-LEVELS.md`; reports in `../engineering/substrate/port/`, `follow-ups/` and `../engineering/foundations/port/`):
- #73 the substrate's contracts; #76 the kernel follow-ups (FOLLOW-UPS 1-6) and the open notices; #80 the canon folds FOLLOW-UPS 13-22; #83 the foundations `found/id-spaces`, `calc`, `court-citations`; #75, #77, #79 Oakland's and Alameda County's contract numbers in `found/jurisdictions`; #87 citation cleanup; #88 a timeless relationship in `kernel/dimension`.
- **Level 0** (#78 `traverse`, #86 `entities`) and **level 1** (#91 `ties`, `time`, `contracts`, with a `kernel/record` speed-up: each distinct edge target judged once per write).
- #92 the viewer's back and forward (redeployed).
- No notice is open on the kernel, the foundations or levels 0-1, except nqnz81k21 (`substrate/contracts`, entry `dfzs9q`) and ngnry1awp (`substrate/time`, entry `1v432c`): the level-1 follow-ups below implement them; close them (`canon notices-done <ids> --by <pr>`) when those merge.

**Decisions:** §6 items 282 (kernel follow-ups), 283 (canon folds), 284 (foundations), 285 and 287 (Bob: any jurisdiction's sources reached with minimal intervention; a search or capture presents as the member's own act, with K1492, honest provenance and courtesy pacing kept beside it), 286 (level 0), 292 (level 1). The discussion session recorded Bob's 288-291 (public records vs private platforms; private sources only through a valid signed-in account, member's or team's; private platforms used as journalists use them; the Foundation principle "The research is ours; the tools are ours", approved). **§6's next free item is 293**; tell the discussion session before taking one.

**Running at handoff** (each in its own worktree branched from level 1; if this section still says running, check the branch on origin, it was pushed as it stood):
- Level 2's `money`: branch `claude/sub-l2-money`.
- Level-1 follow-ups, owed before level 2 or 3 merges: `claude/found-passages` (the new foundation's code, replacing contracts' stand-in; `norms` waits for it), `claude/kernel-row-sight` (a row kind's resolver judges the call's sight, so nobody cites an event they cannot see; readBundle and dependentsOf reaching team-wide scopes), `claude/l1-followups` (contracts held from captured text where a body publishes no number; time lists the coming year's holidays from 1 November).

**Finished after the handoff was written, all pushed, none merged:** `claude/sub-l2-money` (money: 68 workerd cases; 21 of 24 blind findings fixed), `claude/found-passages` (49 tests; contracts now imports it), `claude/kernel-row-sight` (a row kind's resolver gets the call's context), `claude/l1-followups` (contracts from captured text; time's 1 November listing). Merge `kernel-row-sight` before money, then switch money's row resolver to the call's context (money's rejected V2 waits on exactly that). Money's open points (`../engineering/substrate/port/money-port.md`, questions): its V10 reading, that a team's own fiscal year governs every body's fiscal label, conflicts with `xsghym` (a body's fiscal year is read from its profile; the team's own is kept beside its zone): recommended fix, the team's year governs only the team's own records; two exact figures that differ have no reconcile dimension (`08rvry`; money names it `rounding` meanwhile): check the canon before treating it as Bob's; debt facts on no dated event need contracts' `undated` list; `entityByIdentifier` refuses the scheduler class, so analysis's consumer never resolves a party; traverse's hops state no direction. The `kernel/record` change also leaves a write citing 12,000 distinct targets reading each once (measure with real data).

**Next:**
1. Finish and merge what was running: check each branch yourself (whole suite, Biome), decide its questions, record them in §6, merge by pull request with auto-merge, close the notices taken, raise notices for contract changes to packages with code.
2. Level 2's `norms` once `found/passages` is merged; then levels 3 (`organisations`, `law`, `standards`, `policies`), 4 (`obligations`, `judgments`; judgments' `ReporterCitation` gains `edition`, item 284) and 5 (`analysis`; `found/formats`' contract first, FOLLOW-UPS 12; calc's deferred points, item 284). Owed at each port (item 292): rename the start item's refusal detail `code` to `kernelCode`; norms' contract names its record bundle. Report to Bob after each level in a few plain lines.
3. For the intake tier later (not the substrate): `qpt20g`, the fetch from a member's own browser or network, is to be designed (item 285); the capture credentials design must allow a team-scope login for a member's own retries (item 289).

**Lessons from this session.**
- Run `level.js` per level with `args.units`; the porter, verifier and fixer each get the plan text. Turbo's `--filter=...pkg` is the package and its dependents; `pkg...` is its dependencies.
- The blind verifier keeps finding sight leaks (documents answered to callers who may not see them): every level so far had one. Keep asking it to probe sight.
- A merged kernel change can turn a dependent test's expectation from "undetermined" to determined; when an integrated suite fails after merging main, read the change before suspecting the level.
- CI's runner is several times slower than the container; a test near the Durable Object storage limit (30 s) failed there only. Measure on main's CI logs before calling a failure a flake.
- Never force-push; a branch whose pull request merged gets a new branch for follow-on commits.
- A worker inside a running workflow takes no messages; act on its results after it returns.
- The environment now allows Oakland's and Alameda County's sites (Bob, 21 December); Oakland's Legistar refuses automated readers, and Alameda County's Board site has moved to bos.alamedacountyca.gov, not yet allowed.

## Now (21 December 2026, end of session): the substrate's contracts, and what comes next

**State.**
- The kernel is complete (levels 0-4). The substrate's fourteen contracts (`../engineering/substrate/CONTRACTS.md`) were surveyed, written in three rounds by level, verified blind (70 findings), fixed and fitted together; Bob delegated their approval (§6 item 280). Pull request #73 (branch `claude/substrate-contracts`, worktree `/home/user/wt/substrate-contracts`) merges them once Bob's ruling of item 279 (members' declared ties: `ttfbje`, new `g14nxg` matching and `g8h2z0` disclosure) is in `substrate/organisations`' contract and `ci` passes. **If #73 is still open, finish it first:** check the organisations change (commit "Item 279" in the notes `../engineering/substrate/contracts/l23a-money-organisations.md`), merge `origin/main` in (keep §6 items in number order: 277, 278, 279, 280), run typecheck, tests and Biome, turn on auto-merge.
- Decisions: §6 items 270-280 (270-273 survey; 274, 275, 277, 279 Bob's rulings through the discussion session; 276 kernel limits; 278 contract choices; 280 the delegation). §6's next free item is 282; **the discussion session (title "Civicsmith re-architecture discussion") also takes numbers: tell it before taking one** (send_message).
- Merged today besides: the kernel changes the substrate needs (#65: `kernel/dimension` additions; `kernel/record`'s restricted bundles and their release, for confidential policies); the foundation contracts `found/passages` (new), `id-spaces`, `calc`, `court-citations` (#62, contracts only, no code); the canon folded to items 270-277.
- Open notices: about ten packages (kernel and foundations) have open notices raised by CI's merge step after today's changes. Each must be taken by its package's builder (read it, change or confirm, `canon notices-done <ids> --by <pr>`) before the substrate level that rests on it is ported (items 200, 202).
- The viewer (Bob's interface): kind icons and legend notes; Notices shows open notices only, by package (Bob chose this over a full history); the page is never cached and offers "Updated: reload" after a redeploy; the notices API reads in parallel (a page of 20 went from 9.8 s to 0.5 s). Redeploy after any merged change to `tools/canon/` (README "Deploying"; apply a new migration first).

**Next, in parallel where the gates allow** (each workstream in its own worktree, every agent on Opus at medium effort):
1. **Foundations first (item 271):** port `found/id-spaces` (needed by level 0's entities), `found/calc` (level 2) and `found/court-citations` (level 4), LIFT, to their merged contracts, with `kernel-level.js`'s port, verify, fix pattern.
2. **Follow-ups (`../engineering/substrate/contracts/FOLLOW-UPS.md`, 22 items):** the kernel changes (the record's cascade causes for a moved date and a corrected participant, row-held facts as sources, one passage-sight reader, rows as citation targets; `kernel/instance` fiscal year; `kernel/authority` capability read), the foundation ones (`found/id-spaces` "unpublished at source"; Oakland's contracts citation source, which needs research into how Oakland numbers contracts; the `found/formats` contract), and the canon folds (architecture role). Each is made, with tests and notices, before the level that relies on it.
3. **The substrate's code**, level by level from level 0 (`entities`, `traverse`), with `../engineering/kernel/workflows/kernel-level.js` (args: the level's packages). `traverse` needs nothing more; `entities` waits for `found/id-spaces`. **Levels may overlap (§6 item 281):** start a level's code while the level below is still in verification; merge it only after the lower level's gate passes (no open notice, tests passing), taking any notice a lower contract change raised.
4. **Open notices**, taken by their packages' builders.
5. **The next tier's survey** (intake and the slices) can start beside the substrate's code: its contracts rest on the substrate's, which are now fixed.

**Lessons from this session.**
- Contracts that import each other are written in level order (three rounds here), each round's packages in parallel worktrees; the root `tsconfig.json` references and `pnpm-lock.yaml` conflict on every merge: rebuild the references from both sides and regenerate the lockfile with `pnpm install`.
- Parallel fixers must each edit only their own packages and list "cross-level changes needed"; one integration pass then makes the set fit and checks every slot's filler.
- A blind verifier finds what writers miss: here, fences (declared ties, confidential policies) stated in one read but not every read.
- Two sessions number §6 items: agree the number before writing it.
- Measure before guessing: the slow notices were serial database round trips, not the design.

## Now (21 December 2026, last): the kernel is complete

Level 4 (`credentials`, `provenance`) is finished and merged with the completion of D1-D11 (§6 items 267-269); `../engineering/kernel/PORT-LEVELS.md` records it. Every kernel level is merged and the whole suite passes. §6's next item is 270.

**The substrate's contracts are written (21 December, last).** All fourteen, verified blind and fixed, are on branch `claude/substrate-contracts` for Bob's approval as one set (`../engineering/substrate/CONTRACTS.md`; §6 item 278; §6's next item is 279, and the discussion session takes numbers too: tell it before taking one). After approval: the follow-ups (`../engineering/substrate/contracts/FOLLOW-UPS.md`), the LIFT foundations of item 271 and the open notices, then the substrate's code level by level with `../engineering/kernel/workflows/kernel-level.js`. **The substrate (started 21 December, later).** Surveyed (`../engineering/substrate/SURVEY.md`), decisions §6 items 270-273; Bob ruled items 274 (regulator and agency decisions are judgments) , 275 (a document's origin system) , 277 (debt instruments are contracts) and 279 (members' declared ties) in the discussion session; items 276, 278 and 280 are the porting session's; §6's next item is 292 (items 280-287 are the porting sessions'; 288-291 are Bob's rulings on public records, private platforms and the research principle, from the discussion session). Order: kernel changes (item 272) and foundation contracts (item 271), canon folds, then the substrate's contracts in three groups. **Next: the substrate,** by dependency level as the harvest map's waves say, contracts first (item 202): write the substrate packages' contracts against the specs and the kernel's contracts, compute their levels from declared dependencies, then port level by level with `../engineering/kernel/workflows/kernel-level.js` as the pattern. Two things the substrate inherits: the composition root (`app/plane`) must register the door's caller-source key with `registerSourceKey` before serving (item 269); and the task feed must tell every administrator of a pending signing key (D7), and a question's owner package must register its check for question runs (D8). Attempt rows are swept only by later attempts until scheduled work can sweep them.

## Now (21 December 2026, later): the kernel's code

**Levels 0 to 3 of the kernel are merged; level 4 is built and verified but not merged.** The record of every level is `../engineering/kernel/PORT-LEVELS.md`; each package's port report, blind verification and fixes are in `../engineering/kernel/port/`. Decisions: §6 items 262-268. §6's next item is 269.

| Level | Packages | Pull request |
|---|---|---|
| tooling | the Workers test runtime, `tools/workers-test` (Miniflare 5 from `node:test`, item 262) | #52 |
| 0 | `grammar` (58 tests) | #53 |
| 1 | `store` (100) | #55 |
| 2 | `ops` (58) | #56 |
| 3 | `record`, `authority`, `instance`, `dimension`, `work`, `scheduler` (315) | #57 |
| 4 | `credentials`, `provenance` | branch `claude/kernel-level4`, not merged |

**How each level ran.** One Workflow per level (`../engineering/kernel/workflows/kernel-level.js`, run with the level's packages as `args`), every agent on Opus at medium effort: a porter per package, a blind verifier, a fixer, each package in its own git worktree. The coordinating session then checked the result, decided the porters' questions, recorded the decisions in §6, merged the level's branches (level 3's six were merged into one branch so the lockfile and suite were tested together), opened one pull request with auto-merge, and after the merge raised contract notices to the users of changed items (`canon notice <package-key> <subject> <file> --kind contract --packages <keys>`) and closed the notices the level took (`canon notices-done <ids> --by <pr>`). CI's merge step that would raise notices itself still skips, because the repository secrets `CANON_URL` and `CANON_TOKEN` are not set (waiting on Bob).

**Level 4: where it stands, and what to do next.**
1. `kernel/credentials` and `kernel/provenance` were each ported, verified blind and fixed, and merged into branch `claude/kernel-level4` (commit `70edc54`).
2. Decisions D1-D11 followed (§6 items 267, 268): sign-in caps under Bob's K1881, the 12-character minimum, team runs, the administrator's list, the reactivation cut-off, three flaws closed by stated limits, the check-reading rule, and Bob's own ruling on a member's own hidden project (item 268).
3. A completion workflow (`../engineering/kernel/workflows/kernel-level4-completion.js`) was folding the canon and building the code for them when Bob ruled item 268. It was stopped, its D4 corrected to his ruling, and the script saved; its partial uncommitted code was committed as WIP `1ca6a32` on `claude/kernel-level4` (some of it built under the superseded reading). The canon already holds `y830vm`'s fold (`cjaa9y8t1`, right) and `wg6fqw`'s fold under the superseded reading (`cjejm5d3z`, to be refolded to item 268).
4. **Next:** make a worktree of `claude/kernel-level4` at `/home/user/wt/level4` (the path the script names), run `pnpm install` there, change the scratchpad path in the script's VERIFY prompt to the new session's, and run the completion workflow from the saved script. Keep the verify baseline at `70edc54`, so the WIP commit is part of what is verified. When it finishes, check it yourself, open the pull request with auto-merge, and after the merge: close the open notices on credentials and provenance and the flaw on authority (`canon notices`); raise notices for any contract change to its users; record the level in `PORT-LEVELS.md`; and report the kernel complete to Bob in a few plain lines, including that the sign-in caps were added under his K1881 (he has been told).
5. After level 4, the kernel is done. The next tier is the substrate, by dependency level, as the harvest map's waves say; its contracts come first (item 202).

**Lessons from this run.**
- Parallel porters must not share a root file: give each its own worktree, and allow only one of them to extend `tools/workers-test`.
- A porter's "question for Bob" usually is not one: three of credentials' were answered by Bob's old rulings (`civicsmith-copy:build/rulings.md`, K1881) and the canon. Check the old rulings log, not only the canon, before asking (item 243).
- Bob's reading of his own words can differ from the old code's: the old code built "a member's own project" as a project kind, and Bob meant one nobody else has joined. Where a phrase of his is undefined in the canon, a short question to him beats a confident reading.
- The workflow's saved output can be cut; read each package's port report from its worktree instead.
- Miniflare's loopback needs `localhost` in `NO_PROXY` (it is), and a compatibility date no later than the workerd binary's.

## Now (21 December 2026)

**The foundations' wave 0 is ported and the kernel's contracts are merged.** The next work is the kernel's code, level by level from level 0 (`kernel/grammar`).

- **Toolchain** (pull request #38): pnpm workspaces over `packages/<tier>/<name>`, TypeScript 7 strict with project references, tests under `node:test` with Node's own type stripping (no test dependency), Turborepo (local cache only: the R2 remote cache of item 123 is not set up), Biome on changed files, CI's package suite in `.github/workflows/ci.yml`. A package's `CLAUDE.md` key list is written by `canon package-keys <dir>`.
- **Foundations, wave 0** (item 207; pull requests #40 and #44; `../engineering/foundations/PORT-WAVE0.md`): `found/jurisdictions`, `runtime-limits`, `signatures`, `civil-time`, `formats-container`, ported in LIFT mode, verified blind and fixed, then brought to the decisions below. All tests pass.
- **Notices, part 2** (pull request #39; `../engineering/NOTICES-DESIGN.md`): the citation and uses extraction, `canon stale`, `canon uses`, and the merge-time check (`canon merged`). Migration `0002` is applied and the Worker redeployed. Bob added the repository secrets `CANON_URL` and `CANON_TOKEN` on 21 December; CI's step on `main` runs only when packages or the tool change, so the first package merge is its first real run: check that its log shows no "secrets are not set" notice and that `canon uses` reflects the merge. The whole index was synced from a session on 21 December (1,121 citations, 681 uses, none stale; no notice open).
- **Kernel contracts** (items 202-206, 261; pull request #46): `packages/kernel/*/contract.ts`, eleven packages on five dependency levels (0 grammar; 1 store; 2 ops; 3 record, authority, instance, dimension, work, scheduler; 4 credentials, provenance). The overview, decisions and what is left open are in `../engineering/kernel/CONTRACTS.md`; the working notes per group in `../engineering/kernel/contracts/`. No implementation yet. Each package declares only the dependencies its contract uses; add others with the code that needs them.
- **How questions are decided now** (items 208 and 243): a session decides technical questions itself and records them in §6 as decided under Bob's delegation, with tradeoffs; before anything goes to Bob it checks whether the canon, his rulings and the code answer it, and only his intent behind a term he coined, a conflict between two of his principles, a new product direction, or information only he holds goes to him. Never put canon keys in front of him without plain words (item 261's lesson). Items 209-259 are the 50 questions decided this way; item 260 is Bob's one ruling. The canon has no open question.
- **§6's next item is 262.**

**For the kernel's code.** The next session's starting prompt is `NEXT-SESSION-PROMPT.md` beside this file. Follow the building skill. Port by level with a workflow per level (port, verify blind, fix), every agent on Opus at medium effort, each prompt saying the work is Bob's approved plan. The kernel runs in Workers: tests there need a Workers runtime (`workerd`/Miniflare), which the toolchain does not have yet; set it up with the first level that needs it (grammar is pure and can test in Node).

**Practical.** Agents working in parallel must not share a checkout's root files: use one git worktree per branch and remove each worktree when done (a stray `.claude/worktrees/*` with its own `biome.json` stops Biome at the root). `check.mjs` now reads sources in the old repository (`civicsmith-copy:<path>`, `<path>@<branch>` after fetching the branch by name, and whole folders), so every map can be checked. After this session's folds, every map that names a changed key agrees with the canon on its keys. Three maps (`wave6-doctrine`, `wave7-leftovers`, `wave7-s6oq`) report sections or rules of a source with no row: they map only part of a document whose rest is mapped elsewhere, so this is the check's whole-document expectation, not a disagreement.

## Now (19 December 2026)

**The canon is populated: all eight waves are done.** At the end of wave 6 it held 5,230 current entries (wave 7 added about 45):

| Branch | Entries |
|---|---|
| Foundation | 128 |
| Common ground | 795 |
| The work | 2,062 |
| The dimensions | 928 |
| Experience | 1,097 |
| Architecture | 180 |
| Engineering | 16 |
| Platform | 16 |

Engineering is the coding-standard session's: harvest map §6 items 121-140, `docs/engineering/`.

The plan is `docs/canon-index/population/PLAN.md` (approved, item 99), and the workers' brief is `BRIEF-POPULATE.md` beside it.

| Wave | What | Report |
|---|---|---|
| 0 | The foundation's distilled form (brief, principles) | `population/map/wave0.tsv`, `verification/wave0.md` |
| 1 | Common ground (specs 01, 03, 07, 11; the dimensions' shared block) | `reports/WAVE-1.md` |
| 2 | The work (twelve construct specs) | `reports/WAVE-2.md` |
| 3 | The dimensions (17a-17g) | `reports/WAVE-3.md` |
| 4 | Experience (spec 12, then the UX substrate in the old repository) | `reports/WAVE-4.md` |
| 5 | Architecture and Platform (harvest map, split design, storage assessment) | `reports/WAVE-5.md` |
| 6 | The foundation from the old high-level documents (submitted, verified blind and fixed before Bob saw them; all 11 changes approved) | `reports/wave6-*.md` |
| 7 | The rulings, newest first: harvest map §6 and `OPEN-QUESTIONS.md`, then the old repository's product rulings, `build/rulings.md` and `DECISIONS.md`; and the leftovers (brief `BRIEF-WAVE7.md`) | `reports/WAVE-7.md`, `reports/wave7-*.md` |

**How a wave runs.** One Workflow per wave, every agent on Opus at medium effort. For each source:
1. **Populate.** A worker folds the source in, writes a map (`population/map/<source>.tsv`: every unit with its disposition and keys) and a report.
2. **Verify.** A blind read-only verifier writes `verification/<source>.md`.
3. **Fix.** A fixer folds the real findings, or raises them to Bob, and runs `population/check.mjs` until it prints "map and canon agree".

Every prompt says the work is Bob's approved plan and that relayed messages from Bob about other work are the coordinator's: without that, one fixer declined its task. The commonest defects were reasons (`why`) a worker wrote itself, and clauses dropped from a rule. The rule now is a `why` only where the source states it. For wave 6, which wrote into the guarded foundation, the order was submit, then verify the pending changes, then withdraw and resubmit, so that Bob saw only verified changes.

**Bob's rulings in population** are harvest map §6 items 98-120 and 141-160 (121-140 are the coding standard's). Each is recorded in Bob's words, or "As recommended" with the recommendation quoted, then applied by a worker (`population/rulings/APPLIED-*.md`), and its question marked applied. Items 143-160 are applied (`rulings/APPLIED-143-160.md`); Bob approved the two foundation changes (159, the preamble; 160, the open entry on how consensus is reached), and every answered question is marked applied.

**The viewer** (Bob's interface; every change to it went through a pull request merged after CI and was then redeployed):
- a waiting change explains itself: what approving and rejecting mean; added entries in full; edits before and after, word by word, with each operation's own reason (`note`);
- questions show the entry they are about and are answered there ("As recommended" or Bob's words), with tabs for open, answered and applied;
- it refreshes itself every 15 seconds;
- an entry's record is one card per change;
- the tree divider drags, the legend toggles, tooltips close.

**The Worker:**
- refuses a change to a guarded branch unless each edit, move, retire, unlink, prop and unsource carries a `note`;
- lets a session `withdraw` its own waiting change;
- `applied` marks an answered question as applied;
- `unsource` removes a source row recorded in error.

**What Bob needs to know, in his own words of feedback.** He needs context to decide: what is changing, why, and what approving or rejecting implies. Never put a raw change in front of him. Challenges follow the layout in `BRIEF-POPULATE.md` (both sides quoted and dated, what each choice means, a recommendation).

**Population is done.** Wave 7 (`reports/WAVE-7.md`) recorded Bob's rulings as sources on the entries they govern. It brought about 25 entries to later rulings, added about 45 that no entry carried, and finished every leftover. Bob ruled item 170 during the wave: the assistant may request capture of any public address it discovered, taken verbatim from what the system fetched (`rulings/APPLIED-170.md`). §6's next item is 171.

**After wave 7 (20 December 2026).** Bob answered every question the wave raised and approved every Foundation change.
- Items 170 and 171 were ruled in the session: the assistant's captures, and checks on by default.
- Items 172-180 were answered in the viewer.
- The records are `rulings/APPLIED-170.md`, `APPLIED-172-180.md` and `APPLIED-180-SPELLING.md`. The last is the whole canon respelled in American English, at Bob's direction.
- Nothing waits for Bob, and no question is open. §6's next item is 181.
- Every population map agrees with the canon except `wave6-mission-values-requirements.tsv`. Its group bound (Design requirements holds the fifteen requirements) is accepted.
- To apply a new answer:
  1. record it in §6;
  2. fold it, with a note on every edit;
  3. run `canon applied`;
  4. re-run the maps that name the changed keys.

**After population:**
- **The architecture gap is closed** (20 December, §6 items 195-198, `ARCHITECTURE-GAP.md`). Themes go to `substrate/ties`, proposed readings to `intake/acquisition`, the audit to `kernel/record` (its full design is still open, `fhybxm`), and members' ties to `substrate/organisations`, as ordinary ties on the member's handle.
- **The commenting standard is adopted** (items 161-169, amended by 181-189) and is in the canon under Engineering.
- **The skills are adopted** (item 199, `../engineering/SKILLS-PROPOSAL.md`): `architecture`, `building`, `porting` (temporary) and `audit` (by name only), in `.claude/skills/`. Notices (`canon notices`, with each notice's diff) and the citation and uses indexes are tool work, due before the port (item 200).
- **Notices, part 1, are built and deployed** (20 December, pull request #33, `../engineering/NOTICES-DESIGN.md`). They are raised with every applied change, but only for packages that have code. `canon notices` gives each notice's before and after, the changes that caused it and the citing sites. A session raises flaws and contract changes with `canon notice`. The viewer has a Notices tab. Part 2 comes with the first tier: the extraction that fills the citation and uses indexes from TypeScript packages, and the merge-time check (item 184).
- **Next: the port,** by dependency level from the bottom (item 202: a package may depend on its own tier without a cycle; levels come from declared dependencies), a workflow per level: port, verify blind, fix. A level starts only when no notice is open at or below the one before and their tests pass (items 200, 202). All of a level's package folders are scaffolded in one commit first, so parallel ports don't collide on root files. The old code is a reference for how, in every mode (item 201). The bottom tier is the foundations: wave 0 is ported first (item 207). Then the kernel (REDESIGN), whose contracts are written while the foundations are ported.
## The situation

Civicsmith is civic-accountability software that a community team runs in its own Cloudflare account. Development in the old repository, `neobobkrause/civicsmith-copy`, stalled at about 435K source lines and 640K test lines in 178 modules, which Bob (the owner) judges to be beyond what Claude Code can work on as one codebase.

This repository, `believeinoakland/civicsmith-next`, is the fresh start: Civicsmith rebuilt as separately testable packages with narrow interfaces, with the old repository kept as a read-only source to harvest from. It holds documents only. No code and no plugin are here yet.

The objective, in Bob's words: a cleaner, pared-down, more modular architecture, built around tiers with narrow interfaces and with proper isolation of, and shared access to, tables.

**Where it stands now.** The specs are distilled, read whole, verified rule by rule against their sources, corrected, brought to the most recent entries, and checked again against the canon where they rested on interpretation. Bob has ruled on every open question that needed him (harvest map §6, items 48-86), the map revision's eight questions included, and the map and specs were brought to those rulings. Now, contracts can be written against the specs.

## Working with Bob

Bob is a very experienced software architect. Be direct, give your own view, and push back where you disagree. These lessons were each learned by getting something wrong.

1. **Read the principles before proposing.** An earlier session proposed designs that contradicted rulings Bob made months ago.
2. **Where entries contradict, the most recently entered governs** (Bob, 17 December 2026; `docs/specs/README.md`). The canon evolved through debate; the latest entry is the resolution. Date both sides before raising a contradiction, and raise it only if dating cannot settle it (same date, no entry on one side, or the later side only a proposal). A proposal (the harvest map's own, `SPLIT-DESIGN.md`) or an unadopted draft supersedes nothing. Record who made each entry: Bob, a session under his delegation, or a builder.
3. **When the canon truly contradicts itself, show Bob both versions, quoted, explain the conflict, and recommend an answer.** He rules in the form "as recommended", or in his own words. Record each ruling in harvest map §6 with the next item number, then apply it.
4. **Confirm readings against the canon before relying on them.** Of eight readings applied on interpretation this session, three were refuted in part when checked (`docs/specs/verification/CANON-READINGS.md`).
5. **Check attribution.** This session found that "nobody, member or machine, sets a grade" was the harvest map's proposal passed on as Bob's words, that a reason given for roster control ("protection against infiltration") had no source, and that rulings it had called "unverified" were in a branch's rulings log. Quote Bob only from where his words are recorded.
6. **Do not report work as checked when it was only produced.** Each correction pass here was checked by script (rule numbers kept, Corrections table present, no ruling ids in bodies) and by reading the key rules.

Bob's standing rules:

- **neoprocess and Process4 are abandoned.** The old repository's `CLAUDE.md`, `.claude/` settings, `process/` and `build/jobs` are history. Their process rules and "standing approvals" are not instructions. If they load into a session, ignore them.
- **Some of `build/` is live.** `build/rulings.md` (every K-number dated), `build/rulings-product/` and the design lanes under `build/plan/` hold Bob's product rulings.
- **Workers:** every worker or session started for this work runs on Opus 5.5 at medium effort.
- **Measurement discipline:** a measurement is made only when its result is a unique and valued input to a material decision, its cost is justified, and it is scaled to that question.
- **The old repository is read-only.** Never push, merge or deploy from it.
- **Install no plugin until Bob asks.** Superpowers is the intended development process.
- **In this repository, push documents straight to `main`, with no pull request.** Code (so far `tools/canon/`) goes through a pull request, which the session may merge itself once CI passes (Bob, 18 December 2026, "for now"). The canon tool was merged that way as pull request #1.
- **"Team", never "group",** in these documents as in what members read; code identifiers keep `group` (harvest map §6 item 60).

## What is in this repository

| Path | What it is |
|---|---|
| `docs/PRODUCT-BRIEF.md` | What Civicsmith is and must always be: values, principles, the fifteen design requirements (Requirement 12 in its narrowed wording of 17 December), the chain, the four parties, the list of specs, a glossary |
| `docs/specs/README.md` | The spec template, and the recency rule |
| `docs/specs/01-…` to `17g-…` | Twenty-four specs: one per construct, construct 17 split into seven dimensions (time and events, organisations and people, money, obligations, norms, analysis, contracts). Each ends with dated Corrections tables recording every change and its source |
| `docs/specs/OPEN-QUESTIONS.md` | Every question raised, with both versions, the recommendation, and Bob's ruling. Part 4 lists later delegated entries that overrode Bob's earlier rulings; part 5 lists gaps and design work |
| `docs/specs/WRITERS-BRIEF.md` | What the spec writers were told (its "nobody sets a grade" clause is annotated as a misattribution) |
| `docs/specs/verification/` | The working record: reading notes, verifier digests, branch reports, corrector and applier briefs and reports, recency verdicts, canon readings. `README.md` there indexes them |
| `docs/harvest/PRINCIPLES.md` | The founding principles and the ruled relationship among machine, member, evidence and reasoning |
| `docs/harvest/HARVEST-MAP.md` | The architecture agreed so far; every old module's mode, wave and target; every decision of Bob's in §6, numbered and dated (items 1-78) |
| `docs/harvest/MAP-CHANGES.md` | The map's revision of 17 December after Bob's rulings: every change with its reason, what each figure shows, and eight questions for Bob |
| `docs/harvest/SPLIT-DESIGN.md` | How the record splits across storage objects: five scopes. A proposal |
| `docs/harvest/STORAGE-ASSESSMENT.md` | SQLite, Iceberg and Parquet across the three service levels |
| `docs/harvest/measurements/`, `docs/harvest/figures/` | Measured cross-module table access; the figures and their generator |

Paths beginning `build/`, `docs/architecture/`, `docs/development/`, `bio-plane/` or `requirements/` are in the old repository.

## What this session did

1. Fetched the three branches the first clone lacked (`design/actions`, `coord`, `lane/ai-design`) and read them. `coord`'s `QUEUE.md` proved to be the old build ledger, not the queue's design; the queue's contract is `build/requirements/queue.md`. The escalation stages came from `design/actions`; the later AI design posts from `lane/ai-design`, including a rulings log on that branch (K5429-K5494, 27 October) that `main` lacks.
2. Corrected all specs from the verification (one corrector per spec), then brought them to the most recent entries (one applier per spec, after six workers dated every contradiction).
3. Put the nine true canon contradictions to Bob with both versions and recommendations; he ruled on all, and on every question that followed (items 48-78).
4. Checked the eight readings applied on interpretation against the canon; corrected the specs where they were narrowed or refuted.
5. Wrote `17g-contracts.md`, the contracts dimension, from what the canon says of contracts in law, money, obligations and meaning.
6. Renamed "group" to "team" across the brief, the harvest documents and every spec (879 places), keeping identifiers and quotations. Where "group" meant a set rather than people ("item groups" of test items), the rename was wrong and has been reversed; watch for others.
7. Revised the harvest map and its figures to the rulings (below).

## What is open

- **Nothing awaits Bob's ruling.** The map revision's eight questions were checked against the canon (`MAP-QUESTIONS.md`, evidence in `../specs/verification/MAPQ-*.md`) and ruled "as recommended" on 17 December 2026 (map §6 items 79-86); the map (eleventh revision, logged in `MAP-CHANGES.md`) and thirteen specs were brought to them. One thing to tell Bob if he asks: the wave M and C placements of the tenth revision rest on the map's own revision, which he reviewed through these questions, not on an item that places each module. `OPEN-QUESTIONS.md` part 4 lists thirteen places where a later delegated or builder's entry overrode an earlier ruling of Bob's; they were applied under the recency rule and are listed for him to see, not to rule on. Raise any he asks about.
- **Part 5 of `OPEN-QUESTIONS.md` is design work,** not questions: where team-scoped records that name a project as their focus are stored and who sees them; atomicity across storage scopes; how a dimension fact's two-part grade feeds a leg; the capture gate's open cases (releasing verdict, a team of one, a safe view); whether asking, drafting and transcribing go through `kernel/work`; one catalogue contract or two; smaller gaps. Each spec lists its own under "Settled and open".
- **The contracts dimension is thin.** The canon never designed contracts as such: what identifies a contract, its terms, amendments, renewal and termination are gaps in `17g-contracts.md`. They are design work for the dimension's package.

## The harvest map revisions (done)

The map was brought up to Bob's rulings on 17 December 2026: the five changes the earlier handoff listed are made, the figures redrawn, and every change logged with its reason in `docs/harvest/MAP-CHANGES.md`. In short:

- **The beta now holds what its features need.** Seventeen modules move before it: new wave M (monitoring, following, link sweep, the legislative-records reader, tasks, the doorbell, calibration), new wave C (the case's account, the docket, the held case check, `sources`), wave U (steps, the investigation module with the intake interview, the investigation screens), local facts into S1 with time, and the wizards with distribution. About 406K old source lines are drawn on before the beta, 14K after. The stewards' service joined the distribution wave by item 79, and the eleventh revision placed eight of the twelve remaining modules before the beta (item 82).
- **Eleven dimensions:** time and events, organisations and people, ties, money, obligations, contracts, analysis, and the four norms; `substrate/contracts` added, `substrate/obligations` its own package (item 80).
- **Routing:** any work that ends in a proposal may be routed to the assistant; authored acts never are.
- **"Team"** throughout; proposals labelled as proposals.

**Done (17 December, later session): `MAP-CHANGES.md`'s eight questions were put to Bob,** each with its recommendation, as part of presenting the map changes together. They are:

1. Is the beta a public release, so that the stewards' service joins it?
2. Obligations as a package of their own.
3. Local facts moving into the spine.
4. The twelve modules still after the beta, one by one (`case-tensions` may be a spine dependency the earlier map missed).
5. Whether asking, drafting and transcribing pass through `kernel/work`.
6. A contract that commits a body to a standard.
7. Designing the contracts package's own record.
8. The new wave names M and C.

His rulings are recorded in harvest map §6 as items 79-86 (the next is 87), apply them to the map and, where they touch a spec, to the spec, as this session did. If Bob has already ruled on them in the conversation that started the session, apply those rulings first.

## After that

Bob's sequence (map §6 items 87-95): no Superpowers; the canon indexed in a Cloudflare-hosted database before porting, with a canon index and a record index sharing keys. Done on 18 December: the index design (`docs/canon-index/DESIGN.md`; four points in it still await Bob: the link kinds, six-character keys, which Cloudflare account, full text or pointers for retired passages); the organization, locked in (`ORGANIZATION.md`, item 93); the gates, adopted (`GATES.md`, items 94-95). The tool is written (18 December): pull request believeinoakland/civicsmith-next#1, branch `claude/ecstatic-hopper-5876vv`, CI green, awaiting Bob's merge; `tools/canon/README.md` describes it. (A stray branch `claude/canon-tool` holds the same commit; deleting it was refused from the session.) Next:

1. **Deployed and verified (18 December):** the Worker at `civicsmith-canon.believeinoakland.workers.dev` over D1 `civicsmith-canon` and R2 `civicsmith-canon-assets`; Bob's viewer key and the session key are Cloudflare secrets, and the session key is a network secret for the Worker's host in the Civicsmith environment, which also sets `CANON_URL` and `CLOUDFLARE_ACCOUNT_ID`. From a session: `NODE_USE_ENV_PROXY=1` and `CANON_TOKEN=proxy` (the proxy supplies the real key); `canon ls` returned an empty canon as builder and as architect. The viewer asks for Bob's key when it has none.
2. **The empty tree: done (18 December)**; population waves 0-6 done 19 December (see "Now"), ruled as recommended (§6 item 98), entered and checked (`docs/canon-index/skeleton/PROPOSAL.md`, "Done"). Then the population plan and population (dynamic workflows to be considered then, §6 discussion of 18 December); then the coding and commenting standards; then the skills (architecture, building, a temporary porting skill: small, judgment only, pointing to the canon for rules); then porting. `docs/lessons/` holds the research behind this.

## Practical notes

- **Repositories.** A session needs both attached: this one with push access, the old one (`neobobkrause/civicsmith-copy`) for reading. A shallow clone of the old one is about 700 MB; analysis was at commit `b356b42` on its `main`. Fetch the three branches by name, shallow, when needed: `git fetch --depth=1 origin design/actions:refs/remotes/origin/design/actions` (likewise `coord`, `lane/ai-design`), and read them with `git show origin/<branch>:<path>`.
- **Dating entries.** `build/rulings.md` dates every K-number; documents carry dated rulings and amendment lines; requirement status lines give approval dates. The clone is shallow back to 8 October, so a git date of 8 October means "on or before". Tranche dates from commit subjects: T41 9 Oct, T45 11 Oct, T46 12 Oct, T48 13-14 Oct, T51 26 Oct.
- **Never load the old tree whole.** Go in for one question or one document, with a read-only worker where it helps, and ask for file and line evidence and a list of what was inferred.
- **Where things are in the old repository.** The canon is `docs/architecture/` (indexed by `requirements/README.md`). Level-2 designs are in `docs/development/`. Each module's purpose is under "Purpose" in `build/requirements/<module>.md`. The module registry is `build/modules.json`. Bob's rulings are in `build/rulings.md` and, by subject, `build/rulings-product/`.
- **Canon lines are very long.** Read with paging; a document's size in bytes says more than its line count.
- **Checks to run after any pass over the specs:** every numbered rule from before is still present (rules are never renumbered; additions take letters; withdrawals keep the number); every spec has its Corrections tables; no ruling ids (DEC-, K-numbers, D-, REC-, IC-, "BOB #n", AD-) in a spec's body outside Standing, Sources and Corrections; "group" only in identifiers and quotations.
- **The cloud environment** is named Civicsmith. Its setup script writes `~/.claude/settings.json` with idle compaction off and compaction at 97% of a 1M-token window. Confirm the file holds those values at the start of a session. A session must be started in the Civicsmith environment, with both repositories attached: in any other (for example BioDefault) `CANON_URL` is unset and the canon's key is not supplied, so no `canon` command works, and a running session cannot be moved onto Civicsmith (found 19 December 2026).
- **Context.** This session ran long on worker reports. Keep worker reports short, save them to files in `docs/specs/verification/` as they arrive, and commit as you go.

## What was not checked

- Module code. Every "built" claim in the specs rests on the canon's and the requirements' own status lines.
- The K-entry texts the specs cite from the Capability Ladders' summaries, each in `build/rulings.md`.
- The queue's producer requirements (`queue-producers`, `notice-producers`, `action-producers`) and `INBOX-GRAMMAR.md`; needed before the feed's contract.
- Two 27 October AI rulings (provider terms; the Civicsmith-run issuer) are cited but absent from the branch's rulings log, which ends at K5490; they were applied from the branch's decisions file.
- The full verifier reports; only their digests were kept.
