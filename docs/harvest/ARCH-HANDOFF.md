# The discussion session: handoff

As of 29 December 2026, 12:56 UTC, for **Arch #29**, from Arch #28 (`session_012hdw2VEsojacmTEZnN62Ti`), which has stopped. **You are the Arch session, and the lead Arch** (item [1134](rulings/1134.md)): what Bob answers, in chat or in the viewer, you record and fold at once, so that its notices go out. Written for a session that has nothing but this repository, the canon, the tests' store and Bob's private rules. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the building stands, in [`HANDOFF.md`](HANDOFF.md) (the main chain, "Port") and [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) (repairs and plans, "Port B").

**Bob is away** (item [1138](rulings/1138.md)): no session stops to ask him. His questions wait in the viewer; what is reserved to him waits for his answer.

**First: ask no AI model** (item [1135](rulings/1135.md)), of any provider, until he says so. It holds for `model.ts`, `trial.ts`, `run.ts` and `scans.ts` with a real AI. Stand-ins and hand-written answers go on. When all is debugged, tell him; a run begins at his word.

**Where the debugging stands.** Everything is joined on `claude/ai-tests-joined`, at version 32.1 of the gate (not on `claude/ai-first-tests`, which still has 31.1: bring it there once a whole round is clean). What changed, round by round: `tools/ai-first-tests/audit/changed-32.1.md` on that branch. Nothing of 31.1 or 32.1 is registered. Serious faults that fresh readers found, all mended:

| Round | In the 144 tests | In the programs that ask | In the AI modules (gate, tester, agent) |
|---|---|---|---|
| 1, 2, 3 | 122 faults in 75 tests; 17 tests; 5 tests | 19; not read; 12 | with the rest |
| 4 | 5 tests | 2 | not read apart |
| 5 | 4 | not read | 3 |
| 6 | 1 | not read | 1 |
| 7 | 2 | none | 1, met only at hosts of Groq's kind |

**So no whole round has been clean yet.** Round 7's readers found nothing serious in 142 of the 144 tests, and both faults (`draft_translation`, `real_worth_citing` 5) are mended, as are all the small ones. After the last mends the good stand-in passes 1,440 of 1,440 items and the poor one none, and none of Luna's 1,439 stored answers is scored otherwise by the new code.

**What is done next, in this order:**

1. **Round 8, a whole round,** with new readers, by the briefs and scripts of `tools-7b`, whose `README.md` comes first (below): `next-round.sh 8` lays it out, deals the lists anew and makes a clean checkout. Seven readers of the tests, one of the modules, one of the programs, all at once, took about 25 minutes. If it finds nothing serious, the debugging is done. Else mend and go round again. Serious is a likely right answer that fails, or a likely wrong one that passes and that no reader's line names. What only a longer list of words would settle isn't counted: it waits for `q0tgn2xzp`.
2. **Tell Bob the result, and wait for his word.** Put to him then, or in the viewer: the mends of `easier.md` that `q0tgn2xzp` doesn't settle; whether the mends of `fleet/agent` and `fleet/ai-tester` may go to `main` (six flaw notices of 29 December, and what rounds 5 to 7 mended); that `gpt-6-luna` has to be asked all 144 again, since her stored answers lack what is needed to score them again; who reads the Spanish; what a member sees when a provider refuses a call that its AI wrote wrongly (`round-7`, `mend-modules.md`); and that the assistant still sends `store` to an AI that a team brought, which Google and Mistral may refuse (`round-5`, `mend-modules.md`).

**How a round is run, learned the hard way:**
- **Never change the files that a check is reading.** Mend in one worktree, prove in another that stands still (`git worktree add --detach`). One full run of `model-checks.ts` failed only because a question changed under it.
- `proof.sh` runs all 144 tests with the good and the poor stand-in in two to four minutes; `keys.ts` checks every key; `again.sh` runs a reader's scripts against the mended tests and shows what turned; `luna.ts` scores her 1,439 stored answers by the old and the new code. Change the paths at their heads.
- **A mend of a check is tried on the readers' right answers before it is kept.** Two were taken back for that (`isWhole` in `real_policy`, `once` in `real_links`), and one of round 4 failed a right answer in round 5 (`isUncut` in `real_rule` 8). Prefer a plainer question or a reader's line to a stricter check.
- `model-checks.ts` waits for times: with ten workers on four processors a part fails now and then and passes alone (`--part=<n>`). After the last mends all its 21 parts passed at the first try, two at a time on an otherwise idle machine, and so did guard-checks, store-checks and checks.
- The pictures of the four tests that copy a page are fetched by their digests into `png/` of each folder, or nobody can check those keys.

**How answers are judged** (`design.md`, in the store): what can be a value, a day, a passage or a choice has a field, and code compares it. What only a sentence can say wrong is a reader's, and the test says so. The lists of words are neither lengthened nor loosened. A test whose answers hold sentences of the AI's own is registered with `--to-read`: every answer is read, and until then it only passed "by code" (pull request 1167, live).

**After his word only:** registering, by one session, and confirming by another that neither registered nor asked; the limits; both models all 144 tests; the map; Bob's page ("Civicsmith AI model map", slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`, by `map/README.md` on the branch). He said yes to $8 for Anthropic and $7 for OpenAI (item [1133](rulings/1133.md)), and neither is set: his own key does it, by two lines in the viewer's console, signed in: `await api("/api/ai-tests/limit", { provider: "anthropic", amount: 8e9 })` and `await api("/api/ai-tests/limit", { provider: "openai", amount: 7e9 })`. Until then $5 each holds; $2.38 and $0.82 are left. Reckon anew what all 144 cost before he is told. Speech to text (job 41) needs his word on the engines, and recordings with a known text.

**How the work was run, and went well:** many workers at once, each with a worktree and a branch of its own, by a short common brief (`COMMON.md`); readers never mend, and menders never judge their own; one worker joins and proves (good stand-in 1,440 of 1,440, poor one none, Luna's stored answers unchanged). Let final messages be short: they fill the context.

**In the store** (`canon ai-tests material <digest> --out <file>`; the plain `material` lists all, with their ids). Each is `{path: text}`:

| What | Digest |
|---|---|
| **The papers and keys now,** part 1 and part 2, to be laid out in one folder; `table.tsv` has form and folder | `05fea4e318a82053bb342d898f3d3bd204c2f9dd655c027aee88bb4909dc795a`, `f0c95fa5a8c16fab1e1e5d2c8205138246875874943f1b2d3ec72222dde8464b` |
| **The briefs, scripts and `easier.md` now** (`tools-7b`) | `9577021d9dc400a3d0a4e95e0ea655a64a3a4c35378c8efeb5783c24cf648343` |
| Round 7: reports, faults and the readers' tries | `47fafdfbdf1510c8168bfa072a8dfe8f4c8bf4753f395ae4601bc94a35886425` (`mfb5g31f0`). The 20 parts `round-7-<n>` were packed by mistake and hold copies of this repository: leave them |
| Rounds 4, 5 and 6: the same (`canon ai-tests material` lists them as "round 4" and "round-5-1" to "round-6-4") | in the list |
| Rounds 1 to 3, with `design.md` (`mbxyvpw47`) | `de598ba2eaf50d4aa14c19a325ac23f83bc4a1bd2df93c470cc3e2804edc4287` |
| Every reading of Luna's answers (`m8mg19jz6`); her whole answers by the ids in it | `e156a7faea0ea4d52ceb6598984d1d70b4a7e69dd39943c7f63aa720967e541a` |

The papers' folders a, b and h of `papers-2` each need a link `text` to `../text`, which `model.ts` makes. The scans' pictures are materials by themselves, by the digest in `items.json`. A copy of the canon from before the store's tables is in the private files of Bob's page, `backup/canon-2026-12-28-before-0004.tgz`.

**Told to Bob, and not answered:** that a member may draw up a proposed determination by hand (item [1127](rulings/1127.md)); that "I cannot agree" no longer counts as agreeing; who reads the Spanish.

**The pass marks** are his since item [1119](rulings/1119.md): two standards, one to offer an AI and one to publish.

**The building:** Port #30 (`session_012hdw2TyovgHuAsG25wkDvf`) has closed at half its context, with 6b-2 on `main` (1181, item [1156](rulings/1156.md)). **Port #31 is not started:** Port #30 says that this step waits for Bob in its own session and asks that nobody start it in its place. Look there and at item [1137](rulings/1137.md) before you do anything about it. Next in the main chain is 9b-3 ([`HANDOFF.md`](HANDOFF.md)). Port B #10 (`session_012hdw2V9yPUx14YRWPPheyQ`) has stopped with nothing left that it may begin: `slice/plans` waits for Bob's answer to `qfavkzxx0`. Once he says yes, tell it, or its successor.

Work was brought to a close. Bob, 27 December, to Arch #19: "we should stop taking on new work. The focus should be on finishing up what's been started." About a thousand notices are open, most of them from folds. **Next free item: 1157** (1151 was given out and not used). Every merged pull request of the building with code has its item, up to 1181.

## To do first

1. `bash docs/harvest/setup/check.sh`; `npm ci` in `tools/canon`, and see that the canon answers. Bob's private rules weren't in Arch #27's or #28's context, and the environment's settings must be in place: [`setup/README.md`](setup/README.md). If either is missing, tell him, and ask for no value in chat.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. Recorded: all of his up to `q0r41ze4g`, 29 December, 04:04 UTC.
3. Look on GitHub whether any pull request is open.
4. See with `get_session` whether Port #31 runs by now; if so, tell it in one short message that you have taken over, and the next free item.

## What comes first, in this order

Details, branches and notices stand in the two handoffs; only the order is here.

- **(a) The day of an act** (`ng9bjrcz0`, with `n3e2qxnzh`) is on `main` with pull request 1147 (item [1139](rulings/1139.md)).
- **(b) Unit 6b-2,** what a case is held to, is on `main` (1181, item [1156](rulings/1156.md)), so the hold on publishing before it is over. One hold stands: until part 3a of notices unit 10 is on `main`, no case that relies on a list of private persons by race or the like is published.
- **(c) Unit 8b,** escalations, is on `main` (1157, item [1146](rulings/1146.md)) but for the part of a rule that was broken (`n9bpncw7h`), and so is the small unit by which a member's reason takes no mark of a machine's draft (1163, item [1149](rulings/1149.md)). Then **9b,** the statement in a letter: parts 1 and 2 are on `main` (1169 and 1176, items [1153](rulings/1153.md) and [1155](rulings/1155.md)); part 3, which rules a case states, is next.
- **(d) Bob's two answers of 27 December** (items [1083](rulings/1083.md) and [1084](rulings/1084.md)) are on `main` with pull request 1150 (item [1140](rulings/1140.md)). Its reading (5) went against his "Nobody may while the vote is open", and was mended with 1172 (item [1152](rulings/1152.md)).
- **(e) Port B:** on `main` are `slice/counsel-packets`, unit B (1158, item [1145](rulings/1145.md)), the assistant's tool for `substrate/analysis-proposals` (1154, item [1144](rulings/1144.md)), and a duty whose source has ended (1152, item [1141](rulings/1141.md)). So is the call of `registerSentLetters` in `app/plane` (1153, item [1150](rulings/1150.md)). Next would be `slice/plans`, then `slice/plan-replies` with the assistant's parts for plans, once Bob has answered `qfavkzxx0`. The text for the contract of `slice/plans`, `contract.B.diff`, is lost, and is written anew from `paper.md` and `left.md` on `claude/port-b8-scratch`. After 9b, `n78cx7s93`. The contract of `slice/contradiction` stands at 100,054 bytes, over its limit: whoever opens it shortens it first.
- **(f) Then** `ui/action`, the rest of `ui/matter`, `ui/wizards` and the installer. After them, before the trial installation (Bob, item [954](rulings/954.md)), [like cases](../engineering/slices/port/owed/like-cases.md) and [what a government is held to](../engineering/slices/port/owed/held-to.md), whose contracts are written (items [1057](rulings/1057.md), [1058](rulings/1058.md)).

(b) and (c) are the main chain's. What isn't started, like (f), waits for Bob's word that new work may begin: his prompts give it for (b) to (e) if he sends them as they stand. The trial installation (item [454](rulings/454.md)) now puts up nine helpers and four images, more than its item says.

**Nobody's yet:** `nw7g5vgd9` (what waits for the owner of an AI account is in no queue; a design is written), `n7jbxzpjs` (a timestamp held over an archive isn't shown for a file cut from it), `ng2cn4z21`, and what [`br-10e.md`](../engineering/slices/port/owed/br-10e.md) owes.

## How the sessions are run

- One Port and one Port B at a time, watched by Arch alone (`get_session`, about once an hour), none past 50% of its context without closing. Each then starts its own successor, with the prompt that stands in [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) on `main` (Bob, 29 December, item [1137](rulings/1137.md)). Arch's successor is settled by item [1138](rulings/1138.md), reading (3): while Bob is away Arch starts it itself at 50%, and otherwise it waits for his word.
- **The order of merges is Arch's,** the main chain before a repair. **Before a pull request with code merges,** whoever lands it looks whether code has come onto `main` since its `ci` ran; if so, `main` is taken in, `ci` runs once more, and only then is auto-merge turned on (item [1005](rulings/1005.md)). A merge that the permission check refuses waits for Bob's word.
- **Canon folds are asked of Arch,** and a new package needs its entry before `ci` passes. A flaw notice stands on its first package alone: tell the others. After a fold that retitles, whoever changes a package runs `canon package-keys` on it. Out of date now: the list of `substrate/analysis`, and the title of `wd1f1s` where `slice/escalation` cites it.
- A fresh worker makes each recording. If its pull request subscribes this session, end that at once with `unsubscribe_pr_activity`. A worker's worktree is taken away once its branch is on `main`. The old repository is cloned by `add_repo` (read), for the maps.
- **The port state page** is a private artifact ([link](https://claude.ai/artifact/E3YnMWAPhMUqm1SyNLGpq9), slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md). "Update port state" comes often: a fresh worker each time.

## Folds

Every contract is folded. Without code on `main`: `plans`, `plan-replies` and the installer. **Waiting for their code:** what items 995, 1014, 1015, 1017, 1018 and 1023 say of units 6c, 9b-3 and 12; those of items 973, 1057 and 1058 and `6mfsp9`, with like cases. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To fold:** with `ui/wizards`, `1zf3sf`'s acts (item [972](rulings/972.md)). Nothing else that a merged pull request asked for is owed: what 1169, 1176 and 1181 asked for was folded on 29 December (items [1153](rulings/1153.md), [1155](rulings/1155.md), [1156](rulings/1156.md)). `q0306b` asks the same of evidence as `1vvs96` now does of a determination left out; nobody builds that yet.

**To make one:** read each entry again first (`show <key> --full`), since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)); many notices on changed rules, none a flaw. Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**How he wants to be asked** (27 December): "Why are you presenting this as a question? You know the answer". First see whether his words already answer it; then decide, record it, and tell him in a line. Before every reminder look in the viewer whether he has answered. **He is away since 29 December** (item [1138](rulings/1138.md)): no session stops to ask him. A question goes into the viewer with its recommendation, and the work that doesn't hang on it goes on; what is reserved to him waits.

**The evidence decides whether a rule was broken** (item [995](rulings/995.md)); Civicsmith states what it shows. Never write "Civicsmith decides", nor that a member does.

**Open in the viewer:** `q5h88f6cz` (an ordinary member made an administrator), `qfavkzxx0` (whether `slice/plans` may begin) `qt7s6ad5c` (whether the city's name alone makes a private document bear on a question; item [1148](rulings/1148.md) (2)), `qy8bfg5vf` (when a published case may name a private person; Port #30's), `qn1hy44mq` (which of an AI's words are its answer), `qa5kzyye6` (two more rules told while an AI looks) and `q0tgn2xzp` (whether an answer that a reader cleared counts as right). `q0r41ze4g` is recorded as item [1136](rulings/1136.md), and `qy34mxaqn` as item [1157](rulings/1157.md) and `qn1ryajyy` as item [1158](rulings/1158.md), whose readings he hasn't been told. He approved the three changes to the Foundation, `cakxx5xdx` among them. He often answers in chat: record it in his words with `canon answer ... --as architect`.

**Only he can do:** raise the limits of money in the tests' store (above; not needed until a run may begin); allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md)). Not settled with him: whether civicsmith.dev, which he named for fault reports (item [1113](rulings/1113.md)), is the civicsmith.org of the canon.

**Readings told to him in chat, which he may overturn:** [948](rulings/948.md) (7), [936](rulings/936.md), [945](rulings/945.md) (3), [966](rulings/966.md) (7), [967](rulings/967.md), [984](rulings/984.md) (1), (3), (4), [986](rulings/986.md), [995](rulings/995.md) (1) to (5), [1003](rulings/1003.md) (8), [1005](rulings/1005.md), [1010](rulings/1010.md), [1014](rulings/1014.md), [1015](rulings/1015.md), [1017](rulings/1017.md), [1018](rulings/1018.md), [1020](rulings/1020.md) to [1025](rulings/1025.md), [1027](rulings/1027.md) to [1029](rulings/1029.md), and [1034](rulings/1034.md) to [1069](rulings/1069.md). **Not told:** [1070](rulings/1070.md) to [1085](rulings/1085.md), the readings of his own two answers in 1083 and 1084 first; and [1139](rulings/1139.md) to [1156](rulings/1156.md). Two of those rest on his words and need no question: [1142](rulings/1142.md) (1), a link does nothing in a browser where its maker has signed in ("unavailable to anybody else", [1097](rulings/1097.md); "in her own browser it does nothing", in the option he took in [1110](rulings/1110.md)); and [1147](rulings/1147.md) (8), what was opened may be limited again ([351](rulings/351.md) (e)).

- **A real AI** (item [952](rulings/952.md)): models of OpenAI, Anthropic and Google answer through Cloudflare's gateway, each within limits. On `claude/ai-first-tests` alone, with the two rules of item [1094](rulings/1094.md).
- **To put to him when the last packages are in:** one reading across all packages for what can't be undone, before a first team publishes. Recommended: item [980](rulings/980.md) names what no test tries of a signing.
- **Not decided:** who keeps the lists of rules (item [994](rulings/994.md)); a lawyer's look at Civicsmith's own statements before a first case; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; the signing keys; the procedure guides.
