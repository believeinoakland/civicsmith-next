# The discussion session: handoff

As of 29 December 2026, 14:45 UTC, for **Arch #30**, from Arch #29 (`session_012hdw2TT9guz44JDvf3LkAk`), which has stopped. **You are the Arch session, and the lead Arch** (item [1134](rulings/1134.md)): what Bob answers, in chat or in the viewer, you record and fold at once, so that its notices go out. Written for a session that has nothing but this repository, the canon, the tests' store and Bob's private rules. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the building stands, in [`HANDOFF.md`](HANDOFF.md) (the main chain, "Port") and [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) (repairs and plans, "Port B").

**Bob is back, and answers in chat and in the viewer** (since 13:45 UTC on 29 December). No session stops for a question all the same (item [1138](rulings/1138.md)): it goes into the viewer, and the work goes on. **Say that something waits for him only with his own words, quoted, and where he typed them** (item [1160](rulings/1160.md)): "I did not say that. You're improperly attributing something to me." And look at what the record and the code hold before you tell him what follows from an answer.

**First: ask no AI model** (item [1135](rulings/1135.md)), of any provider. His words: "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected." It holds for `model.ts`, `trial.ts`, `run.ts` and `scans.ts` with a real AI. Stand-ins and hand-written answers go on. When all is debugged, tell him; that a run then waits for his answer is that item's reading 4.

**Where the debugging stands.** Everything is joined on `claude/ai-tests-joined`, at version 32.1 of the gate (not on `claude/ai-first-tests`, which still has 31.1: bring it there once a whole round is clean). What changed, round by round: `tools/ai-first-tests/audit/changed-32.1.md` on that branch. Nothing of 31.1 or 32.1 is registered. Serious faults that fresh readers found, all mended:

| Round | In the 144 tests | In the programs that ask | In the AI modules (gate, tester, agent) |
|---|---|---|---|
| 1, 2, 3 | 122 faults in 75 tests; 17 tests; 5 tests | 19; not read; 12 | with the rest |
| 4, 5, 6, 7 | 5, 4, 1 and 2 tests | 2; not read; not read; none | not read apart; 3; 1; 1 |
| 8 | none | none | 2: an answer out of room, and an account's limit by the minute, read wrongly |
| 9 | none | none | 2: a busy answer in a list charged at the most, and four askings over an account's limit ending a test |

**The tests and the programs have been clean twice, the modules never,** and there nearly all lies in how a provider's refusal is read. So `fleet/ai-tester/test/provider-errors.ts` holds 119 of them now (38 worded from memory); the old code misread 34. After round 9's last mends: the good stand-in passes 1,440 of 1,440 items, the poor one none; Luna's stored answers score as before; all 25 parts of model-checks, guard-checks, store-checks, checks and the 20 test files of the three packages pass.

**What is done next, in this order:**

1. **Round 10, a whole round,** by `tools-10` (below), whose `README.md` comes first: `setup.sh` lays all out in 73 seconds, `next-round.sh 10` deals the lists and makes the checkout; then ten readers at once: R1 to R4, F1 to F3, M, M2, P. About 20 minutes. If nothing serious is found, the debugging is done. Else mend and go round again. Serious is a likely right answer that fails, or a likely wrong one that passes and that no reader's line names; in modules and programs, what is likely in a real run or costs money or answers.
2. **The store counts an item once:** commit `8f3139ccb` on the joined branch touches `tools/canon` alone, with migration 0006. Cherry-pick it to a branch from `main`, pull request; then, from `main`, in `tools/canon`, the account of item [97](rulings/097.md): `npx wrangler d1 execute civicsmith-canon --remote --file migrations/0006-ai-items-once.sql`, then `npx wrangler deploy` (both with `CLOUDFLARE_API_TOKEN=placeholder WRANGLER_SEND_METRICS=false`), and look with `canon ai-tests status`. It was tried on SQLite here and not on D1; make a copy of the store's tables first. It makes one view and one index anew and touches no answer.
3. **Tell Bob the result.** He was asked in chat on 29 December, 14:30 UTC, and hasn't answered: "Once a whole round finds nothing serious, may I start that run without asking you again, within those limits?" (entering the corrected tests in the store, then Luna and Haiku all 144, for the $8 and $7 of item [1133](rulings/1133.md); the cost reckoned anew and told him first). Ask no model before he has. Put to him then, or in the viewer: the mends of `easier.md` that item [1183](rulings/1183.md) doesn't settle; whether the mends of `fleet/agent` and `fleet/ai-tester` may go to `main` (flaws stand on `main` until then; look first whether his words already settle it: known flaws are mended at once, items 531 and 533); that `gpt-6-luna` has to be asked all 144 again; who reads the Spanish; what a member sees when a provider refuses a call that its AI wrote wrongly; and that the assistant still sends `store` to an AI that a team brought, which Google and Mistral may refuse.

**How a round is run, learned the hard way:**
- **Never change the files that a check is reading.** Mend in one worktree, prove in another that stands still (`git worktree add --detach`). One full run of `model-checks.ts` failed only because a question changed under it.
- `proof.sh` runs all 144 tests with the good and the poor stand-in in under a minute on an idle machine; `keys.ts` checks every key; `again.sh` runs a reader's scripts against the mended tests and shows what turned; `luna.ts` scores her 1,439 stored answers by the old and the new code. Change the paths at their heads.
- **A mend of a check is tried on the readers' right answers before it is kept.** Two were taken back for that (`isWhole` in `real_policy`, `once` in `real_links`), and one of round 4 failed a right answer in round 5 (`isUncut` in `real_rule` 8). Prefer a plainer question or a reader's line to a stricter check.
- `model-checks.ts` waits for times: under load a part fails now and then and passes alone (`--part=<n>`). Its 25 parts take about seven minutes, two at a time, with `run.ts` (guard-checks), `store-checks.ts` and `checks.ts` beside them: run them in the background.
- **Start a mender as soon as M, M2 or P has reported,** each in a worktree of its own; mend the small rows of the tests yourself, once, when all readers are in. Look over what a mender changed about money line by line.

**How answers are judged** (`design.md`, in the store): what can be a value, a day, a passage or a choice has a field, and code compares it. What only a sentence can say wrong is a reader's, and the test says so. The lists of words are neither lengthened nor loosened. A test whose answers hold sentences of the AI's own is registered with `--to-read`: every answer is read, and until then it only passed "by code" (pull request 1167, live).

**Held until he has answered** (the same reading): registering, by one session, and confirming by another that neither registered nor asked; the limits; both models all 144 tests; the map; Bob's page ("Civicsmith AI model map", slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`, by `map/README.md` on the branch). He said yes to $8 for Anthropic and $7 for OpenAI (item [1133](rulings/1133.md)), and neither is set: his own key does it, by two lines in the viewer's console, signed in: `await api("/api/ai-tests/limit", { provider: "anthropic", amount: 8e9 })` and `await api("/api/ai-tests/limit", { provider: "openai", amount: 7e9 })`. Until then $5 each holds; $2.38 and $0.82 are left. Reckon anew what all 144 cost before he is told. Speech to text (job 41) isn't planned (item [1179](rulings/1179.md)): nobody asks him for engines or recordings.

**How the work was run, and went well:** many workers at once, each with a worktree and a branch of its own, by a short common brief (`COMMON.md`); readers never mend, and menders never judge their own; one worker joins and proves (good stand-in 1,440 of 1,440, poor one none, Luna's stored answers unchanged). Let final messages be short: they fill the context.

**In the store** (`canon ai-tests material <digest> --out <file>`; the plain `material` lists all, with their ids). Each is `{path: text}`:

| What | Digest |
|---|---|
| **The papers and keys now,** part 1 and part 2 | `b78fa2ab854ba455fcb7e0ddcaa804ff43a605c4185dfbd3b4a21fdc9d68fa8e`, `d5e5645b64f3fd1ffb6e4c6e34e4a3f42d597f0d0fdc67bbd0813406d8321eee` |
| **The briefs, scripts and `easier.md` now** (`tools-10`, `mrxzac9xe`) | `cfdf8ac106f06bb0cef1b66df65c7b78a728f3da9e2ca4b5d0583fb6afd0de2c` |
| Rounds 8 and 9: reports, faults and the readers' tries | in the list, as "round 8 of the debugging" (2 parts) and "round 9 of the debugging" (3 parts) |
| Round 7: reports, faults and the readers' tries | `47fafdfbdf1510c8168bfa072a8dfe8f4c8bf4753f395ae4601bc94a35886425` (`mfb5g31f0`). The 20 parts `round-7-<n>` were packed by mistake and hold copies of this repository: leave them |
| Rounds 4, 5 and 6: the same (`canon ai-tests material` lists them as "round 4" and "round-5-1" to "round-6-4") | in the list |
| Rounds 1 to 3, with `design.md` (`mbxyvpw47`) | `de598ba2eaf50d4aa14c19a325ac23f83bc4a1bd2df93c470cc3e2804edc4287` |
| **Every reading of Luna's answers** (`m8mg19jz6`); her whole answers by the ids in it | `e156a7faea0ea4d52ceb6598984d1d70b4a7e69dd39943c7f63aa720967e541a` |

`setup.sh` takes the two digests of the papers and that of the readings. A copy of the canon from before the store's tables is in the private files of Bob's page, `backup/canon-2026-12-28-before-0004.tgz`.

**Told to Bob, and not answered:** that a member may draw up a proposed determination by hand (item [1127](rulings/1127.md)); that "I cannot agree" no longer counts as agreeing; who reads the Spanish.

**The pass marks** are his since item [1119](rulings/1119.md): two standards, one to offer an AI and one to publish.

**The building:** Port #31 (`session_012hdw2SoZ11CrgAyFpLQynM`) has the main chain, Port B #11 (`session_012hdw2Ry4TxseUR1TP3dhuf`) the repairs and plans; both are at work and know that you come. 9b-3 is on `main` (1191, item [1163](rulings/1163.md)), and its fold is made. Port B has `slice/plans` first, then the links of item [1159](rulings/1159.md) and part 1 of item [1161](rulings/1161.md). They share `substrate/obligations`: `claude/br-law-ended` lands first.

The work goes on through the whole plan, in its order (item [1160](rulings/1160.md), readings 2 and 3); Port #31 puts the proposed determination (items 1125, 1127, 1158) and AI readings of poor pages and tables (1120, 1122) after the installer. **Two holds on publishing a first case:** part 3a of notices unit 10, and the unit by which a case says which act it means (item [1157](rulings/1157.md)). To be mended before it too: a case says that a duty's law has ended where that points against a claim (item [1089](rulings/1089.md) governs 1162 (2); Port #31 raises the notice). About 500 notices are open. **Next free item: 1186** (1174 is kept for pull request 1210, 1175 for 1208, 1177 for 1211 and 1184 for 1215; 1151 was given out and not used).

## To do first

1. `bash docs/harvest/setup/check.sh`; `npm ci` in `tools/canon`, and see that the canon answers. Bob's private rules weren't in Arch #27's, #28's or #29's context, and the environment's settings must be in place: [`setup/README.md`](setup/README.md). If either is missing, tell him, and ask for no value in chat.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. Recorded: all of his in the viewer up to `q5yg5ktfk`, 29 December, 16:55 UTC, and what he said in chat to Arch #29 up to 14:36 UTC (items 1157 to 1161 and 1164).
3. Look on GitHub whether any pull request is open.
4. Tell Port #31 and Port B #11 in one short message each that you have taken over, and the next free item.

## What comes first, in this order

Details, branches and notices stand in the two handoffs; only the order is here.

- **(a) The day of an act** (`ng9bjrcz0`, with `n3e2qxnzh`) is on `main` with pull request 1147 (item [1139](rulings/1139.md)).
- **(b) Unit 6b-2,** what a case is held to, is on `main` (1181, item [1156](rulings/1156.md)).
- **(c) Unit 8b,** escalations, is on `main` (1157, item [1146](rulings/1146.md)) but for the part of a rule that was broken (`n9bpncw7h`), and so is the small unit by which a member's reason takes no mark of a machine's draft (1163, item [1149](rulings/1149.md)). Then **9b,** the statement in a letter: all three parts are on `main` (1169, 1176 and 1191, items [1153](rulings/1153.md), [1155](rulings/1155.md) and [1163](rulings/1163.md)).
- **(d) Bob's two answers of 27 December** (items [1083](rulings/1083.md) and [1084](rulings/1084.md)) are on `main` with pull request 1150 (item [1140](rulings/1140.md)). Its reading (5) went against his "Nobody may while the vote is open", and was mended with 1172 (item [1152](rulings/1152.md)).
- **(e) Port B:** on `main` are `slice/counsel-packets`, unit B (1158, item [1145](rulings/1145.md)), the assistant's tool for `substrate/analysis-proposals` (1154, item [1144](rulings/1144.md)), and a duty whose source has ended (1152, item [1141](rulings/1141.md)). So is the call of `registerSentLetters` in `app/plane` (1153, item [1150](rulings/1150.md)). Next is `slice/plans`, then `slice/plan-replies` with the assistant's parts for plans. The text for the contract of `slice/plans`, `contract.B.diff`, is lost, and is written anew from `paper.md` and `left.md` on `claude/port-b8-scratch`. After 9b, `n78cx7s93`. The contract of `slice/contradiction` stands at 100,054 bytes, over its limit: whoever opens it shortens it first.
- **(f) Then** `ui/action`, the rest of `ui/matter`, `ui/wizards` and the installer. After them, before the trial installation (Bob, item [954](rulings/954.md)), [like cases](../engineering/slices/port/owed/like-cases.md) and [what a government is held to](../engineering/slices/port/owed/held-to.md), whose contracts are written (items [1057](rulings/1057.md), [1058](rulings/1058.md)).

(b) and (c) are the main chain's. (f) follows once the open notices are worked off, with no further word from Bob (item [1160](rulings/1160.md), reading 2); he is told before the trial installation. The trial installation (item [454](rulings/454.md)) now puts up nine helpers and four images, more than its item says.

**Nobody's yet:** `n7jbxzpjs` (a timestamp held over an archive isn't shown for a file cut from it), `ng2cn4z21`, and what [`br-10e.md`](../engineering/slices/port/owed/br-10e.md) owes.

## How the sessions are run

- One Port and one Port B at a time, watched by Arch alone (`get_session`, about once an hour), none past 50% of its context without closing. Each then starts its own successor, with the prompt that stands in [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) on `main` (Bob, 29 December, item [1137](rulings/1137.md)). Arch's successor is settled by item [1138](rulings/1138.md), reading (3): while Bob is away Arch starts it itself at 50%, and otherwise offers him a refresh.
- **The order of merges is Arch's,** the main chain before a repair. **Before a pull request with code merges,** whoever lands it looks whether code has come onto `main` since its `ci` ran; if so, `main` is taken in, `ci` runs once more, and only then is auto-merge turned on (item [1005](rulings/1005.md)). A merge that the permission check refuses is left alone, and Bob is told.
- **Canon folds are asked of Arch,** and a new package needs its entry before `ci` passes. A flaw notice stands on its first package alone: tell the others. After a fold that retitles, whoever changes a package runs `canon package-keys` on it. Out of date now: the list of `substrate/analysis`, and the title of `wd1f1s` where `slice/escalation` cites it.
- A fresh worker makes each recording. If its pull request subscribes this session, end that at once with `unsubscribe_pr_activity`. A worker's worktree is taken away once its branch is on `main`. The old repository is cloned by `add_repo` (read), for the maps.
- **The port state page** is a private artifact ([link](https://claude.ai/artifact/E3YnMWAPhMUqm1SyNLGpq9), slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md). "Update port state" comes often: a fresh worker each time. Brought up to date on 29 December, 14:25 UTC, and the map's page at 14:20.

## Folds

Every contract is folded. Without code on `main`: `plans`, `plan-replies` and the installer. **Waiting for their code:** what items 995, 1014, 1015, 1017, 1018 and 1023 say of units 6c and 12; those of items 973, 1057 and 1058 and `6mfsp9`, with like cases. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To fold:** with `ui/wizards`, `1zf3sf`'s acts (item [972](rulings/972.md)). Nothing else that a merged pull request asked for is owed: what 1169, 1176, 1181 and 1191 asked for was folded on 29 December (items [1153](rulings/1153.md), [1155](rulings/1155.md), [1156](rulings/1156.md), [1163](rulings/1163.md)). `q0306b` asks the same of evidence as `1vvs96` now does of a determination left out; nobody builds that yet.

**To make one:** read each entry again first (`show <key> --full`), since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)); many notices on changed rules, none a flaw. Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**How he wants to be asked** (27 December): "Why are you presenting this as a question? You know the answer". First see whether his words already answer it; then decide, record it, and tell him in a line. Before every reminder look in the viewer whether he has answered. When he asks "why?", the answer may be that a session chose it: say so.

**The evidence decides whether a rule was broken** (item [995](rulings/995.md)); Civicsmith states what it shows. Never write "Civicsmith decides", nor that a member does.

**Open in the viewer:** none on 29 December, 17:00 UTC. **To be recorded and folded:** `qvs1ad53m` (who sees it when a member asks for work, on `72p2gr`), answered 16:56:10 UTC. The five before it are items [1180](rulings/1180.md) to [1183](rulings/1183.md) and [1185](rulings/1185.md); 1181 to 1183 are being built on `claude/ai-tests-answers`. The first four of his answers of 29 December are items 1157 to 1159 and 1161; their readings were told to him in chat. He approved the three changes to the Foundation, `cakxx5xdx` among them. He often answers in chat: record it in his words with `canon answer ... --as architect`.

**Only he can do:** put his private rules into the environment (they are missing); raise the limits of money in the tests' store (above; not needed until a run may begin); allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md)). Not settled with him: whether civicsmith.dev, which he named for fault reports (item [1113](rulings/1113.md)), is the civicsmith.org of the canon.

**Readings told to him in chat, which he may overturn:** [948](rulings/948.md) (7), [936](rulings/936.md), [945](rulings/945.md) (3), [966](rulings/966.md) (7), [967](rulings/967.md), [984](rulings/984.md) (1), (3), (4), [986](rulings/986.md), [995](rulings/995.md) (1) to (5), [1003](rulings/1003.md) (8), [1005](rulings/1005.md), [1010](rulings/1010.md), [1014](rulings/1014.md), [1015](rulings/1015.md), [1017](rulings/1017.md), [1018](rulings/1018.md), [1020](rulings/1020.md) to [1025](rulings/1025.md), [1027](rulings/1027.md) to [1029](rulings/1029.md), and [1034](rulings/1034.md) to [1069](rulings/1069.md). **Not told:** [1070](rulings/1070.md) to [1085](rulings/1085.md), the readings of his own two answers in 1083 and 1084 first; and [1139](rulings/1139.md) to [1156](rulings/1156.md). Two of those rest on his words and need no question: [1142](rulings/1142.md) (1), a link does nothing in a browser where its maker has signed in ("unavailable to anybody else", [1097](rulings/1097.md); "in her own browser it does nothing", in the option he took in [1110](rulings/1110.md)); and [1147](rulings/1147.md) (8), what was opened may be limited again ([351](rulings/351.md) (e)). And those of [1157](rulings/1157.md) (a case that can't say which act it means is held back), [1158](rulings/1158.md) (a case claims no motive), [1160](rulings/1160.md) and [1161](rulings/1161.md); he confirmed 1161 (2) with item [1164](rulings/1164.md).

- **A real AI** (item [952](rulings/952.md)): models of OpenAI, Anthropic and Google answer through Cloudflare's gateway, each within limits. On `claude/ai-first-tests` alone, with the two rules of item [1094](rulings/1094.md).
- **To put to him when the last packages are in:** one reading across all packages for what can't be undone, before a first team publishes. Recommended: item [980](rulings/980.md) names what no test tries of a signing.
- **Not decided:** who keeps the lists of rules (item [994](rulings/994.md)); a lawyer's look at Civicsmith's own statements before a first case; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; the signing keys; the procedure guides.
