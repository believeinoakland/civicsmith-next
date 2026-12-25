# Civicsmith re-architecture: handoff

As of 25 December 2026, 17:40 UTC, by Port #17 (depth 11). **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**For Port #18, at depth 12, which Bob starts,** unless he says otherwise. The prompt stands at the end of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md). Port #17 (`session_01RAN5eo6uRf2uHgmdezUQLw`) still works as this is written, so what has moved since is read from GitHub, and from `todo-p17.md`, "# Port #17" and what follows it, which governs over this page ("Where things are").

## Where the work stands

**Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Every contract of the 14 waves, and of the six packages beside them, is on `main`, on paper or in code, and folded into the canon but for the docket's second fold and that of `slice/register-list` (Holds). What is left is code. `main` is at pull request 723.

| Wave, family | Code on `main` | Code on a branch, or none |
|---|---|---|
| 1 to 6 | all; wave 5 ended with 692, wave 6 with 719 and 723 | |
| 7 `slice/operations`, `slice/content` | the users of `operations` (661) | `claude/w7-standing-acts` and `claude/w7-content`, both being written |
| 8 `slice/inquiry`, `slice/following` | `slice/question-keeping` (710), started only with its family; the starts and users of both; `found/row-changes` | the rest |
| 9 `slice/case-drafts` | all, with `slice/review-copies` (707) | |
| 9 `slice/registers` | `found/register-files` (673, 696) | none; three pieces now, on paper (715); held |
| 9 `slice/contradiction`, `slice/import` | the start and users of the first (652) | none |
| 10 docket | its users and `slice/docket-inbox`'s start (684) | none |
| 11 to 14 | what 11 and 12 need beneath (660) | none |
| The six: `case-signing`, `determinations`, `escalation`, `filings`, `plans`, `assistant` | what they need of the packages beneath (651, 698) | none |

**Beside the waves.** *The complete copy* (item [712](rulings/712.md), [`tc-contracts.md`](../engineering/slices/port/owed/tc-contracts.md)): what is beneath, signing and sealing one, putting it back, and the warning afterward are in (697, 703, 705, 713, 722); the program and the screens aren't, and nobody can take one before them. *Bob's rule on figures* (items [713](rulings/713.md) to [715](rulings/715.md), [`rulings-figures.md`](../engineering/slices/port/owed/rulings-figures.md)): `found/civil-time` (714) and the order of two tables (718) are in; `found/calc` is being written.

**Flaws:** 95 are open, and each stands in [`faults-now.md`](../engineering/slices/port/faults-now.md) with its job (section 8). Nearly all are of packages still to be written. Two wait for a cut that Bob is to see: `nzc6x7mf5` (`substrate/money`) and `n0bhe129h` (`kernel/record`, whose script isn't written).

**The critical path** is wave 7: waves 8 to 10, and almost all after them, wait for it.

## Running

On Port #17's machine, at 17:40. A worktree is `/home/user/<unit>`, a branch `claude/<unit>`; `status.py` shows who is at work.

| Unit | Script | State |
|---|---|---|
| `w7-standing-acts` | `wave7-pieces-3-standing-acts` | written, its findings being mended. It was written before Bob's item [716](rulings/716.md), so before it lands a run from `build` takes out the acts that remove a whole watch, request or sweep, by [`rulings-716-718.md`](../engineering/slices/port/owed/rulings-716-718.md) |
| `w7-content` | `wave7-pieces-6-content` | being written; then its second unit, the screens |
| `fg-calc`, then `fg-calc-case` | `figures-1-types` | `fg-calc` written, being mended; not pushed yet |
| `fg-contradiction-papers` | `figures-7-contradiction-papers` | papers written, a second reading being mended. Its lander takes in the fields that 723 gave `slice/contradiction` ([`w6-after.md`](../engineering/slices/port/owed/w6-after.md), "Owes") |
| `fe-parts` | `flaws-e-4-parts` | a small mend of `intake/source-parts` after 722; not pushed yet. With it that package rests until the papers of the sources' key (Holds) |

How a unit ended, as GitHub shows it:

- **Its pull request is merged,** or open with auto-merge on: it lands by itself once `ci` passes. Its notices are then closed by `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>`, with the ids that the description lists. Run on one that is merged already, it only closes them.
- **Its pull request is open and `ci` failed, or it conflicts:** `python3 land.py <script> <unit> mend <pr>`, in `runs/`.
- **There is a branch and no pull request:** it goes on from its branch, by `python3 land.py <script> <unit> <from>`. Read its `left.md` in the scratch first, and make its worktree from the branch.
- **There is no branch, or it holds nothing of its own:** it is begun anew, by its script.

## What Port #18 does first, in order

1. The steps of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md). Tell the discussion session that you have taken over.
2. Take the runs over and set the limit on whole checks ("Where things are"), by a worker.
3. Look for Bob's answers (`canon questions answered`), first to those under "Holds". Each frees work.
4. See how the units under "Running" ended, and take up what hasn't merged.
5. Start what the queue has ready, wave 7 first; one porting session, and at most eight workers at once.

## Queued, by the graph

**The whole of it stands in `todo-p17.md`:** "The graph, 25 December 2026" for the waves and the six, "Complete copy" and "Figures" for those two, and the lines of "# Port #17", which are later and govern. Each script is made and tried dry; run only the names there, each once, and start each by `python3 start.py <run>`, which puts today's notes (`later.md`) before it and refuses what is held.

| After | Then |
|---|---|
| `fg-calc` | `figures-9-interpretation` (wave 6 and 718 are in) and `figures-3-datasets` |
| `w7-standing-acts` | `wave7-pieces-4-sweeps-operations`; then wave 8's second ground, `wave8-pieces-11` |
| `w7-content` | wave 8's first ground, `wave8-pieces-6`, then `-7` to `-10` |
| waves 7 and 8 | wave 9's: `wave9-pieces-6` and `-7` (import), `-9` to `-11` (contradiction), after `figures-7` and with their notes amended by its page |
| then | the docket's (`wave10-pieces-2` to `-6`), waves 11 to 14 with the six between them, each as the graph says |
| `wave12-pieces-2` alone | `six-pieces-9-answer-check`, which can fill a free place early |

**`wave10-pieces-2` also takes the court orders out of the code** ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md), item [734](rulings/734.md)), in one unit with its ground and before a first case is signed. The scripts of waves 9 to 13 that name `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` or `qd8st048v` as open are told that all are settled.

**Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`, `flaws-d.js`), `flaws-e-2-analysis` (706 took it in), `flaws-d-3-text` (719 took it in), `wave6-pieces-2-users`, `wave7-pieces-1-looks`, `wave7-pieces-5-content-worlds`, nor any `*-contracts-*`, `small-flaws-*`, `flaws-b-*`, `flaws-c-*` or `capture-*` of the waves: they have run, or were replaced.

**In no script:** the drawn cuts of `intake/file-safety`, `kernel/record` and `substrate/obligations`; the key of sources in a complete copy; the reason for bringing in a lesser document, and the slot that asks whether a better one is held (item 715, "Item 715 after figures-9").

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md); the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

## Holds

- **Court orders** (Bob, items [727](rulings/727.md) and [731](rulings/731.md)): nothing new is built, on paper or in code, to remove, withhold or destroy something because a court orders it. A document unlawful to possess stays as built until he answers `qr37stc50`. Litigation holds and removal from the team's own record stay.
- **Registers:** no code of `slice/register-list`, `slice/registers` or `slice/register-imports` before Bob answers `qmtnbmfd3`. `wave9-pieces-2` to `-5` are then amended by [`fg-registers-papers.md`](../engineering/slices/port/owed/fg-registers-papers.md) before they start, and the discussion session folds `fold-730-register-list-WAITS.json`. What waits for the family (`wave12-5`, `wave13-2`, `-3`) waits too.
- **Money:** `figures-4a` to `4d`, and with them `figures-5-analysis`, wait for `qcy604rqg` ([`money.md`](../engineering/slices/splits/money.md)). Wave 9's contradiction doesn't: it lands with today's test for the same payment.
- **The cuts of `kernel/record`** (`qdpvwq3f9`, [`record-forms.md`](../engineering/slices/splits/record-forms.md)), **`substrate/obligations`** (`qfs76g4mf`, [`obligations.md`](../engineering/slices/splits/obligations.md)) and **`intake/file-safety`** (`qy191a3bt`, [`file-safety.md`](../engineering/slices/splits/file-safety.md)): nothing is built from them until he has answered, and nothing is added to the three before. No wave waits.
- **The complete copy:** Bob answered on 25 December that a source is still known by their secret after a move, so its key goes along, locked (`qmxtm1q7x`). No new code of `slice/restore`, `tool/team-copy` or `intake/source-parts` until the discussion session's papers say how; then one unit for the key, `slice/export` with it. `team-copy-5` to `-7` wait besides for `qs50tj6m6` (words that may name who gave something).
- **The cuts drawn beside the waves,** done on paper: `slice/determinations` in two (`qm1wzm2jx`), `slice/filings` in two (`qwvjn97v8`), `slice/plans` in two (`q8gesdqj9`), `slice/assistant` in four (`qvh9kvwwa`). Look for his answer before the code of each.
- **Nothing removes a whole follow, watch, request or sweep** (Bob, item [716](rulings/716.md)): each is stopped, and its address stays in the log of looks. By a session's reading the same holds of a register's import.
- **Two folds wait for code:** the docket's second (`fold-529-w10-docket-2-pieces-WAITS.json`), right before the pull request of `wave10-pieces-6` lands, and `fold-734-court-orders-code-WAITS.json`, right before that of `wave10-pieces-2`. Ask the discussion session for each then and never sooner. With the first tell it that `71d1gb` goes, with `wave14-pieces-4` that `8tgk19` is retired.
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". Nothing goes into those without a cut, or a look first.

**The held pull requests.** None merges as it stands: **407** and **410**, the docket, are closed unmerged once `wave10-pieces-6` has landed. The branches stay. 405 closed so with 719.

## Open with Bob, in the viewer

54 questions. He can look one up by its key; give the key, what it asks, and its link.

**They hold work back, so look for these first:** whether the packages for money (`qcy604rqg`), public registers (`qmtnbmfd3`), the team's record (`qdpvwq3f9`), what offices owe (`qfs76g4mf`) and the safety of files (`qy191a3bt`) may be divided as drawn; words that may name who gave something, in a complete copy (`qs50tj6m6`); one document in a published case that is illegal to possess, with no court involved (`qr37stc50`).

**New since the last handoff,** besides those: which date orders a file read at a register's own address (`qzqqgw81x`); how the difference between two states of a register is cited (`qz8jy3nvf`), and whether one that only a hidden project's reading shows may be (`qteh1rkr2`); what can still stop a complete copy once it was signed for (`qtwdp4caf`); a question from an earlier Civicsmith, which can be read and not changed (`qjpmgrm8r`); whether anybody is told when a reading program is due to be checked again (`q8vg3sxr5`).

**Decided meanwhile while he was away,** each asking "Do you agree, Bob?" or put to him so:

- *Sources, people and copies:* whether the warning of missing withdrawals ends (`q945n7yqb`); reading a source's entry again once a member removed what came of it (`q8275w0p9`); what may be kept once the link between a source and a person is removed (`qe286610v`); a sign, in every member's part of a copy, that something was removed for good (`qk9pwfqd5`); whether whoever takes a complete copy may notice that something was removed meanwhile (`qrydrr2dx`).
- *Documents and looking:* confirming a passage read only in part (`q5n1hj04j`); a page's history that names who limited a document (`q1fxfsd33`); a project they can't see that relies on a watch (`qe65e259h`); taking back a match with a posted copy (`qymjc1j19`); a signed note that is only the address of a paid result (`qy0j95h3k`); asking the web archive later what else it lists (`q1fqc0dp9`); a small piece of a packed register's text, kept while it is read (`qkz15nwk3`); a web address at the start of a reason (`q7mcpz6dz`); a ten-digit number in a table that may be a telephone number (`q04xw76cs`).
- *Questions, projects and drafts:* deferring a question that another rests on (`q0pxqcr2b`); opening a private question whose rejected account rests on one the team can't see (`qx8tc345z`); what a project begun from another brings along (`q45jh8qfz`); taking a find off a step (`q1kgew5dq`); a telephone number or address in a draft, for a reader outside (`qemvg2wn7`); sentences of a draft that rest on what may be shown no more (`q8x8b8y9a`).
- *Published cases:* a response taken back before it was listed, by somebody with no account (`qvhv3ar27`); very many or large files, published only while the signer keeps Civicsmith open (`qrk9qxynb`).
- *Judging and acting:* harm recorded, once the rule is found kept (`q05mpyjet`), and saying in the next edition that it was put right (`qczjnxtbn`); a judgment that an office complied, whose rule didn't apply (`qngg4eeww`); how much a published case tells of "no breach" (`q0qa8n273`); an escalation of two rules, one never broken and one put right (`qk0f223vx`); whether one judgment covers all answers that wait (`q4s27xpmw`); taking back a quotation of what an office reported (`qr39crbmr`); being told again of a duty that comes overdue again (`q7q96sef1`); what a litigation hold that a reply prompted keeps (`qp7mzrje5`); the password before a hold is released (`qg9sc2vbh`); approving a letter that rests on what the member can't see (`q5w09mp0n`); a team's own template for an account or an offer (`qg9pw6yc9`); when a blank of a letter is filled in by itself (`qpsm5fvwj`).
- *The assistant:* answering in a language its check can't read (`q97rryc59`); how long its work waits for its member (`qwfc7128e`).
- *Cuts:* the four beside the waves under "Holds".

**Answered on 25 December,** the last at 17:07 UTC, and out of the list: files of a register and figures alike (713 to 715); follows, a rule that didn't apply, and a plan's phase (716 to 718); every note about a text, taking out of a stage, and an office corrected (725, 726, 728); court orders, in five answers (727, 731), which settled three more; a day that a report recommends, and accepting a spreadsheet that differs (732, 733); files waiting in the inbox (735); and a source's secret after a move (`qmxtm1q7x`, whose item is still to be written).

**Waits for his go-ahead:** 14 pages of `port/owed/` whose rows are in `OWED.md` still stand, since the permission check refused their removal: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm. **And saving the scratch:** `save.sh` pushed it to `claude/p17-scratch` last at about 15:00 UTC on 25 December. The permission check has refused it since, which Bob knows; don't run it, or another way to the same end, without his word.

**Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.

**Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried. Technical: a recipe from outside is held to `found/calc`'s `cells` bound, with a figure in `found/runtime-limits`.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. **Next free item: 736,** given out by the discussion session, which numbers the decisions in merged pull requests' descriptions; done up to 713, and 715. **Still without a number:** those of 714, 718, 719, 722 and 723 |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/`, which the units still to come read |
| What every slice contract keeps; how a package is built; how units are run | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **Port #17's runs** | the branch `claude/p17-scratch`, never merged, under `scratch/p17/`, **as of about 15:00 UTC on 25 December.** What is later (the scripts of "Complete copy" and "Figures", `start.py`'s holds, `later.md`, the newer lines of `todo-p17.md`, and the units' `left.md`) is on Port #17's machine alone, under `/tmp/claude-0/s/429246476114/scratchpad`, `runs/` first. Port #16's are on `claude/p16-scratch`, the older ones on `claude/p15-scratch` and `claude/p14-scratch` |
| To take the runs over | Copy `scratch/p17/` to your scratchpad. With `sed`, in the `.json`, `.py`, `.md` and `.sh` files alike, replace the path `/tmp/claude-0/s/429246476114/scratchpad` by yours, the session `session_01RAN5eo6uRf2uHgmdezUQLw` in the trailer and the link by yours, and the trailer's first line by the one your own instructions give. The `.js` files are made anew: `start.py`, or `mk.py` of `workflows/`. The worktrees too, each from its branch; a unit not begun makes its own (`make: true`) |
| Its small programs, in `runs/` | `start.py`: starts a run, with `BASE` and `SAY` from the environment; `status.py`: who is at work (a row that has stood still for over an hour is an ended worker); `lands.py`: what each landing returned since last asked; `land.py <script> <unit> [from] [pr]` and `pieces-on.py`: a run of one unit that goes on; `stuck.sh`: tests that stand still. `merged.sh` is in `workflows/`: only after a unit's workflow has returned |
| The limit on whole checks | On this machine alone, `/root/.local/bin/pnpm`: at most two `pnpm check` at once, a third while 6 GB are free, by a lock (`flock`); everything else goes straight through. With more the memory ran out, and tests failed falsely or hung. A new container needs its like before the first run |
| After a restart of the container | the files stay and the workflows go on by themselves. A new container has none of it: only what is pushed |
| The checkers' findings on the docket's held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The discussion session | Arch #13, `session_01RAN5ek2GnpHxFtSSoXw2iB`, on this same account. Tell it that you have taken over; after that only results and stops, and when code is about to land and wants its fold. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
| The prompt for a session | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
