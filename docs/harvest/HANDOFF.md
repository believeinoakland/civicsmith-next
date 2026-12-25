# Civicsmith re-architecture: handoff

As of 25 December 2026, 14:50 UTC, by Port #16 (depth 10), at the end of its context. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**For Port #17, at depth 11.** Bob typed at about 14:45 UTC: "Save and refresh". By that word Port #16 starts it itself, as soon as this page is on `main`, in a new container that sees only GitHub and the canon, with the prompt at the end of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md). Port #16 starts nothing new and only lands what "Running" names; the two don't write to each other. What has moved since is read from GitHub, by the branches named here; then from `todo-p16.md` ("Where things are"), whose last section, "The graph, 25 December 2026", and the lines after it govern over this page.

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). **Every contract is on `main`, on paper or in code:** those of all 14 waves, and those of the six packages beside them (653, 654, 659, 662, 665, 670). All are folded into the canon (the assistant's by 674) but the docket's second fold, which waits for its code (Holds). What is left is code. **Waves 1 to 4 are whole.** The rest, by family:

| Wave, family | Code on `main` | Code on a branch, or none |
|---|---|---|
| 5 `substrate/analysis` | all (648) | |
| 5 `slice/publication` | all (676, 686, 687) | |
| 5 `intake/sources` | the users, `found/part-locks`, `inbox` and `sources` (680) | `source-parts`, the last of wave 5, built and being landed, `claude/w5-source-parts` |
| 6 `intake/acquisition` | `file-safety`, the starts, all users and worlds | the ground `claude/w6-pieces`, on it `w6-text` and `w6-interpretation`, both finished; `acquisition` being written, `claude/w6-acquisition` |
| 7 `slice/operations`, `slice/content` | the users of `operations` (661) | none |
| 8 `slice/inquiry`, `slice/following` | the starts and users of both (638, 649, 663), `found/row-changes`, what Find says of a flag | none |
| 9 `slice/registers` | `found/register-files` (673) | none |
| 9 `slice/contradiction` | the start and the users (652) | none |
| 9 `slice/import`, `slice/case-drafts` | none | none |
| 10 docket | its users and `slice/docket-inbox`'s start (684) | none |
| 12 projects, 13 case preparation, 14 actions | none | none |
| 11 `slice/understanding` | what it needs beneath (660) | none |
| The six: `case-signing`, `determinations`, `escalation`, `filings`, `plans`, `assistant` | what `steps` and `guides` owe them (651) | none |

**Flaws:** each open one, 113, stands in [`faults-now.md`](../engineering/slices/port/faults-now.md) with its job. **Without one:** `n2xa5vkyr`, `kernel/work` `askForWork` (a request's id is known only after the hand-over); and two found since, `n8ktw71e9`, `found/reading` `FinishedReading` (page boxes of a large PDF), and `n0bhe129h`, `kernel/record` `changeState` (reasons that nothing can cut), which waits for Bob's answer to `q7mcpz6dz` and for that package's split. Most of the rest are of packages still to be written.

**The critical path** is `w6-acquisition`, then wave 6's landing (`wave6-pieces-6-family`): waves 7 to 10, and almost all after them, wait for these.

## Running

**Four units still run on Port #16's machine. Port #17 leaves their branches alone until 18:00 UTC on 25 December:** no worktree, no push, no pull request on them. Port #16 lands the first three itself, if its context allows; the fourth goes on in its container and pushes its branch. After 18:00 read from GitHub how each ended, and take up what hasn't merged, by its script and `from`. A worktree is `/home/user/<unit>`, a branch `claude/<unit>`.

| Unit | Script | State at 14:45, and `from` |
|---|---|---|
| `fc-match-reasons` | `build-fc-match-reasons` | Pull request 688, open; its last findings are being mended. `land`, or `mend 688` if `ci` failed. Closes `n41zqmz2g`, `n07n6945f`, `nt62v39rm` |
| `w5-source-parts` | `wave5-pieces-3c-source-parts` | Built, `main` merged in, being landed; no pull request yet. `land` |
| `fd-reading` | `flaws-d-2-formats-reading`, its second unit | Being written; nothing of its own pushed yet. `build`. Closes `nwb4c9mzn`, `n71k0pxpy`. The first, `fd-formats`, merged as 690 |
| `w6-acquisition` | `wave6-pieces-5-acquisition` | Being written, 32 commits on its branch. `build`. **It lands nothing by itself:** `wave6-pieces-6-family` lands wave 6 |

How a unit ended, as GitHub shows it:

- **Its pull request is merged,** or open with auto-merge on: it lands by itself once `ci` passes. Its notices are then closed by `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>`, with the ids that the pull request's description lists. Run on one that is merged already, it only closes them. **Do so for 690 if `nse0zh31b` and `nzqtje306` are still open.**
- **Its pull request is open and `ci` failed, or it conflicts:** `python3 land.py <script> <unit> mend <pr>`.
- **There is a branch and no pull request:** it goes on from its branch, by `python3 land.py <script> <unit> <from>` in `runs/`, which writes the script to give to Workflow. Read its `left.md` in the scratch first, and make its worktree from the branch.
- **The branch holds nothing of its own:** it is begun anew, by its script.

**Finished and left as they are:** `w6-text` and `w6-interpretation`, on their branches, wait for wave 6's landing. `save.sh` pushes every branch that a worker has, but those with an open pull request, and Port #16's scratch, every hour or so.

## What Port #17 does first, in order

1. The steps of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md). Tell the discussion session that you have taken over.
2. Take the runs over and set the limit on whole checks ("Where things are"), by a worker.
3. Look for Bob's answers (`canon questions answered`), first to those under "Holds".
4. **Start what is ready,** each once, in this order, at most eight workers at once:
   1. `wave8-pieces-5-question-keeping` (publication has merged): waves 8 to 10 rest on it.
   2. `wave9-pieces-12-case-drafts` (`w5-removed-shown` and `w5-sources` have merged).
   3. `flaws-d-4-headings` (673 has merged).
5. Have the splits of `substrate/obligations` and `kernel/record` drawn on paper, by [`DESIGN-BRIEF.md`](../engineering/slices/contracts/DESIGN-BRIEF.md): they are nearly full (Holds). Bob sees each before it is built.
6. Give the open flaws without a job one each ("Flaws" above): a small unit on `kernel/work`, and one on `found/reading` once `fd-reading` has merged.
7. After 18:00 UTC, the four units under "Running". Then `six-pieces-2-owed` once 688 has merged, and `wave6-pieces-6-family` once `w6-acquisition` is written: **the critical path.** With its landing 405 closes unmerged.

## Queued, by the graph

**The whole of it stands in `todo-p16.md`, "The graph, 25 December 2026",** on the branch `claude/p16-scratch`, `scratch/p16/runs/`: every script, `runs/<name>.js` made from `<name>.json`, with what it waits for. Each is made and tried dry; run only the names there, each once. In short:

| After | Then |
|---|---|
| nothing: ready now | `wave8-pieces-5-question-keeping`, `wave9-pieces-12-case-drafts`, `flaws-d-4-headings` |
| `fc-match-reasons` | `six-pieces-2-owed` |
| `w6-acquisition` | `wave6-pieces-6-family`, which lands wave 6; then `-7-after`, and, once `fd-reading` has merged too, `flaws-d-3-text` |
| wave 6 | wave 7: `wave7-pieces-3`, `-4`, `-6`; from it wave 8's grounds, `wave8-pieces-6` and `-11` |
| waves 7 and 8 | wave 9's, then the docket's (`wave10-pieces-2` to `-6`; the last waits for the canon too, Holds), then waves 11 to 14 with the six between them, each as the graph says |
| `wave12-pieces-2` alone | `six-pieces-9-answer-check`, which can fill a free place early |

**Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`, `flaws-d.js`), `wave6-pieces-2-users`, `wave7-pieces-1-looks`, `wave7-pieces-5-content-worlds`, nor any `*-contracts-*`, `small-flaws-*`, `flaws-b-*`, `flaws-c-*` or `capture-*`: they have run, run now, or were replaced. **Before a script starts,** its notes on what is on `main` are read against today's `main`; how all are brought up to a later one stands at the end of the graph.

**In no script:** the split of `intake/file-safety`; the complete copy itself (export, restore, `tool/team-copy`, its signature and screens), after `source-parts`; `ui/subjects` taking up what `datasets` and `analysis` newly offer (`nk0p4bban`, `nfw42yhya`); a comment in `found/passages` and `slice/content` (`n6p5hm6qy`).

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md), with ruling 546's words in `ui/published`; the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Before a first case is signed: a copy older than its last publishing (`qpbfggyy6`). Nothing is installed while a flaw notice is open (531).

## Holds

- **The cuts drawn beside the waves,** done on paper and shown to Bob: `slice/determinations` in two (`qm1wzm2jx`), `slice/filings` in two (`qwvjn97v8`), `slice/plans` in two (`q8gesdqj9`), `slice/assistant` in four (`qvh9kvwwa`). Look for his answer before the code of each.
- **The split of `intake/file-safety`** ([drawn](../engineering/slices/splits/file-safety.md), 642): nothing is built from it until Bob has seen it (`qy191a3bt`).
- **The class `complete_copy_only`** (words that may name who gave something, locked in a complete copy too) isn't built until Bob answers `qs50tj6m6`.
- **Nothing removes a whole follow, watch, request, sweep or register's import** (Bob, item [716](rulings/716.md)): each is stopped, and its address stays in the log of looks. The papers of waves 7 and 8 still have the removing: take it out before their code, by [`rulings-716-718.md`](../engineering/slices/port/owed/rulings-716-718.md).
- **Registers, and all that shows figures:** Bob has ruled how look-alike data is told apart (items [713](rulings/713.md) to [715](rulings/715.md)). The contracts of `slice/registers` and `slice/register-imports` are written anew by [`rulings-figures.md`](../engineering/slices/port/owed/rulings-figures.md) before their code; that page also gives what `found/calc`, `substrate/datasets`, `substrate/money`, `substrate/analysis`, the comparing of documents and the intake owe, in what order, and what can start at once.
- **When a plan's phase starts:** Bob agreed with the paper of `slice/plans` (item [718](rulings/718.md)).
- **The docket's second fold** (`fold-529-w10-docket-2-pieces-WAITS.json` in `docs/canon-index/population/rulings/`): it is the one fold of the graph that isn't in the canon. Tell the discussion session first, right before the pull request of `wave10-pieces-6` lands and never sooner, and land once it has applied it. The first is applied: `slice/docket-inbox` is `txae3x` (682, 684). With the last tell it that `71d1gb` goes, with `wave14-pieces-4` that `8tgk19` is retired. No piece of any other family lands before its page's fold is in the canon.
- **Packages near the limit of 100,000 bytes.** Nothing is added to these without a cut: `intake/file-safety` 99,646, whose drawing stands; `substrate/obligations` 98,462 and `kernel/record` 96,463, whose splits have still to be drawn, before their next change. A look first: `slice/public-docket` 94,413, `slice/find` 94,159, `substrate/money` 93,640, `slice/bias` 93,635, `substrate/organisations` 91,661, `kernel/store` 91,515, `substrate/norms` 90,912. New contracts so near 90,000 that a cut comes before any addition: `capture`, `text`, `sources`, `registers`, `contradiction`, `docket`, `docket-signing`, `case-checks`, `determinations`, `filings` (91,889, decided), `plans` (89,984).

**The held pull requests.** None merges as it stands. Each branch stays; the pull request is closed unmerged once its last piece, and what is carried over from it, has landed. 396, 400, 401 and 406 are closed so, and 403 merged through 678. No transcript, workflow folder or scratch file of a docket unit is deleted. Left: **405** `intake/acquisition`, with that of wave 6; **407** and **410**, the docket, with `wave10-pieces-6`.

## Open with Bob, in the viewer

64 questions. He can't look one up by its key: name it by what it asks.

**He is asked, and until he answers it stays as each question says:** which notes on a document's text a member sees when nothing is missing (`q3nxh09s0`); a response taken back after it was listed (`q7tgj9am9`); whether members are told when a document leaves an edition they cite (`qd8st048v`); when what must be destroyed is in the edition's own words (`q9v5vr4zg`); words locked in a complete copy too (`qs50tj6m6`); the split of `intake/file-safety` (`qy191a3bt`).

**Answered on 25 December:** the three decided on 24 December while he was away: removing all of a followed address ([716](rulings/716.md)), a judgment whose rule turns out not to have applied ([717](rulings/717.md)), and when a plan's phase starts ([718](rulings/718.md)).

**Decided on 25 December while he was away,** likewise:

- *Sources, people and copies:* taking out of a stage what another member put there (`q21epqkh7`); who is told that something about a person was removed (`qavfr7w14`); an office that an administrator corrects (`qkxjbs7xa`); what a day is called that a report recommends (`qf4q7t6zg`); whether a source is still known by their secret after a move (`qmxtm1q7x`); files that wait in the inbox, in a copy (`qkrdzdmzv`); whether the warning of missing withdrawals ends (`q945n7yqb`); reading a source's entry again once a member removed what came of it (`q8275w0p9`); what may be kept once the link between a source and a person is removed (`qe286610v`); a published case after an older copy is put back (`qpbfggyy6`); a sign, in every member's part of a copy, that something was removed for good (`qk9pwfqd5`); whether whoever takes a complete copy may notice that something was removed meanwhile (`qrydrr2dx`).
- *Documents and looking:* accepting a spreadsheet that our engine found to differ (`qkfafhpsp`); confirming a passage read only in part (`q5n1hj04j`); a page's history that names who limited a document (`q1fxfsd33`); a project they can't see that relies on a watch (`qe65e259h`); taking back a match with a posted copy (`qymjc1j19`); a signed note that is only the address of a paid result (`qy0j95h3k`); asking the web archive later what else it lists (`q1fqc0dp9`); a small piece of a packed register's text, kept while it is read (`qkz15nwk3`); a web address alone as the reason for an act (`q7mcpz6dz`); a ten-digit number in a table that may be a telephone number (`q04xw76cs`).
- *Questions, projects and drafts:* deferring a question that another rests on (`q0pxqcr2b`); opening a private question whose rejected account rests on one the team can't see (`qx8tc345z`); what a project begun from another brings along (`q45jh8qfz`); taking a find off a step (`q1kgew5dq`); a telephone number or address in a draft, for a reader outside (`qemvg2wn7`); sentences of a draft that rest on what may be shown no more (`q8x8b8y9a`).
- *Published cases:* a document deleted from an imported edition, who is told (`qb8436jb9`); a response taken back before it was listed, by somebody with no account (`qvhv3ar27`); very many or large files, published only while the signer keeps Civicsmith open (`qrk9qxynb`); what was made from a document that is destroyed (`qpqcgvm6k`); an archive that once held a file that a court orders withheld (`q8nmbh9zk`).
- *Judging and acting:* harm recorded, once the rule is found kept (`q05mpyjet`), and saying in the next edition that it was put right (`qczjnxtbn`); a judgment that an office complied, whose rule didn't apply (`qngg4eeww`); how much a published case tells of "no breach" (`q0qa8n273`); an escalation of two rules, one never broken and one put right (`qk0f223vx`); whether one judgment covers all answers that wait (`q4s27xpmw`); taking back a quotation of what an office reported (`qr39crbmr`); being told again of a duty that comes overdue again (`q7q96sef1`); what a litigation hold that a reply prompted keeps (`qp7mzrje5`); the password before a hold is released (`qg9sc2vbh`); approving a letter that rests on what the member can't see (`q5w09mp0n`); a team's own template for an account or an offer (`qg9pw6yc9`); when a blank of a letter is filled in by itself (`qpsm5fvwj`).
- *The assistant:* answering in a language its check can't read (`q97rryc59`); how long its work waits for its member (`qwfc7128e`).
- *Cuts:* the four under "Holds".

**Waits for his go-ahead:** 14 pages of `port/owed/` whose rows are in `OWED.md` still stand, since the permission check refused their removal: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm.

**Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.

**Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried. Technical: a recipe from outside is held to `found/calc`'s `cells` bound, with a figure in `found/runtime-limits`.

**He is away since 25 December, about 06:13 UTC:** development goes on, questions are decided by the session's own recommendation, and each is put in the viewer and ends "Do you agree, Bob?" His words, and how he works, stand in [`workflows/README.md`](../engineering/substrate/workflows/README.md), "The session that coordinates".

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. **Next free item: 725,** given out by the discussion session, which numbers the decisions in merged pull requests' descriptions; done up to 710. 569 is kept for the answer to `qd8st048v` |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/` not yet taken in |
| What every slice contract keeps; how a package is built; how units are run | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **Port #16's runs** | the branch `claude/p16-scratch`, never merged, under `scratch/p16/`: `runs/` has the arguments of every script, the programs that make them (`*-build.py`, `amend-670.py`), and `todo-p16.md`. Beside it stand the units' `account.md`, `left.md` and `pr.md`, one folder a run. Port #15's are on `claude/p15-scratch`, Port #14's on `claude/p14-scratch` |
| To take the runs over | Copy `scratch/p16/` to your scratchpad. With `sed`, in the `.json`, `.py` and `.sh` files alike, replace the path `/tmp/claude-0/s/952222146101/scratchpad` by yours, the session `session_01RAN5ekKRevu9zWPZcPXaUn` in the trailer and the link by yours, and the trailer's first line by the one your own instructions give. The `.js` files aren't there: make each from its arguments with `mk.py` of `workflows/`. Nor are the worktrees: make each from its branch; a unit not begun makes its own (`make: true`) |
| Its small programs, in `runs/` | `status.py`: who is at work (a row that has stood still for over an hour is an ended worker); `lands.py`: what each landing returned since last asked; `land.py <script> <unit> [from] [pr]` and `pieces-on.py`: a run of one unit that goes on; `stuck.sh`: tests that stand still; `save.sh`: pushes the branches and the scratch. `merged.sh` is in `workflows/`: only after a unit's workflow has returned |
| The limit on whole checks | On Port #16's machine alone, `/root/.local/bin/pnpm`: at most two `pnpm check` at once, a third while 6 GB are free, by a lock (`flock`); everything else goes straight through. With more the memory ran out, and tests failed falsely or hung. A new container needs its like before the first run |
| After a restart of the container | the files stay and the workflows go on by themselves. A new container has none of it: only what is pushed |
| The checkers' findings on the held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The discussion session | Arch #12, `session_01RAN5ekJCzWNgSyTo3U95Lq`, on this same account. Tell it that you have taken over; after that only results and stops, and when a family's code is about to land and wants its fold. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
| The prompt for a session | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
