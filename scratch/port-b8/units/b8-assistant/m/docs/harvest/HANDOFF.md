# Civicsmith re-architecture: handoff

As of 27 December 2026, 10:20 UTC, by Port #27 (`session_018Bhced4gYCXcEAFj7r1ePD`, depth 21). At half its context it starts Port #28 (depth 22) itself, in a new container, and finishes what it runs beside it. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

**Newer than this page, and governing over it,** is `scratch/p27/runs/todo-p27.md` on the branch `claude/p27-scratch`, saved every 20 minutes. Its hours are UTC; its first ones, from 07:29 to 07:44, ran up to 8 minutes ahead.

**Bob may start the next session elsewhere: everything it needs is on GitHub.** Every branch named here is there. A head given here is the one of 10:15 UTC: read it again with `git ls-remote origin 'refs/heads/claude/*'`, and what merged since on `main`. A path under `/home/user` or `/tmp` in the notes is of a container you can't see. When all work is to stop, the coordinating session hears it from Arch.

## Where the work stands

**On `main` since Port #26's page,** of the rebuild: 1028 (1a, item [1020](rulings/1020.md)), 1046 (1b, [1025](rulings/1025.md)), 1048 (4a, [1031](rulings/1031.md)), 1049 (6b-1, [1028](rulings/1028.md)), 1051 (7c, [1029](rulings/1029.md)), 1047 (9a, [1024](rulings/1024.md), with [`action-answers.md`](../engineering/slices/contracts/action-answers.md)), and, not numbered yet, 1052 (4b), 1056 (3b-2, the first of two) and 1064 (6a, with [`case-held-answers.md`](../engineering/slices/contracts/case-held-answers.md)). Of Port B: the two cuts, 1030 ([1016](rulings/1016.md)) and 1032 ([1019](rulings/1019.md)); 1042, each thing worked out once in a call ([1026](rulings/1026.md)); 1029, 1031, 1038, 1045, 1050, 1062.

**Not on `main`:** the rest of the rebuild by which the evidence decides whether a rule was broken (item [995](rulings/995.md)), which goes first; then counsel-packets, plans, plan-replies, the assistant, its panel in `ui/ai`, `ui/action`, `ui/matter`, all written before the rebuild (of `ui/matter` one part of four). `ui/wizards` and the installer aren't begun.

**Whose a branch is.** Port #27 still runs workers on `claude/br-3b` (1060), `claude/br-7a0`, `claude/br-3b2-b` and `claude/br-7a1a` (1065). Each is Port #28's only once the list says `HANDED OVER` or `MERGED` for it. **At once Port #28's:** unit 3c, and the contract of unit 10 on paper; then the rest of the table as what it waits for lands. No other reading waits: Port #27 sees to what its branches still need read.

## The order of work

A technical order, which the dependencies force; what is built when is Bob's to say, and what merges first is Arch's.

**The load.** Bob, 26 December 2026: "We'd decided that you were going to run as many jobs as you have cores." The container has four: keep four running, of which at most two run suites; `pnpm-limit-p24.sh` sees to it. Look at the machine in a step before each start.

**They merge in this order:** 1065, 1060; beside them 7a-0 and the second of 3b-2. Then 3b-3, and what waits for it.

### First: the evidence decides whether a rule was broken

The design is [`civicsmith-states-breach.md`](../engineering/slices/port/owed/civicsmith-states-breach.md). Each group has its paper in `docs/engineering/slices/contracts/`, with its units, their files and what waits for what:

- [`determinations-answers.md`](../engineering/slices/contracts/determinations-answers.md), for 3b, in its section 8: on `main`, newer with 1060. Its rows on 6, 7, 8 and 9 are overtaken by the papers below.
- [`case-form-answers.md`](../engineering/slices/contracts/case-form-answers.md), for 4: on `main`, newer with 1060.
- [`case-held-answers.md`](../engineering/slices/contracts/case-held-answers.md), for 6: on `main`. `claude/br-6` is done with.
- `claims-answers.md`, for 7: on `claude/br-7` (`237fde885`), read blind; the mends since are to be read by its next builder. Contracts without code: no pull request. Whoever builds on it takes `main`'s `slice/docket` whole.
- [`action-answers.md`](../engineering/slices/contracts/action-answers.md), for 8 and 9: on `main`. The copy on `claude/br-8` is older.

What to do about jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md), which are made in the same units: `scratch/port-b7/units/b6-once/for-port-27.md` on `claude/port-b7-scratch`.

| Unit | Branch, head | State, and who must still read what | Waits for | Closes |
|---|---|---|---|---|
| **3b-2** one way to a determination in tests, the second pull request: `slice/escalation`, `slice/filings`, `tools/world-actions` | `claude/br-3b2-b`, `dc7c54a12` | Port #27's. Being written; no pull request yet. Its description: `units/3b2/body2.md` | nothing | none |
| **3b-1** `slice/norm-answers`, new (`twrmqr`) | `claude/br-3b`, `c6d3b7927`; **1060**, open | Port #27's. Two checks found grave faults, each mended; a third reads `bc67b4d01`, `37c1cdf68`, `c6d3b7927` and the wiring. Once 1065 is in, it takes over what `units/br-7a1a/on-1060.md` says: above all, `src/laying.ts` asks `accusingUnlessGiven` | that check; 1065 | none, once 1065 has closed `nggt5vc7n` |
| **7a-0** a case states no member's yes: `slice/case-checks`, `slice/success-records` | `claude/br-7a0`, `bead2441e` | Port #27's. A blind reader reads it, with `main` taken in, and opens its pull request (`units/br-7a0/body.md`) | that reading | `n38v5nvnb` |
| **7a-1** (a and b) words that a rule *was* followed accuse too, and the case goes by it: `found/rule-questions`, `found/jurisdictions`, `slice/case-judging` | `claude/br-7a1a`, `c2112c322`; **1065**, open | Port #27's. All read; `merge26.sh` runs | `ci` | `nj1f83zzg`, `nggt5vc7n` |
| **3c** a corrected office is still bound: `substrate/norm-binding` | none | **Free: Port #28's first.** Nothing waits for it | nothing | its part of `n72a0thfv` |
| **3b-3** `slice/determinations` | none | Not begun. Its builder reads `units/br-3b-1/left.md` and [`br-3b2.md`](../engineering/slices/port/owed/br-3b2.md), whose "Owed by others" says what `judged` must lay then. **Before it lands, tell Arch,** who tells Port B | 3b-1, and 3b-2's second | |
| **3b-4** `slice/breach-effects` | none | Not begun. A cure is of two kinds, and an act undone is told as "undone" (item [1014](rulings/1014.md)); a harm can still be said to measure zero once a rule reads as never broken ([1010](rulings/1010.md)). Some cases of its tests change what they say: [`br-3b2.md`](../engineering/slices/port/owed/br-3b2.md) | 3b-3 | `nxwtyatjb`, `nytj0r2hv` |
| **6b-2** what a case is held to: `slice/case-checks`, `slice/success-records`, `slice/case-check-forms` | none | Not begun. What it must hold: [`br-6b1.md`](../engineering/slices/port/owed/br-6b1.md), [`br-4a.md`](../engineering/slices/port/owed/br-4a.md), [`br-4b.md`](../engineering/slices/port/owed/br-4b.md), [`br-6a.md`](../engineering/slices/port/owed/br-6a.md) and `units/br-6a/left.md` | 3b-4, 7a-0 | `nnmyv6pjf`, `nktkvm16s`, `nsn7qsa4e`, `nt0hsqs9n`, `ndkzkbjm4`, `n8th21ahn`; `nv691neya` in part |
| **6c** the act undone, in the form of a case | none | Not begun. Not built if Bob answers `qxq2d4wdk` otherwise | 6b-2 | `ntsmyr4nb`, `nf2fqb2tv`, `n0m2dvfqg` |
| **7a-2** nobody is asked; then **7b** the answer leaves what is kept | none | Not begun. 7a-2 touches `ui/document`, where Port B works: take `main` in first | 7a-0, 1065; then 7a-2 | the lists in section 6 of `claims-answers.md` |
| **8a** the statement comes into `slice/action-keeping`, `slice/action` | none | Not begun. Steps for the note that something went: [`b7-breach.md`](../engineering/slices/port/owed/b7-breach.md) | 3b-3 | `n58w9e95y`, `nv6r4x9fw` |
| **8b** `slice/escalation`; **8c** `slice/action-dates` | none | Not begun; beside each other | 8a; 8b also 3b-4 | |
| **9b** the statement in a text: `slice/filings` | none | Not begun. With it, how legible each page is: `intake/text` tells it since 1062 ([`b7-legible.md`](../engineering/slices/port/owed/b7-legible.md)) | 3b-4, 8a | `nk7s859mt` |
| **10** screens and words; **12a, 12b** what stood in between comes out | none | **The contract of 10 can be begun on paper.** The rest not begun | to build: 6b-2, 7a-2, 8, 9b; then 10, and for 12b also 7b | `n8razm03h` |
| **11** the lists as data | none | Each of the twelve drafts in [`rule-lists.md`](../engineering/slices/port/owed/rule-lists.md) goes into the form and is read again. **Oakland's four first against its published code** (see "With Bob") | nothing | |

`nb76wtw12` and `nnkpxzfxq` stay open for unit 10 of [`held-to.md`](../engineering/slices/port/owed/held-to.md).

**Port B's, not ours:** 1053, 1054, 1063; the packages `ui/subjects`, `ui/document`, `ui/projects`, `ui/find`, `ui/settings` and `ui/entry`, as far as they hand on the note that something went. Objections go to Arch.

### Then the chain

Nothing of it moved since Port #26. Each once the one before is on `main`, and **each must take the rebuild in**: where it reads an outcome that a member gave, or lets a member word a breach, it takes Civicsmith's statement. They are joined with a `main` older than the rebuild, so merging it in is work of its own. A row's heads are unread by anyone but their writer where it says so.

| | Read first, and settle | Closes |
|---|---|---|
| **Counsel-packets,** `claude/six-counsel-packets`, `83fbcb79e` (unread) | Add `proposal` to `PacketShown` (`nextOf` in `ui/action` passes it on). `src/show.ts` gives `action?.action ?? null` to `exhibitsFor`. The tests' world gives `withholding` | by its `left.md`, and `nmhcyeg4s` |
| **Plans,** `claude/six-plans`, `0cdce2f06` | `3c479e2d3` is unread. The tests' world gives `withholding`. The description says how it stands with `n9s40my49` | by its `left.md`, and `nkfhxjmnn`, `nh31m80ag`, `n4tscx3jk`, `n2t9pdhcp`, `n8r7adkta` |
| **Plan-replies,** `claude/six-plan-replies`, `8e462ccce` | Of the join: `contract.ts` and `src/kept.ts` of `substrate/norms` | by its `left.md`, and `n4y7ew6m4`, `n81m164bb` |
| **The assistant,** `claude/six-assistant`, `0bf4cf1e7` | `n5wy82mdp`. Of the join, in `app/plane`: `questionOfStep`, `proposeTheory`, `THEORIES_WORK`, `askForTheories`. It needs `applied` where it handles a yes (995), and `question` for `openSuggestedVersions` and `openStepProposals` ([`fl25-a.md`](../engineering/slices/port/owed/fl25-a.md)), as `ui/action` and the panel may | by its `left.md`, and `n1yk3gms9`, `nphkvc1fr`, `n1vd9gvfh`, `ns4q2n2nb` |
| **Its panel,** `claude/ui-ai-panel`, `902a0b450` | `ddeffac20` is unread. The key list of `ui/ai` lacks `jyarfw` and `7h7gk4`. 30 days is built, and right (item [996](rulings/996.md)) | `n5p8nhefa`, `ncskeafaj`, `nm4b11g1f` |
| **The action screens,** `claude/ui-action`, `617d1410d` | `c415b81c4` is unread. Its themes in `ui/projects` take `wentFrom` of `src/parts.ts` as 1019 has it on `main`. `ngfq61qks` is met on `main` already (1016) | `npxm65b0r` |
| **The matter screens,** `claude/ui-matter`, `d797d74c0` | Parts 2 to 4 are to write, but not before Arch says; what was begun of part 2 stands on `claude/ui-matter-begun`, to look at and not to merge. The act of judging in part 1 goes, by unit 10. It lands with unit 10 | by its `left.md` |
| **The wizards,** `ui/wizards` | Every screen its scripts name comes first; no script on judging before unit 10. Arch folds `1zf3sf` with it | |
| **The installer** | Not begun | |

**Beside the chain:**

- With the assistant: `nwf3867d3` (`slice/run-kinds`), `ne4qycd8t` (`slice/web-search`), and `n58czv8kk` (`substrate/analysis`, which is cut first, item [528](rulings/528.md); see what `claude/sm-b4-q2` holds).
- After the assistant, which changes `slice/ai-use`: AI matters in the queue, `nw7g5vgd9`, by `runs/notes/design-nw7g5vgd9.md`.
- "Help me write this" and asking in plain words from other screens have no unit: plan one once the assistant has landed.
- `app/plane` doesn't call `registerSentLetters` yet (`n3127b7gv`): Port B does that last of all, once 8a and the six page packages that hand on the note are in. `ntxpxn199` is closed.

**After the main chain, before the trial installation** (item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), with `nv1kw2js3` (item [984](rulings/984.md)) in its unit 6, and [what a government is held to](../engineering/slices/port/owed/held-to.md), of which 9 and 10 are redrawn as Civicsmith's statements. **Then:** the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459), of which item 952 brings the first tests forward.

## What Port #27 learned

- **Every fresh reading of the code that decides an outcome found a false "not followed",** or a way to one: of `slice/norm-answers` two checks in a row. So it is read again, each time by somebody new, until a reading finds none.
- **A conflict that GitHub reports may be stale** (1052): merge `main` in locally before you believe it.
- **A storage timeout in `ci`** can come of a slow runner: run it again once, and compare the suites' times with those of the last run that passed. Many times slower twice is a fault. Look so at `test:beside` of `slice/case-signing`: 94 s at 1048, 280 s in the run of 1052 that failed.
- **A note that a script leaves out is lost** with its container: see that what a unit's notes name is really on the scratch branch.

**From Port #26, still so:** whatever only its writer has read, a lander's own mends too, is read by another before it merges. `ci` stops at formatting and at stale key lists: before the last push, `npx biome check --write` on the files changed, and `canon package-keys --check --since origin/main` after a fresh merge of `main`. Workers leave programs running: look at `ps` when the load is odd, and stop only what your own workers started. Before a pull request with code merges, `main` is taken in and `ci` runs once more where code has come since (item [1005](rulings/1005.md)); `merge26.sh` does it, and no auto-merge. Each unit's `left.md` says where its worker stopped: read it first.

## The first tests with a real AI

Item [952](rulings/952.md): Bob wants limits and budgets tried first. The harness is `tools/ai-first-tests` on `claude/ai-first-tests`, with a README; never merged unread. With a stand-in all is done. `claude/six-assistant`, at `0bf4cf1e7`, goes into it **first**, before any real call. **No real call is made before Bob says so.** What he hasn't answered:

1. Whether an OpenAI API key serves for the first tests in place of the subscription (advised: only a price per call lets a budget in money be tried).
2. Whether whole runs of several steps are tried with the assistant's real tools, by a stand-in at no cost (advised; not started, since he asked for no test without his word).

His steps: at OpenAI a project `civicsmith-first-tests` with a hard limit of $5, one small model, $5 of credit, auto-reload off and a restricted key; at Cloudflare an AI Gateway of the same name, logs off, the key under Provider Keys with that alias. When he says it is done, open the form with `request_credential`: host `gateway.ai.cloudflare.com`, header `cf-aig-authorization`, prefix Bearer, for a token that may only run that gateway. Before the first call the prices in `settings.ts` are held against OpenAI's page, and the ledger is begun by hand. The first call is the connection test. The findings: `runs/notes/openai-first-tests.md`.

## Decisions that stand

**Of Port #27,** technical:

- Every other sum of money in a document from which an amount is laid is answered for, else the outcome is undetermined. That is printed in the case and checked there (`units/br-3b-1/decided.md`, 8).
- A document limited to named projects never goes into a case uncited. An outcome that needs it isn't stated; one that reads the same without it is. Only a member who may see that document is told why (item [1028](rulings/1028.md)).
- An outcome that reads the same without what can't be published is stated: item [1023](rulings/1023.md), which governs `normStatement` of `slice/norm-answers`.
- A member's own words that a rule *was* followed are refused, as those that it was broken are (item [1018](rulings/1018.md); asked of Bob, `qfa275cgc`).
- A new edition itself says that a rule's outcome changed since the last one that stated one (asked of Bob, `qk0wcfwf2`).

**Of Port #26,** technical, each numbered as its package lands:

- A sentence of a document is read only where it is made of words that the program knows; anything else reads as undetermined.
- What a list looks for in a record may be the list's own phrases, where no document of the act names the thing. A record counts as the body's own only where the place's profile says so from a source: unmarked, its silence proves nothing.
- A document that was found and then removed for good leaves the question open. A new scan of the same text doesn't reopen it for an outcome.
- A standard that a member declared a benchmark reads as undetermined, and its difference stands beside it.
- The published form stays version 1 until a first case is signed; its two files, the list and the calendar, are carried in the case (6a).

**Of Port #24:**

- What is left of a limit and is too little for any call counts as the limit reached, and the member's next account serves. A call that the provider refused counts as a call alone; one whose work can't be known counts the most.
- Of AI matters only what somebody can act on reaches a queue (`13278s`); the rest stands on its screen.
- A team's own wizard scripts are kept by a small slice, so that `shz139` needs no second exception.
- A stopped signing, and a void prepared case, keep no digest of their text.

**Of Port #23 and before:**

- A name counts as the registry writes it. A full name of the registry in small letters gives the owner a notice; one word of it never does.
- The sent letter's document keeps its id when its passage goes.
- Where a federal office isn't known, what binds every such body is still offered, and it is said that the level isn't known.
- Of a document that is expunged its words go everywhere, an identifier read from it too; a norm's citation, a proceeding's number and a member's typed description stay.

## Holds

- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides. Until the rebuild is on `main` no new screen or package is begun in which a member picks an outcome for a norm or words a breach, and `ui/matter` doesn't land.
- **No list is shipped as it stands:** the twelve are drafts that no person has checked.
- **1014** isn't merged before Bob says so (below).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". The nearest on `main`: `slice/contradiction` 99,920, `slice/project-stances` 98,041, `slice/find` 97,728, `slice/docket` 97,530. On their branches: plans 93,633, the assistant 90,800.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

He is away since 05:19 UTC. What is open in the viewer, in a checkout with `tools/canon` installed: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. At 10:15 UTC fourteen were; the text of each says what was decided meanwhile, and how to undo it. No work waits for one but Port B's closed days (`qanphsb1e`).

| Question | On | Whose |
|---|---|---|
| `qkm4h3vs8` | `m8t6ry`: a hidden document shows otherwise about a rule; is another project told? | ours |
| `qfyvrj1mv` | `m8t6ry`: does a published case say why it states no outcome? | ours |
| `q37s8m4vz` | `dd0nv6`: an outcome in public on an unnamed source's document that nothing shows genuine | ours |
| `qr4zaw5t4` | `c02xkd`: what a letter says where the law sets a day and no outcome can be stated yet | ours |
| `qaybmzecf` | `v2vz12`: a letter told a breach, and the evidence later shows none; is the team asked to write again? | ours |
| `qk0wcfwf2` | `kjhgd2`: does a new edition itself say that a rule's outcome changed? | ours |
| `qfa275cgc` | `c02xkd`: may a member say that a rule *was* followed? | ours |
| `qkq4hb6d3` | `jehzrp`: must a case exist before a letter may say that a rule was broken? 8a to 8c and 9b are built as if not | Arch's |
| `qxq2d4wdk` | `vs0tsj`: does an act undone count as a cure? It touches 3b-4, 6c and 8 | Arch's |
| `qhkday6kv` | `c6wr2r`: can the founder be voted out as an administrator? | Arch's |
| `q3gmgt43r` | `yf9zdg`: may somebody remove the reasons for a vote against them? | Port B's |
| `qggegaq87` | `x2qz0s`: a reset link by one administrator for another | Port B's |
| `qvd0sm1xw` | `xr88q9`: does a passage go from a sent letter only where Civicsmith filled it in, or everywhere? | Port B's |
| `qanphsb1e` | `rctqk2`: may the sessions read two more websites, for the days on which offices are closed? | Port B's |

- **Pull request 1014** (`claude/sm-25-g`, `ae3f2d8cb`, a file cut from an archive): the permission check refused its merge to Port #25. **No session merges it before Bob says so,** nor goes round the refusal. It is read without fault, but since 1030 it conflicts with `main` in the contract of `slice/case-checks`, and is left so: that is mended once he has spoken. Then `merge26.sh 1014 nbaa98nsp,nzj77bag1`; `n7jbxzpjs` stays open. No unit waits for it.
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Oakland's four lists** rest on signed ordinances and a compiled copy of 2020, not on the published code: `library.municode.com` is outside the environment's network, and the City's site refused the reader. They need a person's look at the code, or that host allowed.
- **In chat he owes** the two answers under "The first tests with a real AI".
- **Only he can do:** [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. The discussion session alone numbers them, from the pull requests' descriptions; the next free number was 1033 at 09:35 UTC |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p27-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p27/` into `S/p18`, but its `units/` straight into `S/p19`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/495645916203/scratchpad` by `S`, and `session_018Bhced4gYCXcEAFj7r1ePD` by your session's id. (3) In `runs/save.sh` change p27 and "Port #27" to your number, and in `runs/worker.md` "Port #27"; begin your own list, `todo-p28.md`. (4) Bring the first two paragraphs of `runs/later.md` up to `main`: every worker is sent to it. (5) Only then change `runs/refresh.sh` and `runs/watch27.sh`, as their rows say |
| How a worker is started | **With the Agent tool, no longer by workflow scripts.** Its prompt names `runs/worker.md` first, the standing text that binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return. What the older runs gave their workers on the chain's packages still stands in `runs/six-pieces-*.json` and `runs/screens-*.json`, to be read and not run |
| The units' notes | `units/br-*/` for the rebuild: `left.md`, `findings.md`, and `body.md` for the pull request. The chain's are in `six-pieces/<unit>/`, the screens' under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request. It goes by the worktrees that stand, so keep one only of a branch that is yours |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/cifail.sh <pr>` | What failed in `ci` |
| `runs/watch27.sh` | Port #27 watched Port #26's list with it. It ends, and prints it, when the older session's list gains a line or `main` merges something of ours; start it again after each. For Port #28: copy it to `watch28.sh` and change in the copy every `watch27` to `watch28`, `p26` to `p27` (the branch, the folder and the list), the hour in `--since` to that of your start, `(1014\|1046)` to `(1014\|1060\|1065)`, and `tail -n +51` to the first line of the list that you haven't read; begin with no `watch28.seen` |
| `runs/tree.sh <branch without claude/>` | Makes a worktree at `/home/user/<name>`, with its packages |
| `runs/refresh.sh <folder under units/>` | Takes a unit's notes anew once its branch is handed over: what you copied first is older. The folders: `br-3b-1`, `br-7a0`, `3b2`, `br-7a1a`. After step (2), put in it p27 for p26, and as what is replaced this session's path and id in place of Port #26's |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| The discussion session | Arch #19, `session_018BhceeGP2Sd29aP4oaY5Tx`, or whom [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) names after it. It numbers decisions, makes folds, orders the merges by Bob's word ("You make the decisions about what to merge first"), and says when to stop. It alone watches the porting sessions. Its brief is [`DISCUSSION.md`](DISCUSSION.md) |
| The Port B sessions | [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), "The sessions". You and they never write to each other; what one needs of the other goes through Arch |
