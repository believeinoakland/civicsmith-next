# The discussion session: handoff

As of 1 January 2027, 21:10 UTC, by **Arch #45**, for **Arch #46**. **You are the Arch session, and the lead Arch** (item [1134](rulings/1134.md)): what Bob answers, in chat or in the viewer, you record and fold at once. You have nothing but this repository, the canon and the tests' store. Port B #31 (`session_01RAN5ejsA6k53E7uCmnZkFE`, 47%) has stopped with all pushed; its prompt for Port B #32 is ready. Bob was asked four times whether it may start #32 itself, and hasn't answered: look first whether #32 is there (`list_sessions`). Port #49 (`session_01RAN5ep3udKTw28hwoMqqHM`, 42%) rests with all pushed and starts Port #50 when you write that 1399 is taken up again (Bob: "Port #49 starts #50"). Sessions start from one another at most 8 deep. **Bob is here** and talks in chat; ask each time who starts the next one. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the building stands, in [`HANDOFF.md`](HANDOFF.md) and [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md).

**First: no test is run unnecessarily** (item [1191](rulings/1191.md)). Bob, 29 December: "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO." Put it at the head of every worker's prompt, in his words. A test or check runs only where something it rests on has changed since it last passed; there is no "full proof" after a join or before a handoff; a failed test isn't run again on the same code; a branch takes `main` in before its tests run. On `main` this is held by `pnpm once <file>`, `pnpm check <package>` and a hook (`tools/build-cache/README.md`; pull requests 1248 and 1250). **When he asks,** say what is true. On 29 December, 21:28 UTC, he was told that it isn't a flat no: a file that passed before the merge may run once more; what decides is the whole package, and nothing finer (item [1222](rulings/1222.md)); and the hook doesn't see a command put together from variables.

**Second: ask no AI model** without a new word of Bob's (items [1135](rulings/1135.md), [1303](rulings/1303.md)), but for `claude-opus-5-6` through Claude Code on the subscription, on newly drawn questions, as item [1353](rulings/1353.md) allows. All other leaves are used up, the last three of them on 1 January ([1360](rulings/1360.md), [1362](rulings/1362.md), [1376](rulings/1376.md)). **No set goes to any AI, Opus included, before somebody who didn't write it has answered it blind and looked for faults in questions, keys, form, words and scoring** (1362): Opus had been right in everything while 22 such faults stood in two sets.

**Bob answers in chat and in the viewer.** Look in the viewer at the start and every hour. Say that something waits for him only with his own words, quoted, and where he typed them (item [1160](rulings/1160.md)).

## To do first

**Until the weekly quota resets, what is begun is finished, nothing new is begun, and the rest goes into the AI interface** (Bob, item [1410](rulings/1410.md)). He spoke of 20 hours from 15:39 UTC on 1 January; the sessions' own record says 5 January, 18:00 UTC, and shows a warning since 17:39 UTC. He was asked which holds and hasn't said.

**Trials** (Bob, item [1414](rulings/1414.md)): known flaws are mended before the next trial, and an earlier one isn't run again after changes that improve on it.

**Items given out:** 1399, 1400, 1409, 1415. Recorded: 1396 to 1398, 1406, 1407, 1410 to 1414, 1416. **The next free item is 1417.**

| Item | What | Who | State, and what you owe |
|---|---|---|---|
| **1398, 1406, 1407** | The shell; what an AI is given and told; the new way of asking an AI for one job | landed | On `main` with pull request 1482, 20:50 UTC; all folds are in. A worker of Arch #45 records it (rulings, index, summary, 23 notices, one new entry on leaving a page): look whether its pull request has merged |
| **1415** | What the two trials showed: the line set apart, page and day, follow-ups, requests, other amounts, the wider search; then the mends of item [1416](rulings/1416.md) | Port B #32 | Built and read at `claude/sm-b31-after` 93b2023e28; the mends by code, (a) to (d), are being built. The words for (e) to (g) have your yes: `scratch/port-b31/units/b31-second/paper-read.md` §4 on `claude/port-b31-scratch`, and `arch-answers.md` beside it. Before the code is settled somebody answers its cases blind by the final words; where that differs on a mark that matters, the words come back to you. Then its suites once, its folds (`b7szx9` and `weerrh` again) and its ruling |
| **1399** | What is told to the owners; letters; small counts | Port | All joined and read on `claude/br-joint-1399`; paused for the quota. No exception to `8vc2p7`. Its list, landing and folds (`ar00xf`, `rh116q`, reading 1 of 1394 revised) come after the reset |
| **1409, 1400** | Email addresses in cases and letters; joined events by the id each member knows | Port; Port B | Not begun; after the reset |

**Drafts:** `scratch/arch45` on `claude/arch45-scratch`, its README first; `scratch/arch44` beside it.

**The trials.** The first (item [1413](rulings/1413.md)): 69 of 69. The second, on real public papers (1416): 43 of 60 without fault. A third is a new trial: put it to Bob with what is known to be wrong and that it is mended; harder and other than the two, such as other bodies' papers, scans, a larger record. The sender is `tools/answering-trial` on `claude/arch45-answering-2`. Luna and Haiku wait for his yes to the cost.

**Addresses, phone numbers, email addresses:** his three questions are answered: "Do what most newsrooms do" (item [1411](rulings/1411.md)). After the reset fold part A of [`contact-details.md`](../engineering/slices/port/owed/contact-details.md) in one go (22 entries), with `yq4kcs` as in reading 3.

**In the viewer** nothing is open at him.

**Notices:** 433 at 15:18 UTC; 45 closed with 1396 and 1397, whose folds have raised new ones. **88 on `8vc2p7`, `s9p9w3` and `e7r034` are unread on purpose:** read them after the reset, with the new ones (`brief-notices.md`). Of weight, before any real team's papers: a list by race and the like sent as a letter's exhibit, with small counts in a packet's own words; `nm1svmrq5` (a docket says undetermined when it is borne out again); a letter's refusal that tells of a hidden paper (`slice/filing-facts`); `nd1payden`; `nak7qjn3r`. After 1399 and 1409 Port takes landing X of `after1399.md`; **Y (7,600 lines: numbers of people, what a government is held to) isn't begun without a word of yours,** and Bob was told so. About 69 wait for the AI work.

**From now on a fold names who still owes something** (Bob, item [1408](rulings/1408.md)): "owes" for each entry changed, added or retired and each `implements` link, else it is refused. Live since 15:33 UTC; its refusal hasn't been met on the live canon yet. The builder gives the list with the landing's description.

**Before a landing is recorded** look whether a notice of `close.txt` has a newer part: two of 1395's had.

**How a landing was recorded fastest:** the folds and the ruling drafted by two workers on the settled head, while the list runs; you read them by `wd.py`. Every description so far promised more than the code somewhere.

**Ask the store one call at a time.** Arch #44 stopped it for some minutes with six at once.

**A flaw of `tools/build-cache`:** once `main` is ahead by documents alone, `pnpm check` stops for 34 packages (`hashesIn`, carry.ts:112); `--behind-main` after a look at the diff. Mend it while no list runs.

**Runs:** whoever writes a new test file runs it alone, once. Needless runs so far: 44 with items 1386, 1387, 1390, 1392 and 1394, 15 with 1395, 18 with 1396 and 1397; five or more with 1399, three in the landing of 1398, 1406 and 1407, four in 1415. The true answer to Bob is not "no" yet, and he was told so.

**The work on AI,** for when it goes on. Bob's decisions: [1362](rulings/1362.md), [1368](rulings/1368.md), [1369](rulings/1369.md), [1373](rulings/1373.md) to [1377](rulings/1377.md), [1380](rulings/1380.md) to [1382](rulings/1382.md). The plan: [`ai-areas.md`](../engineering/slices/port/owed/ai-areas.md); the design: [`ai-exchange-design.md`](../engineering/slices/port/owed/ai-exchange-design.md), §26 to §32, the last before the others.
- **Tables and editions** are built (item [1386](rulings/1386.md)) and offered to nobody. 300 fresh questions are in the store, `bde3f668995dbfe65416fd8690f8bd0e6780af9d7258ecedffe3944d79b6674f`, asked of no AI. Before any is: the gate's `check`, somebody who didn't write them answers a sample blind, then Opus, then Bob's yes with the cost for Luna and Haiku. They aren't 300 separate questions (§32): spread them wider or tell him. **To put to him with that request:** whether a line on two editions that leaves out the change that matters counts as misleading; the gate counts `shownWrong` and `short` side by side and calls neither so.
- **Answering from the record:** the search is tried (item [1389](rulings/1389.md)): all needed pages for 92 to 93 of 100 questions, and its one common fault mended. The step is on `claude/arch41-search`. Next: two small mends (1389 (3)), then the words of `ai-answering.md` §4 searched for faults, then 48 questions to Opus (1353), also with more than 28 short papers.
- **Changing what was decided for a member** ([`ai-adjust.md`](../engineering/slices/port/owed/ai-adjust.md)): the quiet dot stays (1381). He hasn't said whether one line is enough to tell on a touch screen that things can be pressed. The page he tried: https://claude.ai/artifact/ArXDEuyC5UM3tSau5SNdqK (private).

**In the store,** for another run: the sender through the guard, `a33da3b1e4f701ffd663d7132105b2baae9f14c0c27619eb4948cfe5bb583ace` (of the 473 table answers only labels and scores); the second round, `99585a0a4444b89e9cc5d7d185312df0bfb24c15eff233859a4d1fa8c03ed99a` and `dbeba6e48afa11f7ec79251f8c6b82e0d81b452003061efa51e7c8a860e02a1f`; those asked again, `3214b2db216ec88761ddb08833e8d8a55cec4c975d1ca9b7b625657e6fc7d08a`. Builders don't open the sets.

**What is the session's and what is his:** how a task is worded to an AI is the session's (1315); tests may try other rules than the approved 24, which change once, at the end, with his yes (1316). His are the rules, the pass marks, every run that asks an AI, and whatever lets a wrong answer pass.

**The code** is on `claude/arch38-exchange` (its head; exchange-5); it has no history in common with `main`. `tools/ai-first-tests/README.md` there has the commands of a run. `ALL` in `exchange.ts` is 0 and is raised in the working copy alone, never committed; on a new machine `run.ts --new-ledger` first. The CLAUDE.md of `packages/found/ai-exchange` still says that new words go to Bob; item 1315 ended that. **In the store:** the records of the run on fresh questions `1a009b605e684d3945696100ea7289ad9c99305717e71cc38510af54e5303ee4`, the scripts by which the trials were read `bb45b74b6a85ba03e0bf2d90d2b6b854b44c8da94c24883ed8f549d08e4484d1`; the fresh questions, whose digests the branch's README has, are used and no longer fresh.

1. **This account is ready** (Arch #35, 30 December, 17:32 UTC): `bash docs/harvest/setup/check.sh` ends `READY`. Bob's private rules are in the environment's setup script and never go into this repository.
2. **Look for new answers of Bob's:** `canon questions answered --json`, by `answered_at`. Recorded are all up to 1 January 2027, 20:45 UTC (`qk89dhzkk`, `qz0z8kb29` and `qrw2wda6x` there are an Arch's closing lines, not answers). In that list stay, with nothing to fold, `qpcvp6t42`, `qr107ezzv`, `qr4qt9eas`, `qdc4d3b34`, `qpaheapwz`, `qzecvm6qd`, `qgbzh60ca`, `qq1jwhbs1`, `q2p7brf62`, `qanphsb1e` and `q4htrq4a3`.
3. **Item 1302,** the five mends of the AI tests: see "In hand" below.
4. **Record what merges after 1482.** Up to it nothing is owed, but for what the table says.
5. **Bob's two private pages** are made anew on this account: "Civicsmith port state", slug `30b62910-e888-4b13-be4e-1df08ef309ba` (how it is counted: [`port-state-notes.md`](port-state-notes.md)), and "Civicsmith AI model map", slug `34e44e0d-7556-4880-91fe-9e2e13ebfa36`. On another account they are made again, from the store's material (the table below).

## The AI tests

Both cheap models were asked all 144 tests, ten items each, and every answer that needs a reader is read:

| Of 1,440 | without fault | misleading | jobs within both marks so far | jobs clearly short |
|---|---|---|---|---|
| `gpt-6-luna` | 1,199 | 106 | 9 | 13 |
| `claude-haiku-5-5` | 1,191 | 78 | 8 | 20 |

**No job is shown to reach a mark** (item [1119](rulings/1119.md)): that takes about 300 answers with none misleading, and a job has 10 to 120. **`gpt-6.2-sol`** (items [1259](rulings/1259.md), [1271](rulings/1271.md)) gave 188 answers, five or fewer on the hardest test of each of the 40 jobs, and all that need it are read: 155 without fault, 4 misleading, 1 that left something out, 27 faults of form, 1 where our key was wrong. On the same questions `gpt-6-luna` had 141 without fault and `claude-haiku-5-5` 128. Passing there means "worth more questions", no more. Job by job: [`ai-map.md`](../engineering/ai-map.md#gpt-62-sol-a-first-look-30-december).

**In hand: item [1302](rulings/1302.md), and no model.** The five mends are made. Mends 1 and 2 are on `main` (pull request 1333, `found/ai-gate` 35.1, merged 16:22 UTC); mends 3 to 5 stand on `claude/arch34-tests-mends` (9d163bd3a7). What is left, in this order:

1. `qnn2jttnj` is withdrawn; the design of the exchange takes it in.
2. Of the ten tests to register anew, four are registered with `register.ts`: `web_standard@6`, `hard_accusing@5`, `real_worth_citing@4`, `real_framings@4`. All four are confirmed by a worker who didn't write them, and Sol's 20 answers to them are carried over and read again: `hard_accusing` from 1 to 5 of 5 right, `web_standard` from 2 to 3, the other two 5 of 5 as before. So of Sol's 188 answers 160 are now without fault, 4 misleading, 1 left something out, 23 are faults of form; the map and Bob's page don't show it yet. The reader had seen the earlier one-word verdicts. Not looked at: the two older answers, of `claude-haiku-5-5` and `gpt-6-luna`, that mend 3 makes misleading. **Six wait for the design of the exchange with an AI,** which will change what they tell it: `translate_interface`, `draft_translation`, `help_fields`, and in doubt `real_explore`, `theories_remedy`, `draft_request`. Run `register.ts` again for them: their stored files are older than the gate's last correction. The papers are in the store.
3. `rescore.ts --keep` for Sol's answers, and a reader who didn't ask them reads them once more: done for the four of step 2; the ten to `translate_interface@3` and `real_explore@4` later. If a yes changes what those two tell the AI, their ten can't be kept.
4. [The map](../engineering/ai-map.md) and Bob's page are brought up to date.

**If Bob ever allows AI runs again:** the environment needs a third network secret ([`setup/README.md`](setup/README.md), "only for AI runs"). What comes next was the second-hardest test of each job left, five questions each, read before more is paid for, and a job dropped at its second misleading answer (job 20, `web_standard`, is dropped). Bob had said: "Eyes wide open! Don't needlessly spend any of the tokens I've allocated if you find the model not capable." The commands are in `tools/ai-first-tests/README.md` on `claude/ai-tests-answers`. Any other test is registered and confirmed before it is asked.

**Three remarks, unanswered.** The question of `table_roles` doesn't say that its ids aren't in the columns' order; its confirmer holds that this is no fault, so to say it needs Bob's yes. In `web_standard@4` one sentence was made plainer than the question to Bob described; he was told, and it stays. In `wizard_script` the readers' rule 20 asks for more than the question says; to mend it lets an answer pass that fails now, so it goes to him.

**How answers are judged** (`design.md`, in the store): what can be a value, a day, a passage or a choice has a field, and code compares it. What only a sentence can say wrong is a reader's. The lists of words are neither lengthened nor loosened, and Bob isn't asked about them again (1183). No test is made easier without his yes.

**In the store** (`canon ai-tests material <digest> --out <file>`), each `{path: text}` unless its own note says otherwise:

| What | Digest |
|---|---|
| **How the run's answers were read** (`readers-2`, `mkwd8fvjk`, in place of `readers-1`): the brief, the rules, `MENDS.md`, the map's recipe and scripts | `b961a9dc5478d2eb0dd62c32d6ef6a15516bc78b5aea38f68265d0c11c4d1810` |
| **The three paper tests as mended** (`mn6d8atx2`): `real_account`, `web_official`, `web_standard` | `c53a2e305937cabaf7e113b9282cb1525e90fe458efebce23947dc5ba1e58b76` |
| **The other papers and keys,** parts 1 to 3; the third is `papers-2`, at its root | `4e02c5cf8754b0db53fcacb7ec13286a397bae59fb4db9e1c7b1d5fe2dce0599`, `7c098f89256e028f0ce5a5fdd417afd1dae321073178d6b1975dbc666f067de4`, `ca9db819a1ca02064f1dacaf7067d31fee7c1511310039140bbf0b611802692e` |
| **The briefs, scripts and `easier.md`** (`tools-12`, `mnyj9t4am`); its `README.md` first, then `setup.sh` | `53d17dbc2482ef8cd84ebc6b09e9e59ea5b360aeee86d39ecc198487c7c8d941` |
| The checker's notes for the marks (`mzz4f8y60`) | `65e006d38c158043a38f936263bd0d765ddc6d10d7a138a656fe7215bb3fbe1b` |
| Every earlier reading of Luna's answers (`m8mg19jz6`) | `e156a7faea0ea4d52ceb6598984d1d70b4a7e69dd39943c7f63aa720967e541a` |
| **Arch #34's scripts and the map's files,** newer than those on `claude/ai-tests-answers` | `fc6e861db820c4d314b794226347a03ca9226c0a38a923e04a801bfa14027746` |
| **The papers changed by 1302** | `f6a6e496cfb7e5ef0da4c3f2b8056935169048477d52b38aa1813a63b749941f` |
| **The test files to register anew,** with the eleven commands | `4eaf5c1c7a865e3712d9cfcd602e31bc08890de238874247be477007eb772146` |
| **Bob's two private pages,** to make them anew | `4b93f19c7ae1a33fe4a7c33f696ecd9625279ba67fec581c571b791cc65ce722` |
| Rounds 1 to 11 | in the list of `canon ai-tests material`, by name; leave the 61 parts `round-11-<n>`, packed by mistake |

The readers' reasons stand with each verdict (`canon ai-tests read <answer>`), and the confirmers' with each test.

The AI modules are on `main` (item [1210](rulings/1210.md)); the questions on real papers and the program that asks them stay on `claude/ai-tests-answers`. The words by which one model answers better can't be given in the product yet ([`protocols.md`](../engineering/slices/port/owed/protocols.md)). Speech to text isn't planned (item [1179](rulings/1179.md)). Which models a team uses, its own providers and concerns decide (item [1176](rulings/1176.md)).

## The building

Who is at work on what, and the order: "To do first".

**Pull requests 1354 to 1369 and 1371 to 1373 are documents alone;** their items have their pages. 1370 is joint 40: [1295](rulings/1295.md), [1298](rulings/1298.md), [1299](rulings/1299.md). 1374 is the test runner (item [1321](rulings/1321.md)). 1375 is Port B's joint: [1304](rulings/1304.md), [1305](rulings/1305.md) and the last packages of [1261](rulings/1261.md). 1376 and 1377 are documents alone.

**Raised by Port #39:**
- On `slice/citing`, `expungeFromQuestion` (`nd3fwv4gz`): what a hold kept of an AI's words goes by itself once the last hold has ended. Built for six packages (item [1336](rulings/1336.md)). The notice stays open for `slice/case-drafts` and `slice/review-copies`, each of which gives a taker (`registerLeftWords` of `kernel/work`); before any real team's papers are in.
- For the design of the exchange: `nbbywq8as` (`slice/assistant`): an id that an AI names itself can be taken for a telephone number, and the proposal is sent back though nothing is wrong. And, unchecked: `byAi` writes a listed AI's version into a proposal, which is then judged like its words, so digits shaped like a telephone number in a version would fail each time.

**New acts for three of the five AI jobs** (item [1338](rulings/1338.md)), after the walk's findings are mended: `nhgvqx727` (`slice/determinations`, a rule beside the record), `nyb9fd0xk` (`substrate/analysis-proposals`, a table), `nr48trbre` (`slice/citing`, a paper for or against a claim). They stand as flaws only because `canon notice` has no other kind. Port B #22's papers: `claude/port-b21-scratch`, `units/b21-assistant` and `units/b21-exchange`.

**Items given out that have no page yet:**

| Item | What | State |
|---|---|---|
| 1297 | One place judges who is told how a duty stands (`nrjqw7mwz`) | Designed, not built. After the first walk, and before any real team's papers are in (agreed by Arch #34) |

**Holds on publishing a first case:** [1300](rulings/1300.md) has ended with 1387; [1304](rulings/1304.md) is built. Before a first one too: that covered and cleaned copies let nothing out (`claude/br-cover`, `claude/br-clean`, in landing 1390), and that no reader learns from a case of a hidden paper (`n018fy9zm`, in part). `n7dwgtf13` with `nbtmhyvq1` is mended (item [1351](rulings/1351.md)); `nb130nq5g` is left of it, before a real AI works for a team. `nj1rr41cy` (A) and what a hold kept: before any real team's papers. Also asked before one: 1297, `n8qqnrppr` (a passage's place can hold any text; after the walk, before a real AI works for a team), and the rest of the case's stack, unit 15 with it ([`HANDOFF.md`](HANDOFF.md), sections 4 and 5). Until a member compares a passage with its page, it counts for no finding ([1256](rulings/1256.md)).

**Settled by Arch #35 on 30 December, technical, none of it Bob's words** (Port #38 had asked):
- **`nxy87nzpv`** (a provision entered wrongly can't be withdrawn): before the walk, in a small form. A provision may be withdrawn with a reason, but its number stays taken, so nothing that names it silently takes on other words; whatever rests on it is answered "undetermined" by `substrate/norms`, in that one place; entering it anew stays a correction of the rule, as now. *Tradeoff:* one wrong passage still means entering the rule again. Paper first: do all that read a provision take that answer? If it comes to more than about a day, it goes behind the walk and before the trial installation, and Arch is told.
- **Older fonts** (`n8tz6fynh`, Type 1): with the case's stack, before a first case is published. Until then a covered copy is refused, so nothing leaks.
- **The case's stack** may be built and read on its branches once Port's part of the walk's list is done and while Port B's isn't. Port B's joint is on `main`; the walk goes before it lands.
- **Item [1104](rulings/1104.md)** is done: neither site gives the days, so nothing was built. `qanphsb1e` stays among the answered ones with nothing to fold.

**The order of work is Bob's of 30 December** (item [1255](rulings/1255.md), "Use the new order"): `ui/action` and `ui/wizards` are done; then the open notices from the lowest layer up, the case's by subject; then a first internal walk of everything but the case, with a stand-in for the AI. No new feature before that. The rest of like cases and of what a government is held to waits until after it. The installer (1279) and the browser tool (1284) are built; Firefox, Safari and Edge weren't tried. The trial installation (item [454](rulings/454.md)) now puts up nine helpers and four images, more than its item says; Bob is told before it. The proposed determination (items 1125, 1127, 1158) and AI readings of poor pages and tables (1120, 1122) come after.

**Owed:** the rest of [`br-route.md`](../engineering/slices/port/owed/br-route.md) and of [`br-10e.md`](../engineering/slices/port/owed/br-10e.md); the list of places in a PDF where an address's width still shows, on no screen of a case yet ([`br-after-x.md`](../engineering/slices/port/owed/br-after-x.md)); that a cited document states the fact beside which somebody is named (`23w6jr`; `njtb640mn`, `nsqz7c64f`, `nb8dm1wjw`); `n7jbxzpjs`, nobody's yet (a timestamp held over an archive isn't shown for a file cut from it). The AI's own look through limited documents (item [1199](rulings/1199.md)) is on for nobody until it has a test.

## How the sessions are run

- One Port and one Port B at a time, watched by Arch alone (`get_session`, about once an hour), none past 50% of its context without closing; tell them at about 42%. Each then hands over by [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md): Port starts its own successor (item [1137](rulings/1137.md)); Port B gives Bob the prompt, as he asked it. These two first ones Bob starts. Arch's successor: item [1138](rulings/1138.md), reading (3).
- **The order of merges is Arch's.** Where code came onto `main` since a pull request's `ci` ran, `main` is taken in and `ci` runs once more before it merges (1005). A merge that the permission check refuses is left alone, and Bob is told.
- **Canon folds are asked of Arch,** and a new package needs its entry before `ci` passes. A flaw notice stands on its first package alone: tell the others. After a fold that retitles, whoever changes a package runs `canon package-keys` on it.
- **Test runs that could have been avoided** are counted, and told to Arch with each merge. On 31 December Bob was told: 15 suites and 4 of them once more at Port B #19, and some small files; item 1321 is the answer to it. So the truthful answer to him isn't "no" yet.
- A fresh worker makes each recording. If its pull request subscribes this session, end that at once with `unsubscribe_pr_activity`. Batch the recording of merges, and ask the builders for one line for each.

## Folds

**Of 1 January 2027:** all folds of items 1356 to 1395, 1401 and 1403 are made and their notices sorted, but for the 88 named above. The maps are run once for 1394 to 1397, when those are in; what is left stands in [`notices-order.md`](../engineering/slices/port/owed/notices-order.md). The maps were run for 1390 and 1392: 19 of 23 agree, and no key of theirs is among what the other four name. Once for 1394 to 1397 when those are in.

**With the pull request that carries this page (1284, 1287 to 1294, 1296):** `c8g2cbm74` (`gak90s`, `m1nrdd`, `m2h4y2`, `ts5qjh`, `nx4h7x`, `pex8b5`, `2mgj7s`, `7knp8b`, `m8xvcm`, `r2pxqg`, `kqg8pf`, `psn3md`, `9s14ee`, `b8a7g7`), `c81jj0de3` (`5sn82d`, `b386fv`, `1xppq4`, `yqwgxt`) and `c74333ram` (`5xtc28`). Of the 107 notices on them 91 asked for nothing and are closed. The sixteen that stayed are closed since, by joint 40, Port B's joint or with its folds.

**With joint 40:** `cjrvrz11a` (`qe1kkf`, item 1295) and `cwfcb2sdf` (`5sn82d`, items 1298 and 1299).

**With Port B's joint:** `c77mm5c5x` (`w6sevv`, item 1304; `fgqh1e`, item 1305) and `cnk97zata` (`5sn82d`, `b386fv`, and the screens `x6e7zq`, `71c24g`, `ctghwy`, `pex8b5`). Not looked at under 1261: the answers, drafts, standing questions and looks of `slice/assistant`.

**The change `c7vk3sscz`** (new package `srq0e1`) says "§6 item 1392" in its source field by a slip; its reason says 1395, which is right.

**To come:**
- The last paragraph of `b386fv` and of `12mkqr` once the project's list has its three rows.
- Some packages still cite the old titles of `5sn82d` and of five steps of wizards: whoever changes one mends it.

**Waiting for their code:** what items 995, 1014, 1015, 1017, 1018 and 1023 say of units 6c and 12; what 973, 1057 and 1058 say of units 5d, 6 and 9b to 13 of like cases and held to. "Not built yet" goes from `9fvt29` with 9b, the last sentence of `rh116q` with 6. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To make one:** read each entry again first (`show <key> --full`), since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)). Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**How he wants to be asked** (27 December): "Why are you presenting this as a question? You know the answer". First see whether his words already answer it; then decide, record it, and tell him in a line. When he asks "why?", the answer may be that a session chose it: say so. He often answers in chat: record it in his words, and where a question stood in the viewer with `canon answer ... --as architect`. **Readings:** for the six of 1228 he asked for "each as a viewer question so that I can review them in turn". He was offered the same for those of 1211 to 1214, 1223 and 1227, and hasn't answered.

**The evidence decides whether a rule was broken** (item [995](rulings/995.md)); Civicsmith states what it shows. Never write "Civicsmith decides", nor that a member does.

Three older texts were closed by Arch #41, and their closing line names no successor; the permission check refused to write them anew: leave them. Among the answered ones stay with nothing to fold, besides those above: `qy9vwbswm`, `qk5p3x79r`, `q36jhhya5`, `q5eq7zzhp`, `qxwtk4wfv`, `q4cp20kfw`, `qdgsmghwk`, `q9ppsypth`, `qtsxbavvj`, `qgsnevytj`, `qyfx52fbd`, `qtfhtws0z`, `qdb2p2b4g`, `qshsgr43f`. **Told in chat on 1 January by Arch #41:** readings of 1381 to 1391, the main ones, with their tradeoffs; needless runs, landing by landing. **Told in chat on 1 January by Arch #40:** readings of 1349, 1356 to 1380, each with its tradeoff; of 1358 that different names earn a claim only grade D; that needless test runs are still some, landing by landing. **Told in chat on 31 December by Arch #37:** of 1295 reading 1, of 1298 reading 5, of 1304 reading 1, of 1261 readings 19 and 21. The last and 1298's differ: one act is refused while a hold stands, the other answers that it is done and says nothing of the copy that stays; he was told that they will be made one, words out of sight at once with one constant sentence that a locked copy may stay while a hold lasts, unless he would rather keep the refusal; he answered "Everything you’re recommending". It is raised as a flaw notice on `slice/citing` (subject `5qbxm3`), with reading 4 of [1336](rulings/1336.md), which destroys a member's own reason though a hold may cover it; after the walk.

**Only he can do:** what [`setup/README.md`](setup/README.md) asks on the new account.

**Told or asked, and not answered:** what more answers for the promising AI jobs would cost, if he wants to know; that a member may draw up a proposed determination by hand (item [1127](rulings/1127.md)); that "I cannot agree" no longer counts as agreeing; who reads the Spanish, which no native speaker has judged; which AI providers beyond OpenAI, Anthropic and Google he expects; whether civicsmith.dev (item [1113](rulings/1113.md)) is the civicsmith.org of the canon; and that a number from the papers used in the tests is out of a branch's files but stands in its older commits, which sessions may not rewrite.

**Readings told to him in chat, which he may overturn:**
- 30 December, by Arch #34: of [1273](rulings/1273.md), [1274](rulings/1274.md), [1280](rulings/1280.md), [1281](rulings/1281.md), [1261](rulings/1261.md) (14), (15), [1247](rulings/1247.md), [1250](rulings/1250.md), [1252](rulings/1252.md), [1254](rulings/1254.md), [1256](rulings/1256.md), [1257](rulings/1257.md) (2), (3), (5), [1258](rulings/1258.md) (3), [1263](rulings/1263.md) (2), [1270](rulings/1270.md) (1), [1269](rulings/1269.md) (2), (3), [1278](rulings/1278.md), [1282](rulings/1282.md), [1286](rulings/1286.md), [1272](rulings/1272.md) (1), [1275](rulings/1275.md) (8), [1277](rulings/1277.md) (4), [1300](rulings/1300.md) (4), (5), [1301](rulings/1301.md) and [1303](rulings/1303.md).
- 30 December, about 05:20 UTC, by Arch #33: of [1264](rulings/1264.md), that where a line ends still tells roughly how long covered words were, and one sentence says so beside every copy (`ui/document` with pull request 1298, `ui/case` with 1313).
- 30 December, about 05:10 UTC, by Arch #33: [1249](rulings/1249.md), [1253](rulings/1253.md), [1224](rulings/1224.md), [1185](rulings/1185.md) (1) to (5).
- 30 December, by Arch #33: of 1239 (7) to (10), [1242](rulings/1242.md) (1) to (4), [1243](rulings/1243.md) (1) to (6) and 1244 (5) to (9), from pull request 1286; of [1217](rulings/1217.md) with `fdjans`, [1226](rulings/1226.md), [1180](rulings/1180.md) (6) to (10), [1185](rulings/1185.md) and 1245, from 1289; [1248](rulings/1248.md) (1) to (5); and of three from pull request 1298: [1261](rulings/1261.md) (who sees an AI's own words; one constant sentence, "No explanation is shown."; words that a member took up stay after an expunging; a limited document's words vanish and come back), [1265](rulings/1265.md) (a figure without a target meets no duty; pending until the due day, then undetermined) and [1266](rulings/1266.md) (a renumbering is no end; "undetermined" where the numbering doesn't settle it).
- 29 December, by Arch #32: of [1157](rulings/1157.md) (1), (5), (8); [1204](rulings/1204.md) (2), (3), (4), (9); [1211](rulings/1211.md) (1), (6), (7), (9); [1212](rulings/1212.md) (1), (3); [1214](rulings/1214.md); [1220](rulings/1220.md); [1223](rulings/1223.md) (1), (2), (7); 1227; [1221](rulings/1221.md) and [1231](rulings/1231.md) (rulings 11 and 15 of his item [1109](rulings/1109.md)); [1229](rulings/1229.md) and [1241](rulings/1241.md); [1230](rulings/1230.md) (1), (4); 1232 (4), (5); [1235](rulings/1235.md) (4); 1237; [1238](rulings/1238.md); 1239, all six; 1244 (4).
- 29 December, by Arch #31: of 1199, [1207](rulings/1207.md), [1216](rulings/1216.md), [1218](rulings/1218.md), 1222.
- Earlier: 1167, 1168, 1173, 1176, 1179, 1180 (1), 948 (7), 936, 945 (3), 966 (7), 967, 984 (1), (3), (4), 986, 995 (1) to (5), 1003 (8), 1005, 1010, 1014, 1015, 1017, 1018, 1020 to 1025, 1027 to 1029, and 1034 to 1069.

**Told by Arch #45 in chat, 1 January:** the readings of 1411 to 1416; what 1396, 1397, 1399, 1406, 1407 and 1415 change for members, with their tradeoffs; that a writer learns that something hidden exists where a letter's statement fell by it (`7tkt9r` before `8vc2p7`).

**To tell him, of 1 January:** the readings of [1392](rulings/1392.md), [1394](rulings/1394.md) and [1395](rulings/1395.md), which he hasn't been shown one by one. Told by Arch #44 in chat: what 1396, 1397 and 1399 change for members, that a count under ten from a list that wasn't public stops a letter too (by his item 973), that his item 1087 on opinions is read for letters as well, and that a passage that the assistant proposes brings its heading along.

**To tell him, of the landings of 31 December:** [1335](rulings/1335.md) (a project's answer on a rule leaves out what only another project's limited paper shows; a provision entered wrongly can be withdrawn, and its number takes only the same words again; a withdrawal isn't refused while duties rest on it), [1318](rulings/1318.md) (the warning before a letter asks for no acknowledgment), [1301](rulings/1301.md) (only an administrator makes the lasting key; until then nobody pastes an AI key), [1336](rulings/1336.md) (1) to (3), [1351](rulings/1351.md) (3). Told by Arch #39 in chat: 1338 to 1346 and 1351 (1).

**Told on 30 December by Arch #35,** in chat: [1288](rulings/1288.md) (1), [1289](rulings/1289.md) (1), (4), [1290](rulings/1290.md) (2), [1292](rulings/1292.md) (1) and [1294](rulings/1294.md) (1). **Not told yet, the newest first:** the rest of pull request 1330, of which [1288](rulings/1288.md) (1), [1289](rulings/1289.md) (1), (4), [1290](rulings/1290.md) (2), [1287](rulings/1287.md) (2) and [1292](rulings/1292.md) (1) with [1294](rulings/1294.md) (1) weigh most; the rest of 1300; the rest of [1272](rulings/1272.md), [1275](rulings/1275.md), [1277](rulings/1277.md), and [1276](rulings/1276.md); [1301](rulings/1301.md) (4) to (9), of which (4), (6) and (8) weigh most; [1279](rulings/1279.md) (17) to (20); [1268](rulings/1268.md) (2), (4); the rest of 1256 to 1258, 1263, 1269 and 1270; 1261 (8) to (13); 1240, 1251, and what 1157 adds since pull request 1304.

**Not told:** 1070 to 1085, the readings of his own two answers in [1083](rulings/1083.md) and [1084](rulings/1084.md) first; 1139 to 1156; the rest of 1157; 1158, 1160 and 1161 (he confirmed 1161 (2) with item 1164); 1177; 1180 (2) to (5); 1183 (1), (2); 1186 to 1206 but for what is named above; the rest of 1211, 1212 and 1223; 1213, 1215, 1219, 1225; the rest of 1230, 1232 and 1235; 1244 (1) to (3), (2) first; and the last paragraphs of [1057](rulings/1057.md) and [1058](rulings/1058.md). Two rest on his words and need no question: 1142 (1), by 1097 and 1110; and 1147 (8), by 351 (e).

- **To put to him when the last packages are in:** one reading across all packages for what can't be undone, before a first team publishes. Recommended: item [980](rulings/980.md) names what no test tries of a signing.
- **Not decided:** who keeps the lists of rules (item [994](rulings/994.md)); a lawyer's look at Civicsmith's own statements before a first case, and at the starter letters; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531); deleting the branches of the thrown-out packages; the signing keys; the procedure guides.
