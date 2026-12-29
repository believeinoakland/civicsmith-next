# The discussion session: handoff

As of 29 December 2026, 18:00 UTC, by **Arch #31** (`session_012hdw2R9UFjcKAaPBFqbVLh`), which took over from Arch #30. **You are the Arch session, and the lead Arch** (item [1134](rulings/1134.md)): what Bob answers, in chat or in the viewer, you record and fold at once. Written for a session that has nothing but this repository, the canon, the tests' store and Bob's private rules. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the building stands, in [`HANDOFF.md`](HANDOFF.md) (the main chain, "Port") and [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) (repairs and plans, "Port B").

**First: no test is run unnecessarily** (item [1191](rulings/1191.md)). Bob, 29 December: "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO." A test or check runs only where something it rests on has changed since it last passed; there is no "full proof" after a join or before a handoff; readers get what changed and not all 144 tests. Put it at the head of every worker's prompt, in his words. **What holds it is on `main`:** `pnpm once <file> [arguments]` (1222), by which every single test file and check program goes through the record of passes, and a hook that refuses the ways round it (1224). Two gaps: `pnpm check` runs a file again that `pnpm once` has passed (put to Bob in chat, not answered), and the hook doesn't see a command put together from variables or started by another program.

**Second: ask no AI model** (item [1135](rulings/1135.md)), of any provider, until Bob has answered `qdc4d3b34` (below). Stand-ins and hand-written answers go on.

**Bob is here, and answers in chat and in the viewer.** Look in the viewer at the start and every hour: Arch #30 missed four answers for an hour. Say that something waits for him only with his own words, quoted, and where he typed them (item [1160](rulings/1160.md)).

**Where the debugging stands: a whole round, the eleventh, found nothing serious** in the 144 tests, the programs and the AI modules (round 10: nothing in the tests and programs, 2 in the modules). The small faults of both rounds are mended, and so is what the last reading, of the mends alone, found. `claude/ai-tests-answers`, `claude/ai-tests-joined` and `claude/ai-first-tests` all stand at `e1a95e02e`, which holds everything, with what Bob answered on 29 December: a marked final answer alone counts (item [1181](rulings/1181.md)), rules 15 and 16 are told while an AI looks (1182), what a reader cleared counts as right (1183). Everything that rests on something changed since round 11 ran once and passed on 29 December, with stand-ins; `tools/ai-first-tests/trials.ts` replaces `proof.sh`. What changed: `tools/ai-first-tests/audit/changed-32.1.md` there. Nothing of 31.1 or 32.1 is registered.

**What is done next, in this order:**

1. **Bob's answer to `qdc4d3b34`** (on `7zhxq4`): whether the run of all 144 tests may begin, with `gpt-6-luna` and `claude-haiku-5-5`, without asking him again within the limits. Proposed are $8 for OpenAI and $9 for Anthropic, since Haiku cost nearly twice what Luna did on the 52 tests that both were asked. Ask no model before he has answered. His own key sets the limits; the two lines for the viewer's console stand in the question.
2. **The store is ready:** pull request 1226 is on `main`, and migration 0007 and the Worker are live; no figure changed.
3. Then, after his yes: registering by one session and confirming by another that neither registered nor asked; the run; the map and Bob's page ("Civicsmith AI model map", slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`, by `map/README.md` on the branch).
4. **Whether the mends of `fleet/agent`, `fleet/ai-tester` and `found/ai-gate` may go to `main`** is to be looked up first in his words (known flaws are mended at once, items 531 and 533); flaws stand on `main` until then.

**Which models:** teams' own providers and concerns decide (item [1176](rulings/1176.md)); he was asked in chat which providers beyond OpenAI, Anthropic and Google he expects teams to bring, and hasn't answered. The words by which one model answers better can't be given in the product yet: [`protocols.md`](../engineering/slices/port/owed/protocols.md). Speech to text isn't planned (item [1179](rulings/1179.md)).

**How answers are judged** (`design.md`, in the store): what can be a value, a day, a passage or a choice has a field, and code compares it. What only a sentence can say wrong is a reader's, and the test says so. The lists of words are neither lengthened nor loosened, and Bob isn't asked about them again (1183). A mend of a check is tried on the readers' right answers before it is kept.

**In the store** (`canon ai-tests material <digest> --out <file>`), each `{path: text}`:

| What | Digest |
|---|---|
| **The papers and keys now,** part 1 and part 2 | `dced25f23647099acc8cc112ee11178355f3577ed360cda801285d5341722c04`, `7ba9cbbeebfaca98961ea5f0eb063c227309ae2a965859fae8ed28643a3e9d57` |
| **The briefs, scripts and `easier.md` now** (`tools-11`, `msqfex4bg`); its `README.md` comes first, then `setup.sh` | `f6010f636ee0f9599574b7d150ddebb423aae9c46a36794b97beb89afdcf1abc` |
| **Round 11's reports** (`m5ebrg210`). The 61 parts `round-11-<n>` were packed by mistake and hold copies of this repository: leave them | `9317b0cfb7b69be41910533c24441db1aa4edd845edeaa53255a2d3dd5a6e9a2` |
| Rounds 1 to 10 | in the list of `canon ai-tests material`, by name |
| **Every reading of Luna's answers** (`m8mg19jz6`) | `e156a7faea0ea4d52ceb6598984d1d70b4a7e69dd39943c7f63aa720967e541a` |

**Told to Bob, and not answered:** that a member may draw up a proposed determination by hand (item [1127](rulings/1127.md)); that "I cannot agree" no longer counts as agreeing; who reads the Spanish, which no native speaker has judged. **Readings of 29 December told to him in chat, which he may overturn:** [1167](rulings/1167.md) (while links can't be read, nobody can agree), [1168](rulings/1168.md) (which days go), [1173](rulings/1173.md) (any government's name, not the city's alone), 1176, 1179, 1180 (1). **Not told:** the rest of [1180](rulings/1180.md), [1183](rulings/1183.md) (1) and (2), [1185](rulings/1185.md) (1) to (5), above all that a reason is given for each person named and that names stay covered in the list itself.

**The pass marks** are his since item [1119](rulings/1119.md): two standards, one to offer an AI and one to publish.

**The building:** Port #32 (`session_012hdw2U9quhnYXN5Hy7uDbu`) has the main chain; Port B #12 (`session_012hdw2UytA65A6dDZ3VVQoA`) has the repairs and plans. Numbers given out: 1175 to pull request 1208, 1189 to 1227, 1192 to 1225, 1194 to 1229, 1195 to `slice/plan-replies`, 1196 to `n398sbkkq`. **Recorded:** [1174](rulings/1174.md) (pull request 1210), [1177](rulings/1177.md) (1211), [1186](rulings/1186.md) (1219, in 1211), [1193](rulings/1193.md) (1228), [1184](rulings/1184.md) (1215), [1187](rulings/1187.md) (1216) and [1188](rulings/1188.md) (1217), and the folds of 1187, [1190](rulings/1190.md) and [1191](rulings/1191.md). **Next free item: 1197.**

The work goes on through the whole plan, in its order (item [1160](rulings/1160.md), readings 2 and 3); the proposed determination (items 1125, 1127, 1158) and AI readings of poor pages and tables (1120, 1122) come after the installer. **Holds on publishing a first case:** part 3a of notices unit 10; the unit by which a case says which act it means (item [1157](rulings/1157.md)); what is material (items 1180 and 1185, [`material-trait.md`](../engineering/slices/port/owed/material-trait.md), after 1208); that a member sees every column of a list of private persons before it is published, since 1204 proposes no covering of postal codes, employers, job titles and firms (item [1172](rulings/1172.md)); and that a case says that a duty's law has ended where that points against a claim (item [1089](rulings/1089.md) governs 1162 (2)). **Every "ask for work" button is refused today** (`np97jx0rb`): the paper `asked-work.md` on `claude/br-route` was read and part 1 may be built; its false words ("Members see your request ...") go with part 1.

## To do first

1. `bash docs/harvest/setup/check.sh`; `npm ci` in `tools/canon`, and see that the canon answers. Bob's private rules weren't in the context of Arch #27 to #30, and the environment's settings must be in place: [`setup/README.md`](setup/README.md). If either is missing, tell him, and ask for no value in chat.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. Recorded: all of his in the viewer up to `qvs1ad53m`, 29 December, 16:56 UTC, what he said in chat to Arch #30 up to 17:05 UTC, and to Arch #31 his permission to merge 1224, 17:28 UTC (item 1191).
3. Look on GitHub whether any pull request is open.
4. Tell Port #32 and Port B #12 in one short message each that you have taken over, and the next free item.

## What comes first, in this order

Details, branches and notices stand in the two handoffs; only the order is here.

- **(a) The day of an act** (`ng9bjrcz0`, with `n3e2qxnzh`) is on `main` with pull request 1147 (item [1139](rulings/1139.md)).
- **(b) Unit 6b-2,** what a case is held to, is on `main` (1181, item [1156](rulings/1156.md)).
- **(c) Unit 8b,** escalations, is on `main` (1157, item [1146](rulings/1146.md)) but for the part of a rule that was broken (`n9bpncw7h`), and so is the small unit by which a member's reason takes no mark of a machine's draft (1163, item [1149](rulings/1149.md)). Then **9b,** the statement in a letter: all three parts are on `main` (1169, 1176 and 1191, items [1153](rulings/1153.md), [1155](rulings/1155.md) and [1163](rulings/1163.md)).
- **(d) Bob's two answers of 27 December** (items [1083](rulings/1083.md) and [1084](rulings/1084.md)) are on `main` with pull request 1150 (item [1140](rulings/1140.md)). Its reading (5) went against his "Nobody may while the vote is open", and was mended with 1172 (item [1152](rulings/1152.md)).
- **(e) Port B:** on `main` are `slice/counsel-packets`, unit B (1158, item [1145](rulings/1145.md)), the assistant's tool for `substrate/analysis-proposals` (1154, item [1144](rulings/1144.md)), and a duty whose source has ended (1152, item [1141](rulings/1141.md)). So is the call of `registerSentLetters` in `app/plane` (1153, item [1150](rulings/1150.md)). So is `slice/plans` (1211, item [1177](rulings/1177.md)). Next is `slice/plan-replies` with the assistant's parts for plans (item 1195). After 9b, `n78cx7s93`. The contract of `slice/contradiction` stands at 100,054 bytes, over its limit: whoever opens it shortens it first.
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

Every contract is folded. Without code on `main`: `plan-replies` and the installer. **Waiting for their code:** what items 995, 1014, 1015, 1017, 1018 and 1023 say of units 6c and 12; those of items 973, 1057 and 1058 and `6mfsp9`, with like cases. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To fold:** with item 1189, the texts of part 1 in section 10 of `asked-work.md`: `y3drm9`, `epwtsj`, `6mjkke` and a new rule under `k45v2e`; with `ui/wizards`, `1zf3sf`'s acts (item [972](rulings/972.md)). Nothing else that a merged pull request asked for is owed: what 1169, 1176, 1181 and 1191 asked for was folded on 29 December (items [1153](rulings/1153.md), [1155](rulings/1155.md), [1156](rulings/1156.md), [1163](rulings/1163.md)). `q0306b` asks the same of evidence as `1vvs96` now does of a determination left out; nobody builds that yet.

**To make one:** read each entry again first (`show <key> --full`), since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)); many notices on changed rules, none a flaw. Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**How he wants to be asked** (27 December): "Why are you presenting this as a question? You know the answer". First see whether his words already answer it; then decide, record it, and tell him in a line. Before every reminder look in the viewer whether he has answered. When he asks "why?", the answer may be that a session chose it: say so.

**The evidence decides whether a rule was broken** (item [995](rulings/995.md)); Civicsmith states what it shows. Never write "Civicsmith decides", nor that a member does.

**Open in the viewer:** `qdc4d3b34` (above), the only one. `qvs1ad53m` (who sees it when a member asks for work, on `72p2gr`), answered 16:56:10 UTC, is item [1190](rulings/1190.md), folded. The five before it are items [1180](rulings/1180.md) to [1183](rulings/1183.md) and [1185](rulings/1185.md); 1181 to 1183 are built on `claude/ai-first-tests`. The first four of his answers of 29 December are items 1157 to 1159 and 1161; their readings were told to him in chat. He approved the three changes to the Foundation, `cakxx5xdx` among them. He often answers in chat: record it in his words with `canon answer ... --as architect`.

**Only he can do:** put his private rules into the environment (they are missing); raise the limits of money in the tests' store (`qdc4d3b34`); allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md)). Not settled with him: whether civicsmith.dev, which he named for fault reports (item [1113](rulings/1113.md)), is the civicsmith.org of the canon.

**Readings told to him in chat, which he may overturn:** [948](rulings/948.md) (7), [936](rulings/936.md), [945](rulings/945.md) (3), [966](rulings/966.md) (7), [967](rulings/967.md), [984](rulings/984.md) (1), (3), (4), [986](rulings/986.md), [995](rulings/995.md) (1) to (5), [1003](rulings/1003.md) (8), [1005](rulings/1005.md), [1010](rulings/1010.md), [1014](rulings/1014.md), [1015](rulings/1015.md), [1017](rulings/1017.md), [1018](rulings/1018.md), [1020](rulings/1020.md) to [1025](rulings/1025.md), [1027](rulings/1027.md) to [1029](rulings/1029.md), and [1034](rulings/1034.md) to [1069](rulings/1069.md). **Not told:** [1070](rulings/1070.md) to [1085](rulings/1085.md), the readings of his own two answers in 1083 and 1084 first; and [1139](rulings/1139.md) to [1156](rulings/1156.md). Two of those rest on his words and need no question: [1142](rulings/1142.md) (1), a link does nothing in a browser where its maker has signed in ("unavailable to anybody else", [1097](rulings/1097.md); "in her own browser it does nothing", in the option he took in [1110](rulings/1110.md)); and [1147](rulings/1147.md) (8), what was opened may be limited again ([351](rulings/351.md) (e)). And those of [1157](rulings/1157.md) (a case that can't say which act it means is held back), [1158](rulings/1158.md) (a case claims no motive), [1160](rulings/1160.md) and [1161](rulings/1161.md); he confirmed 1161 (2) with item [1164](rulings/1164.md).

- **A real AI** (item [952](rulings/952.md)): models of OpenAI, Anthropic and Google answer through Cloudflare's gateway, each within limits. On `claude/ai-first-tests` alone, with the two rules of item [1094](rulings/1094.md).
- **To put to him when the last packages are in:** one reading across all packages for what can't be undone, before a first team publishes. Recommended: item [980](rulings/980.md) names what no test tries of a signing.
- **Not decided:** who keeps the lists of rules (item [994](rulings/994.md)); a lawyer's look at Civicsmith's own statements before a first case; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; the signing keys; the procedure guides.
