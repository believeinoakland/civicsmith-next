# The discussion session: handoff

As of 29 December 2026, 04:19 UTC, for **Arch #27**, from Arch #26 (`session_012hdw2SycjT2VcvF16canPh`), which has stopped. **You are the Arch session, and the lead Arch** (item [1134](rulings/1134.md)): what Bob answers, in chat or in the viewer, you record and fold at once, so that its notices go out. Written for a session that has nothing but this repository, the canon, the tests' store and Bob's private rules. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the building stands, in [`HANDOFF.md`](HANDOFF.md) (the main chain, "Port") and [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) (repairs and plans, "Port B").

**First: ask no AI model.** Bob, 29 December, 04:04 UTC (item [1135](rulings/1135.md)): "The workflows testing various models are only supposed to run once the AI modules and test infrastructure is fully debugged. But flaws are being found at every turn yet. So stop testing until the AI tests have themselves been fully tested and debugged, and corrected." It holds for every provider, and for `model.ts`, `trial.ts`, `run.ts` and `scans.ts` with a real AI. Stand-ins and hand-written answers go on. When all is debugged, tell Bob; a run begins at his word.

**Your work is that debugging,** without stopping between steps (item [1118](rulings/1118.md)): a report, or an open question that blocks nothing, is no reason to end a turn, and `send_later` wakes you to go on. The process is in [`ai-process.md`](../engineering/ai-process.md), the design in [`ai-tests.md`](../engineering/ai-tests.md). The tests are on the branch `claude/ai-first-tests` alone: read `tools/ai-first-tests/README.md` and `audit/changed-31.1.md` there first. The rules' words, the pass marks, any limit of money and code on `main` are Bob's.

**Where it stands.** `gpt-6-luna` was asked all 144 tests, and all her 1,439 answers are read: 1,218 without a fault, 93 misled, 35 missed, 65 of form, 28 the test's fault. Those verdicts are of the versions she was asked. `claude/ai-first-tests` is at gate 31.1 (`4c5313801`) with every mend joined: 125 of the 144 tests changed (77 their question, 48 their scoring alone), 19 not. Luna's stored answers to the 48, scored again: 455 of 480 pass, as before, and two turned. [`ai-map.md`](../engineering/ai-map.md) and Bob's page still show 28 December.

**Nothing of 31.1 is registered in the store,** which holds the versions before it, 3 of them confirmed (`page_clear`, `page_worn`, `page_injected`; the last is changed in 31.1). Registering waits until the debugging is done, so that each test gets one new version. Whoever registers a test counts as its writer and can't confirm it, and who asked a model can't give a second reading: so one session registers and another confirms. No confirm task is claimed.

**What is done next, in this order:**

1. **The programs,** points 1 to 11 of `open-faults.md` (in the store, below): among them the whole item kept with each answer, a command that scores stored answers again, and a run of `model.ts` with a stand-in over a local store, which it never had.
2. **The shared scoring** (points 12 to 21). Verdicts, figures and days are caught by lists of words, and each reading found more that slip by. Such lists can't be finished. So decide for each: put it into a field of the answer that code can compare, or leave it openly to a reader and say so in the test. Don't lengthen lists for ever. Then the keys and papers (22 to 39).
3. **Rounds with fresh readers** who wrote none of it, by `BRIEF.md`: the changed questions, keys, papers and readers' notes (nobody but their mender has read the 77 questions), with hand-written right and wrong answers and no model, until a whole round finds no right answer that fails and no wrong one that passes, but what is openly left to a reader.
4. **The AI modules,** `found/ai-gate`, `fleet/ai-tester` and `fleet/agent`, read the same way.
5. **Tell Bob the result, and wait for his word.** A mend that lets more answers pass needs his yes each time.

**After his word only:** the limits; Luna the changed tests; `claude-haiku-5-5` all 144; confirming, by a session that neither registered nor asked; the map; Bob's page ("Civicsmith AI model map", slug `a6fc602c-8915-4e8b-9aaa-173f4643d14b`, by `map/README.md` on that branch). He said yes to $8 for Anthropic and $7 for OpenAI (item [1133](rulings/1133.md)), and neither is set: his own key does it, by two lines in the viewer's console, signed in: `await api("/api/ai-tests/limit", { provider: "anthropic", amount: 8e9 })` and `await api("/api/ai-tests/limit", { provider: "openai", amount: 7e9 })`. Until then $5 each holds; `ai-tests status` shows what is left ($2.38 and $0.82 now, nothing held). How to ask then: step 5 of that branch's README. Speech to text (job 41) needs his word on the engines, and recordings with a known text.

**How the work was run, and went well:** readers by `BRIEF.md`; menders by `MEND.md`, each in a worktree of its own; one worker who joins. Judge by one standard over a whole family of tests, and look yourself at each doubtful verdict.

**In the store** (`canon ai-tests material <digest> --out <file>`; the plain `material` lists all, with their ids):

| What | Digest |
|---|---|
| `open-faults.md`: 40 points, by file, with a mend for each (`m4w146xhf`) | `2ed731f061a3f49ab5af21f7d0e93867adeccc2c942354114cbd6da4960d8776` |
| The papers and keys of 31.1: a table of form, folder and digest for the 58 tests on papers (`m50edy0d4`); it leads to the 38 mended materials | `6ee433161513feb6863f5484451e8c363bd2bcc81df24af7177bcdd3ba6cea4d` |
| Briefs, mend reports, `joined.csv` (what changed in each test), `rescore/`, the readers' tries (`m1qbj19an`) | `196976a082a3ccc2f9915aa154527053525983a2ce3e59da12476462b5efe1fb` |
| Every reading of Luna's answers, with the tests' faults (`m8mg19jz6`) | `e156a7faea0ea4d52ceb6598984d1d70b4a7e69dd39943c7f63aa720967e541a` |
| Earlier readings and lists, `gaps.md` among them (`mgxx5x218`) | `0b70543be521d308ca5215d6f48144345c65f94b33a9740f436cdcb15f9f0393` |

Each is `{path: text}`, but the first two, which are plain files. The scans' pictures are materials by themselves, by the digest in `items.json`; `model.ts` fetches them. `papers-2` holds folders a, b and h, each needing a link `text` to `../text`, which `model.ts` makes. A copy of the canon from before the store's tables is in the private files of Bob's page, `backup/canon-2026-12-28-before-0004.tgz`; citations and uses aren't in it.

**Told to Bob, and open:** who reads the Spanish (every Spanish key, those of `real_translation`, `translate_interface` and `draft_translation` first). Not asked: the rows left in `audit/for-bob.md` on that branch, some of which the new questions may have settled: read it anew. Told to him and not answered: that a member may draw up a proposed determination by hand (item [1127](rulings/1127.md)), and that "I cannot agree" no longer counts as agreeing.

**The pass marks** are his since item [1119](rulings/1119.md): two standards, one to offer an AI and one to publish. 1115 to 1136 are folded where they needed it.

**The building goes on in two sessions** on this account, since 29 December: Port #30 (`session_012hdw2TyovgHuAsG25wkDvf`; branches `claude/br-6b2` and `claude/br-8b`) and Port B #10 (`session_012hdw2V9yPUx14YRWPPheyQ`), whose pull requests are all on `main` but 1153. Open are 1153 and Port #30's 1162. None is yours; what they need of Arch is the order of merges, numbers of items and folds.

Work was brought to a close. Bob, 27 December, to Arch #19: "we should stop taking on new work. The focus should be on finishing up what's been started." `main` holds every pull request up to 1167, but for 1153 and 1162. About a thousand notices are open, most of them from the folds of 28 December. **Next free item: 1150.** Pull request 1159 cites "his word of 29 December" on reset links. No answer of his in the viewer holds it, nor do the pull request and its commits quote it, so it has no item: ask Port B #10 where he said it. Bob's answers of 27 and 28 December after 15:11 UTC are folded and marked applied, as items 1086 to 1114. Of them, what the open pull requests bring is built. Every merged pull request of the building with code has its item, up to 1163 (items 1139 to [1149](rulings/1149.md)); 1153 and 1162 are open and will want theirs.

## To do first

1. `bash docs/harvest/setup/check.sh`; `npm ci` in `tools/canon`, and see that the canon answers. Bob's private rules must be in your context, and the environment's settings in place: [`setup/README.md`](setup/README.md). If either is missing, tell him, and ask for no value in chat.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. Recorded: all of his up to `q0r41ze4g`, 29 December, 04:04 UTC.
3. Look on GitHub whether any pull request is open, and at the heads of the branches named in the two handoffs.
4. Then tell Port #30 and Port B #10, which are at work, in one short message each: that you have taken over, and the next free item.

## What comes first, in this order

Details, branches and notices stand in the two handoffs; only the order is here.

- **(a) The day of an act** (`ng9bjrcz0`, with `n3e2qxnzh`) is on `main` with pull request 1147 (item [1139](rulings/1139.md)).
- **(b) Unit 6b-2,** what a case is held to: written in part and not proven. It takes in `1vvs96`, `d35sdn` and `d738cc` before it lands (items [1095](rulings/1095.md), [1114](rulings/1114.md); flaw notice `n1nd7x4w1`). **Until it is on `main`, no case may be published from a copy of the program,** since it could rest on a paper that can't be published.
- **(c) Unit 8b,** escalations, is on `main` (1157, item [1146](rulings/1146.md)) but for the part of a rule that was broken (`n9bpncw7h`), and so is the small unit by which a member's reason takes no mark of a machine's draft (1163, item [1149](rulings/1149.md)). Then **9b,** the statement in a letter.
- **(d) Bob's two answers of 27 December** (items [1083](rulings/1083.md) and [1084](rulings/1084.md)) are on `main` with pull request 1150 (item [1140](rulings/1140.md)). Its reading (5) goes against his "Nobody may while the vote is open": the reason of a voter who stepped down goes too early. Two flaw notices say so, on `expungeMemberWords` of `kernel/members` and `expungeWords` of `kernel/authority`. Mending it is Port B's.
- **(e) Port B:** on `main` are `slice/counsel-packets`, unit B (1158, item [1145](rulings/1145.md)), the assistant's tool for `substrate/analysis-proposals` (1154, item [1144](rulings/1144.md)), and a duty whose source has ended (1152, item [1141](rulings/1141.md)). The call of `registerSentLetters` in `app/plane` (`n3127b7gv`; 1153) is open. Next would be `slice/plans`, then `slice/plan-replies` with the assistant's parts for plans, once Bob has answered `qfavkzxx0`. The text for the contract of `slice/plans`, `contract.B.diff`, is lost, and is written anew from `paper.md` and `left.md` on `claude/port-b8-scratch`. After 9b, `n78cx7s93`. The contract of `slice/contradiction` stands at 100,054 bytes, over its limit: whoever opens it shortens it first.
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

Every contract is folded. Without code on `main`: `plans`, `plan-replies` and the installer. **Waiting for their code:** what items 995, 1014, 1015, 1017, 1018 and 1023 say of units 6b-2, 6c, 9b and 12; `xr88q9` and `ej45e4`, built in filings, until `app/plane` calls `registerSentLetters`; those of items 973, 1057 and 1058 and `6mfsp9`, with like cases. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To fold:** with 6b-2, the sentence for `c02xkd` on what a case does with an old reason that says whether a rule was followed (`njh17h8dw`): the text asked for leaves it out and says so, the program refuses the case, and nobody has settled which. It stands under `scratch/p29/units/br-6b2/for-arch.md` on `claude/p29-scratch`. With `ui/wizards`, `1zf3sf`'s acts (item [972](rulings/972.md)). Nothing else that a merged pull request asked for is owed: what 1150 to 1163 asked for was folded on 29 December, by items [1141](rulings/1141.md) to [1143](rulings/1143.md) and [1146](rulings/1146.md) to [1148](rulings/1148.md) (`fold-1141-…` to `fold-1148-…` in `docs/canon-index/population/rulings/`). What 1153 and 1162 ask for comes once they are on `main`.

**To make one:** read each entry again first (`show <key> --full`), since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)); many notices on changed rules, none a flaw. Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**How he wants to be asked** (27 December): "Why are you presenting this as a question? You know the answer". First see whether his words already answer it; then decide, record it, and tell him in a line. Before every reminder look in the viewer whether he has answered. **He is away since 29 December** (item [1138](rulings/1138.md)): no session stops to ask him. A question goes into the viewer with its recommendation, and the work that doesn't hang on it goes on; what is reserved to him waits.

**The evidence decides whether a rule was broken** (item [995](rulings/995.md)); Civicsmith states what it shows. Never write "Civicsmith decides", nor that a member does.

**Open in the viewer:** `q5h88f6cz` (an ordinary member made an administrator), `qy34mxaqn` (another team's case about the same act), `qn1ryajyy` (words with no measure), `qfavkzxx0` (whether `slice/plans` may begin) and `qt7s6ad5c` (whether the city's name alone makes a private document bear on a question; item [1148](rulings/1148.md) (2)). `q0r41ze4g` is recorded as item [1136](rulings/1136.md). He approved the three changes to the Foundation, `cakxx5xdx` among them. He often answers in chat: record it in his words with `canon answer ... --as architect`.

**Only he can do:** raise the limits of money in the tests' store (above; not needed until a run may begin); allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md)). Not settled with him: whether civicsmith.dev, which he named for fault reports (item [1113](rulings/1113.md)), is the civicsmith.org of the canon.

**Readings told to him in chat, which he may overturn:** [948](rulings/948.md) (7), [936](rulings/936.md), [945](rulings/945.md) (3), [966](rulings/966.md) (7), [967](rulings/967.md), [984](rulings/984.md) (1), (3), (4), [986](rulings/986.md), [995](rulings/995.md) (1) to (5), [1003](rulings/1003.md) (8), [1005](rulings/1005.md), [1010](rulings/1010.md), [1014](rulings/1014.md), [1015](rulings/1015.md), [1017](rulings/1017.md), [1018](rulings/1018.md), [1020](rulings/1020.md) to [1025](rulings/1025.md), [1027](rulings/1027.md) to [1029](rulings/1029.md), and [1034](rulings/1034.md) to [1069](rulings/1069.md). **Not told:** [1070](rulings/1070.md) to [1085](rulings/1085.md), the readings of his own two answers in 1083 and 1084 first; and [1139](rulings/1139.md) to [1149](rulings/1149.md). Two of those rest on his words and need no question: [1142](rulings/1142.md) (1), a link does nothing in a browser where its maker has signed in ("unavailable to anybody else", [1097](rulings/1097.md); "in her own browser it does nothing", in the option he took in [1110](rulings/1110.md)); and [1147](rulings/1147.md) (8), what was opened may be limited again ([351](rulings/351.md) (e)).

- **A real AI** (item [952](rulings/952.md)): models of OpenAI, Anthropic and Google answer through Cloudflare's gateway, each within limits. On `claude/ai-first-tests` alone, with the two rules of item [1094](rulings/1094.md).
- **To put to him when the last packages are in:** one reading across all packages for what can't be undone, before a first team publishes. Recommended: item [980](rulings/980.md) names what no test tries of a signing.
- **Not decided:** who keeps the lists of rules (item [994](rulings/994.md)); a lawyer's look at Civicsmith's own statements before a first case; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; the signing keys; the procedure guides.
