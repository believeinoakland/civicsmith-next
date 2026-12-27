# Civicsmith re-architecture: handoff

As of 27 December 2026, 07:20 UTC, by Port #26 (`session_018BhcegpRA9n3KSAxbGLuaL`, depth 20). At half its context it starts Port #27 (depth 21) itself, in a new container, and finishes what it runs beside it. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

**Newer than this page, and governing over it,** is `scratch/p26/runs/todo-p26.md` on the branch `claude/p26-scratch`, saved every 20 minutes. Its hours are UTC; those it gives from 05:30 to 07:43 ran up to 40 minutes ahead, until its first line of 07:09.

## Where the work stands

**On `main`:** 998 (`slice/filings`, item [1003](rulings/1003.md)), landed by Port #25. By Port #26: 1017 (records), 1019 (screens say that something was removed, [1006](rulings/1006.md)), 1024 (twelve draft lists for Oakland and California, on paper), 1025 (`slice/action-keeping`, [1011](rulings/1011.md)), 1026 (unit 3a, [1013](rulings/1013.md)).

**Not on `main`:** the rebuild by which the evidence decides whether a rule was broken (item [995](rulings/995.md)), which goes first; then counsel-packets, plans, plan-replies, the assistant, its panel in `ui/ai`, `ui/action`, `ui/matter`, all written before the rebuild (of `ui/matter` one part of four). `ui/wizards` and the installer aren't begun.

**Whose a branch is.** Port #26 still runs workers on `claude/br-1a`, `claude/br-3b`, `claude/br-4b` and `claude/br-8`. Each is Port #27's only once the list says `HANDED OVER` or `MERGED` for it. **At once Port #27's:** `claude/br-1b` and `claude/br-4`, which wait for 1028, and the contracts of units 7a and 7b, 6, and 10.

## The order of work

A technical order, which the dependencies force; what is built when is Bob's to say, and what merges first is Arch's.

**The load.** Bob, 26 December 2026: "We'd decided that you were going to run as many jobs as you have cores." The container has four: keep four running, of which at most two run suites; `pnpm-limit-p24.sh` sees to it. Look at the machine in a step before each start.

### First: the evidence decides whether a rule was broken

The design is [`civicsmith-states-breach.md`](../engineering/slices/port/owed/civicsmith-states-breach.md). The units, who changes what and what waits for what stand in `docs/engineering/slices/contracts/determinations-answers.md` §8 (newest on `claude/br-3b`), and for the published form in `case-form-answers.md` beside it (on `claude/br-4`), §6. Jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md) are made in the same units.

| Unit | Branch, head | State, and who must still read what | Waits for | Closes |
|---|---|---|---|---|
| **1a** `found/rule-questions`, with the contracts of the core | `claude/br-1a`, `258e20853`; 1028, open | Checked blind. A worker reads `f3887ab6d` and turns the reading round: only sentences made of known words are read, all else is undetermined. **What it commits is then read by another** | nothing | none |
| **1b** `found/jurisdictions`: finding a list, two lists of Port Ellery | `claude/br-1b`, `e71825770` | Read twice. Its lander reads `6dff20d2c`, `0a24c22a9`, `51b258a36`, and holds both lists to the new `readList` | 1028 | `nchv6b79j`, `ndzf3kc45`, `nwxac6e0a` |
| **4a** the published form: `slice/case-facts`, `slice/case-document` | `claude/br-4`, `5a20cabf7` | Checked blind. Still to add: `other_body` and `other_citation` in `RuleStated.none`. `3d7413fb1` was given to 4b's builder to read; `5a20cabf7`, made after, is to be read | 1028 | `nb76wtw12`, `nnkpxzfxq`, `nmcbwn8rn`, `nrkrpwnna`, `nygc2ve9p`, `np2nn6w3j`, `n0y14svng`, `n9z6dt3m0`, `npqfkxyvm`, `nv3qwmc4j`, `ntsmyr4nb`, `nc6avvp2w`, `nh3q5erek`, `nwnjjvzhb`, `nh7x3k7wq` |
| **4b** the checks and the checker: `slice/case-judging`, `tool/case-checker` | `claude/br-4b`, `d95ed1435` on GitHub | Being written; then a blind check, then its pull request | 1b, 4a | `ndfpsq7d8` |
| **6a** the two files a case carries: `slice/publication`, `slice/case-preparation` | none | Not begun | 4b | |
| **3b-1** `slice/norm-answers`, new (`twrmqr`) | `claude/br-3b`, `1a847f31c` | First half written, untried and unread; a second builder writes the rest. Then a blind check. What was decided on its weak points: `units/br-3b-1/decided.md` | 1a, 1b (3a is in) | by its `left.md` |
| **3b-2** one way to a determination in tests, two pull requests | none | Not begun | 1b, 1032 | |
| **3b-3** `slice/determinations`, then **3b-4** `slice/breach-effects` | none | Not begun. 3b-4: a harm can still be said to measure zero once a rule reads as never broken ([1010](rulings/1010.md)) | 3b-1, 3b-2; then 3b-3 | |
| **3c** a corrected office is still bound: `substrate/norm-binding` | none | Not begun; nothing waits for it | 1030 | the flaw notice on `binds` |
| **8** `slice/action-keeping`, `slice/action`, `slice/escalation`, `slice/action-dates` | `claude/br-8`, not on GitHub yet | Its contracts are being written; then a blind reading. "No breach" isn't open on an undetermined outcome (1010) | for its code, 3b-4 | |
| **6b** what a case is held to: `slice/case-checks`, `slice/success-records` | none | Contract to write | 3b-4, 4b, 1030 | |
| **7a, 7b** claims: nobody is asked for a verdict | none | Contracts to write | 4b; for 7b also 6b, 7a | |
| **9** `slice/filings` | none | Not begun | 4a, 8 | |
| **10** screens and words; **12a, 12b** what stood in between comes out | none | Contract of 10 to write | 6b, 7a, 8, 9; then 10 | |
| **11** the lists as data | none | Each of the twelve drafts in [`rule-lists.md`](../engineering/slices/port/owed/rule-lists.md) goes into the form and is read again. **Oakland's four first against its published code** (see "With Bob") | 1a, 1b | |

**They merge in this order:** 1028, 1b, 4a, 4b, 6a; beside these 3b-1 once 1a and 1b are on `main`, then 3b-2, 3b-3, 3b-4.

**Port B #6's, not ours:** the two cuts, `slice/determinations` into `slice/breach-effects` (1032, a draft) and `slice/case-checks` (1030, a draft), and jobs 1 and 2 of the repeats (`kernel/store`, `kernel/ops`). Objections go to Arch.

### Then the chain

Each once the one before is on `main`, and **each must take the rebuild in**: where it reads an outcome that a member gave, or lets a member word a breach, it takes Civicsmith's statement. They are joined with a `main` older than the rebuild, so merging it in is work of its own. A row's heads are unread by anyone but their writer where it says so.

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
- `app/plane` doesn't call `registerSentLetters` yet: Port B does that last of all, and `ntxpxn199` is settled before it.

**After the main chain, before the trial installation** (item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), with `nv1kw2js3` (item [984](rulings/984.md)) in its unit 6, and [what a government is held to](../engineering/slices/port/owed/held-to.md), of which 9 and 10 are redrawn as Civicsmith's statements. **Then:** the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459), of which item 952 brings the first tests forward.

## What Port #26 learned

- **Each reading by a fresh worker found grave faults,** in the contracts, in the code and in the menders' own mends: above all a "not followed" that was false. So whatever only its writer has read is read by another before it merges, and an outcome's code is read blind.
- **`ci` stops at formatting and at stale key lists.** Before the last push: `npx biome check --write` on the files changed, and `canon package-keys --check --since origin/main` after a fresh merge of `main`. A fold in the canon renames titles, so an untouched list goes stale too.
- **Workers leave programs running.** One reader of scans ran on after its worker's report and brought the load to 24. Look at `ps` when the load is odd, and stop only what your own workers started. `OMP_THREAD_LIMIT=1` for tesseract.
- **Before a pull request with code merges,** `main` is taken in, and `ci` runs once more, where code has come onto `main` since its run (item [1005](rulings/1005.md)). `merge26.sh` does it. No auto-merge, since that doesn't look.
- Each unit's `left.md` says where its worker stopped and what others must do: read it before starting anything on that branch.

## The first tests with a real AI

Item [952](rulings/952.md): Bob wants limits and budgets tried first. The harness is `tools/ai-first-tests` on `claude/ai-first-tests`, with a README; never merged unread. With a stand-in all is done. `claude/six-assistant`, at `0bf4cf1e7`, goes into it **first**, before any real call. **No real call is made before Bob says so.** What he hasn't answered:

1. Whether an OpenAI API key serves for the first tests in place of the subscription (advised: only a price per call lets a budget in money be tried).
2. Whether whole runs of several steps are tried with the assistant's real tools, by a stand-in at no cost (advised; not started, since he asked for no test without his word).

His steps: at OpenAI a project `civicsmith-first-tests` with a hard limit of $5, one small model, $5 of credit, auto-reload off and a restricted key; at Cloudflare an AI Gateway of the same name, logs off, the key under Provider Keys with that alias. When he says it is done, open the form with `request_credential`: host `gateway.ai.cloudflare.com`, header `cf-aig-authorization`, prefix Bearer, for a token that may only run that gateway. Before the first call the prices in `settings.ts` are held against OpenAI's page, and the ledger is begun by hand. The first call is the connection test. The findings: `runs/notes/openai-first-tests.md`.

## Decisions that stand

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
- **1014** isn't merged before Bob says so.
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". Filings has 97,000, plans 93,633, the assistant 90,800.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

He is away since 05:19 UTC. What is open in the viewer, in a checkout with `tools/canon` installed: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. At 07:15 UTC seven were; the text of each says what was built meanwhile, and how to undo it.

| Question | On | Whose |
|---|---|---|
| `qkm4h3vs8` | `m8t6ry`: a hidden document shows otherwise about a rule; is another project told? | ours |
| `qfyvrj1mv` | `m8t6ry`: does a published case say why it states no outcome? | ours |
| `q37s8m4vz` | `dd0nv6`: an outcome in public on an unnamed source's document that nothing shows genuine | ours |
| `qxq2d4wdk` | `vs0tsj`: does an act undone count as a cure? It touches 3b-1, 3b-4 and 8 | Arch's |
| `qhkday6kv` | `c6wr2r`: can the founder be voted out as an administrator? | Arch's |
| `q3gmgt43r` | `yf9zdg`: may somebody remove the reasons for a vote against them? | Port B #6's |
| `qggegaq87` | `x2qz0s`: a reset link by one administrator for another | Port B #6's |

- **Pull request 1014** (`claude/sm-25-g`, a file cut from an archive): the permission check refused its merge to Port #25. It is read without fault, and `ci` passed on `ae3f2d8cb`. **No session merges it before Bob says so,** nor goes round the refusal. Then `merge26.sh 1014 nbaa98nsp,nzj77bag1`; `n7jbxzpjs` stays open.
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Oakland's four lists** rest on signed ordinances and a compiled copy of 2020, not on the published code: `library.municode.com` is outside the environment's network, and the City's site refused the reader. They need a person's look at the code, or that host allowed.
- **In chat he owes** the two answers under "The first tests with a real AI".
- **Only he can do:** [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. The discussion session numbers them from the pull requests' descriptions; the next free number was 1014 at 07:11 UTC |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p26-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p26/` into `S/p18`, but its `units/` straight into `S/p19`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/075018601538/scratchpad` by `S`, and `session_018BhcegpRA9n3KSAxbGLuaL` by your session's id. (3) In `runs/save.sh` change p26 and "Port #26" to your number, and in `runs/worker.md` "Port #26"; begin your own list, `todo-p27.md`. (4) Bring the first two paragraphs of `runs/later.md` up to `main`: every worker is sent to it. (5) Only then change `runs/refresh.sh` and `runs/watch26.sh`, as their rows say |
| How a worker is started | **With the Agent tool, no longer by workflow scripts.** Its prompt names `runs/worker.md` first, the standing text that binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return. What the older runs gave their workers on the chain's packages still stands in `runs/six-pieces-*.json` and `runs/screens-*.json`, to be read and not run |
| The units' notes | `units/br-*/` for the rebuild: `left.md`, `findings.md`, and `body.md` for the pull request. The chain's are in `six-pieces/<unit>/`, the screens' under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request. It goes by the worktrees that stand, so keep one only of a branch that is yours |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/cifail.sh <pr>` | What failed in `ci` |
| `runs/watch26.sh` | Ends, and prints it, when the older session's list gains a line or `main` merges something. Change in it the branch, folder and list from p25 to p26, the hour, the pull requests, and the line from which it reads the list (`tail -n +81`) |
| `runs/tree.sh <branch without claude/>` | Makes a worktree at `/home/user/<name>`, with its packages |
| `runs/refresh.sh <folder under units/>` | Takes a unit's notes anew once its branch is handed over: what you copied first is older. After step (2), put in it p26 for p25, and as what is replaced this session's path and id in place of Port #25's |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| The discussion session | Arch #18, `session_018Bhceghb9Fx3DpE1TGq1aa`. It numbers decisions, makes folds, and orders the merges by Bob's word ("You make the decisions about what to merge first"). It alone watches the porting sessions. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
| The Port B sessions | [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), "The sessions". You and they never write to each other; what one needs of the other goes through Arch |
