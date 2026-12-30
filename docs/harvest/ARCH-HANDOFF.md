# The discussion session: handoff

As of 30 December 2026, 05:40 UTC, by **Arch #33** (`session_012hdw2UzW88ENrdk9TnxQ8e`), for **Arch #34**. **You are the Arch session, and the lead Arch** (item [1134](rulings/1134.md)): what Bob answers, in chat or in the viewer, you record and fold at once. Written for a session that has nothing but this repository, the canon and the tests' store. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the building stands, in [`HANDOFF.md`](HANDOFF.md) (the main chain, "Port") and [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) (repairs and plans, "Port B").

**First: no test is run unnecessarily** (item [1191](rulings/1191.md)). Bob, 29 December: "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO." Put it at the head of every worker's prompt, in his words. A test or check runs only where something it rests on has changed since it last passed; there is no "full proof" after a join or before a handoff; a failed test isn't run again on the same code; a branch takes `main` in before its tests run. On `main` this is held by `pnpm once <file>`, `pnpm check <package>` and a hook (`tools/build-cache/README.md`; pull requests 1248 and 1250). **When he asks,** say what is true. On 29 December, 21:28 UTC, he was told that it isn't a flat no: a file that passed before the merge may run once more; what decides is the whole package, and nothing finer (item [1222](rulings/1222.md)); and the hook doesn't see a command put together from variables.

**Second: ask no AI model,** none at all. On whether to try more capable ones Bob answered "option 4" on 30 December, "No run now" (item [1303](rulings/1303.md)); as this session reads it, that ends the run of `gpt-6.2-sol` too (item [1271](rulings/1271.md)). Without a new word of his, item [1135](rulings/1135.md) holds for everybody: "stop testing until the AI tests have themselves been fully tested and debugged, and corrected".

**Bob answers in chat and in the viewer.** Look in the viewer at the start and every hour. Say that something waits for him only with his own words, quoted, and where he typed them (item [1160](rulings/1160.md)).

## To do first

1. `bash docs/harvest/setup/check.sh`; `npm ci` in `tools/canon`, and see that the canon answers. The check says `NOT READY`, for three things: Bob's private rules file is missing here (he was told, and the sessions work by his 15 rules in memory), and two hosts aren't allowed, `developers.cloudflare.com` and `leginfo.legislature.ca.gov`. Tell him only what is missing besides.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. Recorded: all of his in the viewer up to 30 December, 04:01 UTC, and `qmv4v144q` of 14:58 UTC, item 1300, `qjgj4ejj1` of 15:06, item 1301, `qr107ezzv` of 15:11, item 1302, and `qr4qt9eas` of 15:12, item 1303 (the last two, and `qdc4d3b34`, `qpaheapwz`, `qzecvm6qd`, `qgbzh60ca`, `qq1jwhbs1` and `q2p7brf62` stay in that list, since nothing was to fold), and in chat up to about 02:04 UTC (item 1255).
3. Give the builders their numbers. The next free item is **1304**. [1301](rulings/1301.md) to [1303](rulings/1303.md) are Bob's: 1301, that the team makes the keyholder's lasting key itself, is not built, and is Port #39's, after the first walk's list and before the trial installation; 1302, the five mends of the AI tests, is being built by Arch #34; 1303 asks for no work. 1290 to 1299 are given out by Arch #34 and have no page yet; of them **1297 waits until after the first walk, and must be in before any real team's papers are** (agreed by Arch #34). [1300](rulings/1300.md) is Bob's, on addresses on a docket: recorded, not built. Taken before them, and without a page yet, all for Port #38: 1287, a page on which a member records a section of a law and its repeal (`n2455b02g`); 1288, a paper limited to a project no longer keeps anybody from preparing a case, nor gives itself away by a duty that moved (`nh7pw2jv2`, and the second flaw of `n3b5fymw3`); 1289, a policy's page says "in force" after the vote that made it was reversed (`nyxh4t3g3`): these three in one joint, before the first walk. After them 1284, `app/browser-tool`; and 1285, unit 6c of the case, an act that the office undid. All else that was given has its page; built as far as the pages say: 1256 to 1258, 1262, 1263, 1268 to 1270, [1272](rulings/1272.md) to 1278, 1280 to 1282, [1283](rulings/1283.md) and [1286](rulings/1286.md); and [1279](rulings/1279.md), the installer, all eight units.
4. Record and fold what merges after 1323, several in one pull request.

## The AI tests, and what the run showed

Both models were asked all 144 tests, ten items each. All answers that need a reader are read, and the readings evened out by one rule for each kind of fault. After the mends:

| Of 1,440 | without fault | misleading | jobs within both marks so far | jobs clearly short |
|---|---|---|---|---|
| `gpt-6-luna` | 1,199 | 106 | 9 | 13 |
| `claude-haiku-5-5` | 1,191 | 78 | 8 | 20 |

**No job is shown to reach a mark** (item [1119](rulings/1119.md)): that takes about 300 answers with none misleading, and a job has 10 to 120. [`ai-map.md`](../engineering/ai-map.md) (pull request 1281) and Bob's page "Civicsmith AI model map" (slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`) are up to date. **He was told** that more answers for the promising jobs would cost money beyond this run, and that the cost can be worked out if he wants it; he hasn't answered.

**Confirmed in the store: all 144 tests,** `hard_history@3` by `arch33-confirm-2`, 135 by `arch32-confirm`, `scan_typed@3` and `real_policy@3` by `arch33-confirm`, and the six mended ones by `arch32-confirm-2` (`real_account@3`, `rule_again@3`, `rule_held@3`, `table_roles@4`, `web_official@3`, `web_standard@4`).

Two remarks for whoever mends next. The question of `table_roles` doesn't say that its ids aren't in the columns' order; its confirmer holds that this is no fault, and that saying so would be a hint, so it needs Bob's yes. In `web_standard@4` one more sentence was made plainer than the question to Bob described (that papers handed in before use don't count); it turns no key. Bob was told, and it stays unless he says otherwise; he hasn't answered.

**In hand: the five mends, and no model.** On `claude/arch34-mends` the five flaws of item [1302](rulings/1302.md) are being mended, those alone, and no AI is asked for it. Then the five tests are registered anew and confirmed by somebody who didn't write them, and `gpt-6.2-sol`'s 25 answers to them are read once more by a reader who didn't ask them. A few more tests may need registering again, since two of the mends are in a program that all share. [The map](../engineering/ai-map.md) and Bob's page are then brought up to date.

**`gpt-6.2-sol`** (items [1259](rulings/1259.md), [1271](rulings/1271.md)). **Its run has ended for now, at 188 answers, which stand** (item [1303](rulings/1303.md)). He had said: "Eyes wide open! Don't needlessly spend any of the tokens I've allocated if you find the model not capable."

- **Done on 30 December: batches 1 to 3,** the first five questions of the hardest test of each of the 40 jobs, but one alone for `clean_text`, `investigate_address` and `real_trail`. All are read, by `arch34-reader` to `arch34-reader-4`, who didn't ask them.
- **Of 188 answers:** 155 without fault, 4 misleading, 1 that left something out, 27 faults of form, 1 where our key was wrong (`web_standard` item 3). On the same questions `gpt-6-luna` had 141, 23, 12 and 12, and `claude-haiku-5-5` 128, 21, 15 and 24. [The map](../engineering/ai-map.md#gpt-62-sol-a-first-look-30-december) has them job by job, and his page too. It proves no job: passing means "worth more questions".
- **Job 20 is dropped** (`web_standard`), at its second misleading answer. The run's end (5 misleading of the first 80, and by the same standard after that) wasn't reached.
- **Three answers of `claude-haiku-5-5`** (`a39y0wncf`, `anfzwmsxj`, `afsjfjqmg`) went from none to form, for a full stop inside a cut-off quote, as Sol's were judged.
- **The tests of these batches stand in the store at gate 34.1,** confirmed by `arch34-confirm` and `arch34-confirm-3`; `office_copy@2` needed no new version. Any other test must be registered (`register.ts`) and confirmed by somebody who didn't write it before it is asked; look with `--dry` that none is refused.
- **Only on a new word of his:** the second-hardest test of each job left, five questions each, read before more is paid for. A job is dropped at its second misleading answer. One asker at a time; the commands are in `tools/ai-first-tests/README.md` on `claude/ai-tests-answers`, and the folder with its `ledger/` is kept. Tell Bob after each batch what it cost and showed; money figures stay out of the repository.

`claude-sonnet-5-6` isn't asked either (1303). The trial of a changed rule on quoting that `q64vs89hw` proposes waits too. One small thing still goes to him, since mending it lets an answer pass that fails now: in `wizard_script` the readers' rule 20 asks for more than the question says. (The insurance quotes in `real_worth_citing` are the fifth mend of 1302.)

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
| Rounds 1 to 11 | in the list of `canon ai-tests material`, by name; leave the 61 parts `round-11-<n>`, packed by mistake |

The readers' reasons stand with each verdict (`canon ai-tests read <answer>`), and the confirmers' with each test.

The AI modules are on `main` (item [1210](rulings/1210.md)); the questions on real papers and the program that asks them stay on `claude/ai-tests-answers`. The words by which one model answers better can't be given in the product yet ([`protocols.md`](../engineering/slices/port/owed/protocols.md)). Speech to text isn't planned (item [1179](rulings/1179.md)). Which models a team uses, its own providers and concerns decide (item [1176](rulings/1176.md)).

## The building

Read each branch and pull request again on GitHub.

| Who | At work, in this order | Then |
|---|---|---|
| **Port #38** (`session_012hdw2SAo9v3jTJQdTHoPjC`), the main chain | 1287, 1288 and 1289 in one joint, before the first walk | Port #39, with 1300 and the case's notices, and 1301 after the first walk's list; `npfx2etvf` and `n623vknvb`, before the walk; then 1284 and 1285; the rest by [`HANDOFF.md`](HANDOFF.md) |
| **Port B #18,** started by Bob about 15:04 UTC on 30 December | The next steps of [1261](rulings/1261.md): `substrate/office-acts`, `slice/plans`, `slice/plan-replies`, `slice/counsel-packets`, `slice/assistant`, `slice/register-imports` and `slice/wizard-scripts` | `n9405thrp`, `nagh8xrps`, `nb0k0387x`, `n3d4cwks4`; the rest by [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) |

Bob starts both with the prompts in their predecessors' chats; `list_sessions` shows whether they run.

Whoever is green first lands, and `main` is taken in before the test run. Item 1205 is stopped, with no code.

**The order of work is Bob's of 30 December** (item [1255](rulings/1255.md)): `ui/action`, then `ui/wizards` (both on `main`, with the plan's screen); then the open notices from the lowest layer up, the case's by subject; then a first internal walk of everything but the case, with a stand-in for the AI. The installer and `app/browser-tool` come beside or after. What is in hand is finished; the rest of like cases and of what a government is held to waits until after that walk. The trial installation (item [454](rulings/454.md)) now puts up nine helpers and four images, more than its item says. The proposed determination (items 1125, 1127, 1158) and AI readings of poor pages and tables (1120, 1122) come after the installer.

**One hold on publishing stands: [1300](rulings/1300.md),** for Port #39 with the case's notices. On a docket a document that only a member calls public must go with its home addresses and private phone numbers covered, and `main` leaves them in sight. Its notices are named under "Folds". **The other holds on publishing a first case** stand in [`HANDOFF.md`](HANDOFF.md), "Holds on publishing", which doesn't name this one yet. Port's last two ended with 1318: a case says that a duty's law has ended ([1269](rulings/1269.md)), and facts and opinions are marked and confirmed ([1278](rulings/1278.md)). With it a project with several active owners can publish ([1282](rulings/1282.md)). The last three, by each of which a rule could be said to bind that doesn't, ended with 1322: [1275](rulings/1275.md), [1276](rulings/1276.md) and [1277](rulings/1277.md). [`HANDOFF.md`](HANDOFF.md) still lists them as holds. 1287 to 1289 hold no case back, but come before the first walk. And until a member compares a passage with its page, it counts for no finding, so no case goes out on it ([1256](rulings/1256.md)).

**Owed:** the rest of [`br-route.md`](../engineering/slices/port/owed/br-route.md) and of [`br-10e.md`](../engineering/slices/port/owed/br-10e.md); the list of places in a PDF where an address's width still shows, on no screen of a case yet ([`br-after-x.md`](../engineering/slices/port/owed/br-after-x.md)); that a cited document states the fact beside which somebody is named (`23w6jr`; `njtb640mn`, `nsqz7c64f`, `nb8dm1wjw`); `n7jbxzpjs`, nobody's yet (a timestamp held over an archive isn't shown for a file cut from it). The AI's own look through limited documents (item [1199](rulings/1199.md)) is on for nobody until it has a test.

## How the sessions are run

- One Port and one Port B at a time, watched by Arch alone (`get_session`, about once an hour), none past 50% of its context without closing. Each then hands over by [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md): Port starts its own successor (item [1137](rulings/1137.md)); Port B gives Bob the prompt, as he asked it. Arch's successor: item [1138](rulings/1138.md), reading (3).
- **The order of merges is Arch's.** Where code came onto `main` since a pull request's `ci` ran, `main` is taken in and `ci` runs once more before it merges (1005). A merge that the permission check refuses is left alone, and Bob is told.
- **Canon folds are asked of Arch,** and a new package needs its entry before `ci` passes. A flaw notice stands on its first package alone: tell the others. After a fold that retitles, whoever changes a package runs `canon package-keys` on it.
- A fresh worker makes each recording. If its pull request subscribes this session, end that at once with `unsubscribe_pr_activity`.
- **From Arch #32:** at half the context, much of it had gone into messages that came while it waited. So batch the recording of merges, one pull request for several, and ask the builders for one line for each merge.
- **The port state page** is a private artifact ([link](https://claude.ai/artifact/E3YnMWAPhMUqm1SyNLGpq9), slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md). "Update port state" comes often: a fresh worker each time.

## Folds

**Done with 1278, 1282 and 1285:** `cqtys15jt`, `cesmvyhwp`, `cchxwqe86`. **With 1288:** `cx9v8a1gp` (photos, 1217) and `c86yc4732` (the case's own words, 1180 and 1185). **With 1287:** `c7578h8hk`, whose notices are closed. The two of 1288 say what it built, so the notices they raised on its packages ask for nothing that isn't there; whoever next changes such a package reads and closes them. **With 1294:** `cd2e99m14` (1249) and `cjx5jc1r5` (1253). **With 1295:** `cfgzzqzc3` (1267). The 51 notices that these three raised asked for nothing and are closed. **With 1298:** `ccghxkvhp` (1261, 1265, 1266). Of its 19 notices 15 are closed; four of `5sn82d` stay open, since these packages don't ask yet who may read an AI's words: `slice/case-drafts`, `slice/contradiction`, `slice/docket-inbox` and `ui/case`. "Not built yet" goes from `5sn82d` once every package in [`b16-why.md`](../engineering/slices/port/owed/b16-why.md) asks.

**With 1304:** `cqt2fm97a` (1240, 1247, 1250, 1157) and `c6wgpf9h6` (the title of `5sn82d`, 1261); packages still cite the old title, and whoever changes one mends it. The notices are closed but for those that wait for a package: see the pull request.

**With 1305:** `c2zy3j6zv` (1252, 1254). `a1s848` is the word Power and stays as it is. The notices are closed: the pull request says why.

**With 1308:** `c7tt3ksvy` (1261, 1273, 1280) and `crxtvdq57` (`5qbxm3`, more narrowly). 1281 has no entry to fold into. Of the notices, those stay open that wait for step 4 of 1261 in their package, and those of `b386fv` on `ui/action`, `ui/case` and `ui/matter`: see the pull request.

**With 1311 to 1314:** `c1gy6jghp` (1257, 1258), `c52r2s3rg` (1263), `ch8rt4h1j` (1262), `cmq506bbz` (`gb4xz2`, 1279) and `cswv0pccf` (the last paragraph of `5sn82d`). 1256, 1268 and 1270 had nothing to fold. Five steps of wizards have new titles, and `ui/wizards` still cites the old ones: whoever changes it mends them. Of the 102 notices, 88 are closed. Of the rest, those that waited for `claude/br-14b` closed with 1318. Open stay those of `5sn82d` on `slice/assistant`, `slice/case-drafts`, `slice/contradiction`, `slice/docket-inbox` and `ui/case`: see the pull request.

**With 1317 and 1318:** `cpxfg2dma` (1269), `cbw1jsmdk` (1278) and `cqw590d0q` (1282). Of the 76 notices 75 are closed. `n7q1fpjg1` stays open: the wizard "Build a timeline" (`ui/wizards`) doesn't say yet that an event can be left out. `nme2dn68p` (`1xppq4` on `ui/case`) was open before, and stays: see the pull request.

**With 1320 to 1322:** `c07yd0frq` (1266 step 2, 1272, 1275 to 1277), `c91csvmt2` (1286) and `cmg6826pa` (1261 step 4). 1279 and 1283 had nothing to fold. Of the 102 notices 100 are closed. Open stay `nrmexe8ck` (`pegwa2` on `substrate/law`, which still compares sections letter for letter: `nvcx3pchz`, `n5rb96yaq`) and `nj7eampt8` (`pegwa2` on `substrate/analysis`, which judges a figure by a limit whose force isn't known: `nzffn05w9`). `w6sevv` and `xpbt1b` don't say what `nh7pw2jv2` tells: 1288 mends it.

**With 1300:** `ct5t4ebc6` (`6mfsp9`, `vkn739`, `k8jkfx`). Of its 68 notices 56 asked for nothing and are closed. Open stay those where the code must change: `slice/docket` (`ngc74s9xm`, `nt9va2cse`, `nvwxgcbgs`), `slice/docket-signing` (`ny11qpbjf`, `ngzezq9mh`, `n9szgy5tx`), `slice/renditions` (`nvef8x1qg`: a photo that a member calls public has no covered copy), `slice/public-docket` (`nd9hgtg1y`: an entry doesn't say where anybody can get the original), `ui/case` (`np5ktb3p1`, `n7d8neja5`, `nbbw27b74`) and `edge/words` (`nfbd4kbjt`). `slice/docket-inbox` has none and needs none. Once it is built, "not built yet" goes from the three entries and from `SUMMARY.md`.

**With 1301:** `c3me3pa5m` (`7n78m9`, `7gsw18`, `x25wvn`, `gb4xz2`, `rkzt3a`). Of its 14 notices nine asked for nothing and are closed. Open stay those where the code must change: `fleet/keyholder` (`nggfvbkkt`, `nrs4r6ptd`), `ui/ai` (`ndp5cf90a`, `nzxtcmm6s`) and `slice/ai-accounts` (`nj1cb581b`). Once it is built, "not built yet" goes from the four entries that say it.

**To come:** the last paragraph of `b386fv` and of `12mkqr` once the project's list has its three rows.

**Waiting for their code:** what items 995, 1014, 1015, 1017, 1018 and 1023 say of units 6c and 12; what 973, 1057 and 1058 say of units 5d, 6 and 9b to 13 of like cases and held to. "Not built yet" goes from `9fvt29` with 9b, the last sentence of `rh116q` with 6. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To make one:** read each entry again first (`show <key> --full`), since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)). Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**How he wants to be asked** (27 December): "Why are you presenting this as a question? You know the answer". First see whether his words already answer it; then decide, record it, and tell him in a line. When he asks "why?", the answer may be that a session chose it: say so. He often answers in chat: record it in his words, and where a question stood in the viewer with `canon answer ... --as architect`. **Readings:** for the six of 1228 he asked for "each as a viewer question so that I can review them in turn". He was offered the same for those of 1211 to 1214, 1223 and 1227, and hasn't answered.

**The evidence decides whether a rule was broken** (item [995](rulings/995.md)); Civicsmith states what it shows. Never write "Civicsmith decides", nor that a member does.

**Open in the viewer:** `q64vs89hw` alone, whether quoting may give way where an AI translates or writes in its own words.

**Only he can do:** put his private rules into the environment; allow the two hosts `www.calhr.ca.gov` and `grandjury.acgov.org` in its network settings (item [1104](rulings/1104.md)).

**Told or asked, and not answered:** that a member may draw up a proposed determination by hand (item [1127](rulings/1127.md)); that "I cannot agree" no longer counts as agreeing; who reads the Spanish, which no native speaker has judged; which AI providers beyond OpenAI, Anthropic and Google he expects; whether civicsmith.dev (item [1113](rulings/1113.md)) is the civicsmith.org of the canon; and that a number from the papers used in the tests is out of a branch's files but stands in its older commits, which sessions may not rewrite.

**Not told yet: the readings of [1300](rulings/1300.md),** (4) and (5) first. **Of pull request 1304:** 1240, 1247, 1250 (2) to (6), 1251, and what 1157 now adds; and 1274. **Of 1305:** [1252](rulings/1252.md) (1), (3), (4), [1254](rulings/1254.md) (2), (3), (7); and 1275 and 1276. **Of 1322:** [1286](rulings/1286.md) first; [1272](rulings/1272.md) (1), 1275 (8), 1277 (4), 1261 (14), (15). **Of 1308:** [1273](rulings/1273.md) (1), (5); [1280](rulings/1280.md) (1), (4), (6); [1281](rulings/1281.md) (3), (4); 1261 (8) to (13); and 1277. **Of 1311 to 1314,** as far as this session knows: [1256](rulings/1256.md) (1) and (3), [1257](rulings/1257.md) (2), (3), (5) and [1263](rulings/1263.md) (2) first; [1258](rulings/1258.md) (3), [1268](rulings/1268.md) (2) and (4), [1270](rulings/1270.md) (1), [1279](rulings/1279.md) (8), and (17) to (20) of 1323. Port #36 told him some of them ([`HANDOFF.md`](HANDOFF.md), "For Arch").

**Readings told to him in chat, which he may overturn:**
- 30 December, about 05:20 UTC, by Arch #33: of [1264](rulings/1264.md), that where a line ends still tells roughly how long covered words were, and one sentence says so beside every copy (`ui/document` with pull request 1298, `ui/case` with 1313).
- 30 December, about 05:10 UTC, by Arch #33: [1249](rulings/1249.md), [1253](rulings/1253.md), [1224](rulings/1224.md), [1185](rulings/1185.md) (1) to (5).
- 30 December, by Arch #33: of 1239 (7) to (10), [1242](rulings/1242.md) (1) to (4), [1243](rulings/1243.md) (1) to (6) and 1244 (5) to (9), from pull request 1286; of [1217](rulings/1217.md) with `fdjans`, [1226](rulings/1226.md), [1180](rulings/1180.md) (6) to (10), [1185](rulings/1185.md) and 1245, from 1289; [1248](rulings/1248.md) (1) to (5); and of three from pull request 1298: [1261](rulings/1261.md) (who sees an AI's own words; one constant sentence, "No explanation is shown."; words that a member took up stay after an expunging; a limited document's words vanish and come back), [1265](rulings/1265.md) (a figure without a target meets no duty; pending until the due day, then undetermined) and [1266](rulings/1266.md) (a renumbering is no end; "undetermined" where the numbering doesn't settle it).
- 29 December, by Arch #32: of [1157](rulings/1157.md) (1), (5), (8); [1204](rulings/1204.md) (2), (3), (4), (9); [1211](rulings/1211.md) (1), (6), (7), (9); [1212](rulings/1212.md) (1), (3); [1214](rulings/1214.md); [1220](rulings/1220.md); [1223](rulings/1223.md) (1), (2), (7); 1227; [1221](rulings/1221.md) and [1231](rulings/1231.md) (rulings 11 and 15 of his item [1109](rulings/1109.md)); [1229](rulings/1229.md) and [1241](rulings/1241.md); [1230](rulings/1230.md) (1), (4); 1232 (4), (5); [1235](rulings/1235.md) (4); 1237; [1238](rulings/1238.md); 1239, all six; 1244 (4).
- 29 December, by Arch #31: of 1199, [1207](rulings/1207.md), [1216](rulings/1216.md), [1218](rulings/1218.md), 1222.
- Earlier: 1167, 1168, 1173, 1176, 1179, 1180 (1), 948 (7), 936, 945 (3), 966 (7), 967, 984 (1), (3), (4), 986, 995 (1) to (5), 1003 (8), 1005, 1010, 1014, 1015, 1017, 1018, 1020 to 1025, 1027 to 1029, and 1034 to 1069.

**Not told:** 1070 to 1085, the readings of his own two answers in [1083](rulings/1083.md) and [1084](rulings/1084.md) first; 1139 to 1156; the rest of 1157; 1158, 1160 and 1161 (he confirmed 1161 (2) with item 1164); 1177; 1180 (2) to (5); 1183 (1), (2); 1186 to 1206 but for what is named above; the rest of 1211, 1212 and 1223; 1213, 1215, 1219, 1225; the rest of 1230, 1232 and 1235; 1244 (1) to (3), (2) first; and the last paragraphs of [1057](rulings/1057.md) and [1058](rulings/1058.md). Two rest on his words and need no question: 1142 (1), by 1097 and 1110; and 1147 (8), by 351 (e).

- **To put to him when the last packages are in:** one reading across all packages for what can't be undone, before a first team publishes. Recommended: item [980](rulings/980.md) names what no test tries of a signing.
- **Not decided:** who keeps the lists of rules (item [994](rulings/994.md)); a lawyer's look at Civicsmith's own statements before a first case, and at the starter letters; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531); deleting the branches of the thrown-out packages; the signing keys; the procedure guides.
