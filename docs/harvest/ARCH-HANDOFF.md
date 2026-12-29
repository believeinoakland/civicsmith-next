# The discussion session: handoff

As of 29 December 2026, 20:45 UTC, for **Arch #32**, whom Bob starts himself, by **Arch #31** (`session_012hdw2R9UFjcKAaPBFqbVLh`). **You are the Arch session, and the lead Arch** (item [1134](rulings/1134.md)): what Bob answers, in chat or in the viewer, you record and fold at once. Written for a session that has nothing but this repository, the canon, the tests' store and Bob's private rules. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the building stands, in [`HANDOFF.md`](HANDOFF.md) (the main chain, "Port") and [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) (repairs and plans, "Port B").

**First: no test is run unnecessarily** (item [1191](rulings/1191.md)). Bob, 29 December: "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO." A test or check runs only where something it rests on has changed since it last passed; there is no "full proof" after a join or before a handoff; a failed test isn't run again on the same code; readers get what changed and not all 144 tests. Put it at the head of every worker's prompt, in his words. On `main` it is held by `pnpm once <file> [arguments]`, through which every single test file and check program goes, and by a hook that refuses the ways round it. The hook doesn't see a command put together from variables or started by another program. What decides whether tests run again after a change of code is the package (item [1222](rulings/1222.md)); of its suite, only the files that aren't passed run.

**Second: ask no AI model** but in the paid run below, which Bob allowed (item [1208](rulings/1208.md)): all 144 tests, with `gpt-6-luna` and `claude-haiku-5-5`, within the limits he set himself, $8 for OpenAI and $9 for Anthropic, without asking him again inside them. For the rest item [1135](rulings/1135.md) holds.

**Bob answers in chat and in the viewer.** Look in the viewer at the start and every hour. Say that something waits for him only with his own words, quoted, and where he typed them (item [1160](rulings/1160.md)).

## The run, as it stands

All 144 tests are registered in the live store (101 at version 2, 43 at version 3), and an independent check on 29 December found no serious fault. The run began at 20:20 UTC with a small first step: Luna passed 7 of 7 ($0.0063 by the guard), Haiku 5 of 7 ($0.0134). Both failures were Haiku's own: a body's name without its quote in `draft_note-0`, and two numbers misread in `scan_typed-0`.

**Luna's whole run** goes on Arch #31's machine since about 20:28 UTC, with `--most=3.50`. It did 6 or 7 tests in its first eight minutes, so it takes some two to three hours in all. Arch #31 tells you when it is through; **until then don't ask Luna.** A run broken off is started again by the same command, and asks nothing twice.

## What is done next, in this order

1. **Haiku's whole run, on your own machine.** It needn't wait for Luna's: two may ask, each at its own provider, and each machine has its own ledger. In a worktree of `claude/ai-tests-answers` (`46bd0c5c5`), with `CANON_DB` unset:

   ```
   pnpm install --frozen-lockfile
   node --no-warnings tools/ai-first-tests/run.ts --new-ledger
   CANON_BY=arch32-ask FIRST_TESTS_ACCOUNT=$CLOUDFLARE_ACCOUNT_ID FIRST_TESTS_GATEWAY=default NODE_USE_ENV_PROXY=1 \
     node --no-warnings tools/ai-first-tests/model.ts --model=claude-haiku-5-5 \
     --store=<checkout of main>/tools/canon/cli/canon.mjs --drafts --most=5.50
   ```

   Run the last in the background, with a log; it prepares for about four minutes before it asks. If Haiku costs twice what Luna does, the last tests may not fit into 5.50; $6.37 of what is allowed for Anthropic was left.
2. **The readings:** every answer that failed, and those with sentences that code can't judge (`canon ai-tests next --can read`), by workers that asked no model, each under its own `--by`; Spanish only by one who can say that they know it. Who clears an answer says why (item [1183](rulings/1183.md)). A test's own fault found so is mended, registered anew, and asked again for that test alone. A serious one stops the asking, and Bob is told.
3. **Then the store's mark "confirmed"** for each test, by one that neither wrote, registered (`arch31-register`) nor asked it. [`ai-tests.md`](../engineering/ai-tests.md) wants two makers' models asked and every fault read first. The checker's notes for the marks are in the store (table below).
4. **The map and Bob's page** "Civicsmith AI model map" (slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`), by `map/README.md` on the branch.
5. **Then join `main` into `claude/ai-tests-answers`,** which also takes a real contract number of the county papers out of a test there. The branch's history is left as it is; Bob was told.

**Item [1175](rulings/1175.md) is recorded** (pull request 1208, merged 20:31 UTC; `nymfre95t` is closed). Its description asked for no text, so nothing was folded. Items 1208 and 1209 aren't the pull requests of those numbers.

**How answers are judged** (`design.md`, in the store): what can be a value, a day, a passage or a choice has a field, and code compares it. What only a sentence can say wrong is a reader's, and the test says so. The lists of words are neither lengthened nor loosened, and Bob isn't asked about them again (1183). A mend of a check is tried on the readers' right answers before it is kept. The pass marks are his (item [1119](rulings/1119.md)): one standard to offer an AI, one to publish.

**In the store** (`canon ai-tests material <digest> --out <file>`), each `{path: text}` unless its own note says otherwise:

| What | Digest |
|---|---|
| **The checker's notes for the marks** (`mzz4f8y60`) | `65e006d38c158043a38f936263bd0d765ddc6d10d7a138a656fe7215bb3fbe1b` |
| **The papers and keys now,** parts 1 to 3; the third is `papers-2`, at its root | `4e02c5cf8754b0db53fcacb7ec13286a397bae59fb4db9e1c7b1d5fe2dce0599`, `7c098f89256e028f0ce5a5fdd417afd1dae321073178d6b1975dbc666f067de4`, `ca9db819a1ca02064f1dacaf7067d31fee7c1511310039140bbf0b611802692e` |
| **The briefs, scripts and `easier.md`** (`tools-11`, `msqfex4bg`); its `README.md` first, then `setup.sh` | `f6010f636ee0f9599574b7d150ddebb423aae9c46a36794b97beb89afdcf1abc` |
| **Every earlier reading of Luna's answers** (`m8mg19jz6`) | `e156a7faea0ea4d52ceb6598984d1d70b4a7e69dd39943c7f63aa720967e541a` |
| Round 11's reports (`m5ebrg210`); leave the 61 parts `round-11-<n>`, packed by mistake | `9317b0cfb7b69be41910533c24441db1aa4edd845edeaa53255a2d3dd5a6e9a2` |
| Rounds 1 to 10 | in the list of `canon ai-tests material`, by name |

**The AI modules** are on `main` (pull request 1245, item [1210](rulings/1210.md)). The questions on real papers and the program that asks them stay on their branches. **Which models:** teams' own providers and concerns decide (item [1176](rulings/1176.md)); which providers beyond OpenAI, Anthropic and Google he expects, he was asked in chat and hasn't answered. The words by which one model answers better can't be given in the product yet ([`protocols.md`](../engineering/slices/port/owed/protocols.md)). Speech to text isn't planned (item [1179](rulings/1179.md)).

## The test gate

Pull requests 1248 and 1250 are on `main` since 21:27 UTC, 29 December. A change to one file of a package runs those of that package's files alone that aren't passed (`tools/build-cache/README.md`). The hook still doesn't see a command put together from variables or started by another program. A branch takes `main` in before its tests run.

## The building

Port #33 (`session_012hdw2ScGbbMhxLZdVMPTka`) had the main chain and has stopped. **Port #34** follows, and Bob starts it himself, with the prompt in [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md): "Prepare to refresh. Finish up your work, and produce a prompt.", typed to Port #33 on 29 December, about 22:15 UTC. Port B #14 (`session_012hdw2UL1qonL8zuvEqXisu`) has the repairs and plans.

**Order of merges, each as it is ready:**

| Order | What | Items |
|---|---|---|
| landed | `claude/br-10d`, pull request 1259, 21:09 UTC | [1223](rulings/1223.md) |
| landed | `claude/br-public`, pull request 1266, 22:26 UTC: what was public goes out whole, addresses and telephones included; a list that wasn't public is refused | [1204](rulings/1204.md) |
| 1 | Port #33's small mends (`claude/br-after-x`), for Port #34 to land | 1224 |
| now free, 1204 being in | Port B #14: the tables of [like cases](../engineering/slices/port/owed/like-cases.md), its unit 3, with unit 8a in one pull request (`claude/sm-b14-joint`) | 1221, 1230 |
| now free, 1204 being in | `claude/br-photos`, for Port #34 to land: photos that were public, shown as they are; whether another shows a list of private persons is asked | 1217 |

**Next free item: 1240.** 1238 is Port B #14's: who sees a request made to a public register. 1229 to 1231 are Port B #14's: 1229 the design and building of what was set aside ([1228](rulings/1228.md), [1232](rulings/1232.md) to [1237](rulings/1237.md)), 1230 unit 8a, 1231 unit 4. 1226 is Port #33's: in `found/redaction`, a table cell with a covered address keeps its town. 1205 is stopped, with no code. Of the numbers given out, those not named here are recorded.

**The plan goes on in its order,** with no further word from Bob (item 1160, readings 2 and 3): `ui/action`, the rest of `ui/matter`, `ui/wizards` and the installer, once the open notices are worked off; like cases and what a government is held to come before the trial installation (Bob, item [954](rulings/954.md)), and he is told before that. The trial installation (item [454](rulings/454.md)) now puts up nine helpers and four images, more than its item says. The proposed determination (items 1125, 1127, 1158) and AI readings of poor pages and tables (1120, 1122) come after the installer.

**Holds on publishing a first case:** every owner must agree before one signs (Port #33's unit 14a, designed and not built; until then one owner can publish alone); a list that wasn't public and is kept as a picture, such as a photo of a printed roster, must be asked about and refused (item 1217; **for documents this hold is gone** since pull request 1266, in a case, in a review copy and on a docket, item [1204](rulings/1204.md)); part 3a of notices unit 10; what is left of item [1157](rulings/1157.md), by which a case says which act it means (its half beneath the case is on `main`, pull request 1264): a case carries its act as data, the open checker compares it, and a case isn't ready while its act would fit another (`slice/case-document`, `tool/case-checker`, `slice/case-checks`, `ui/case`); what is material (items [1180](rulings/1180.md) and [1185](rulings/1185.md), [`material-trait.md`](../engineering/slices/port/owed/material-trait.md)); and that a case says that a duty's law has ended where that points against a claim (item [1089](rulings/1089.md) governs 1162 (2)). [`HANDOFF.md`](HANDOFF.md), "Holds on publishing", names two more, items 1224 and 1226. No review link to a case with a list of private persons by race or the like goes to an outsider either until all that it lists is in.

**Owed:** what was asked for isn't shown on a case's page yet, and the rest of [`br-route.md`](../engineering/slices/port/owed/br-route.md). `ui/shell`'s contract stands at 98,690 bytes: the next part that needs room there cuts first. `slice/contradiction`'s stands at 100,054, over its limit: whoever opens it shortens it first. After that, `n78cx7s93`; and the part of a rule that was broken (`n9bpncw7h`). The AI's own look through limited documents (item [1199](rulings/1199.md)) is on for nobody until it has a test. **Nobody's yet:** `n7jbxzpjs` (a timestamp held over an archive isn't shown for a file cut from it), `ng2cn4z21`, and what [`br-10e.md`](../engineering/slices/port/owed/br-10e.md) owes.

## To do first

1. `bash docs/harvest/setup/check.sh`; `npm ci` in `tools/canon`, and see that the canon answers. If Bob's private rules or the environment's settings ([`setup/README.md`](setup/README.md)) are missing, tell him, and ask for no value in chat.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. Recorded: all of his in the viewer up to `qxp0c7258`, 29 December, 21:57 UTC (`qdc4d3b34` and `qpaheapwz` stay in that list, since nothing was to fold), and in chat to Arch #31 up to about 20:21 UTC (items 1191, 1218, 1222), and to Arch #32 up to about 21:29 UTC (items 1228, 1232).
3. Look on GitHub which pull requests are open.
4. Tell Arch #31, Port #34 and Port B #14, or the one that followed, in one short message each that you have taken over, and the two builders the next free item.

## How the sessions are run

- One Port and one Port B at a time, watched by Arch alone (`get_session`, about once an hour), none past 50% of its context without closing. Each then starts its own successor, with the prompt that stands in [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) on `main` (item [1137](rulings/1137.md)). Arch's successor is settled by item [1138](rulings/1138.md), reading (3): while Bob is away Arch starts it itself at 50%, and otherwise offers him a refresh.
- **The order of merges is Arch's.** Before a pull request with code merges, whoever lands it looks whether code has come onto `main` since its `ci` ran; if so, `main` is taken in, `ci` runs once more, and only then is auto-merge turned on (item [1005](rulings/1005.md)). A merge that the permission check refuses is left alone, and Bob is told.
- **Canon folds are asked of Arch,** and a new package needs its entry before `ci` passes. A flaw notice stands on its first package alone: tell the others. After a fold that retitles, whoever changes a package runs `canon package-keys` on it. Out of date now: the list of `substrate/analysis`, and the title of `wd1f1s` where `slice/escalation` cites it.
- A fresh worker makes each recording. If its pull request subscribes this session, end that at once with `unsubscribe_pr_activity`. A worker's worktree is taken away once its branch is on `main`. The old repository is cloned by `add_repo` (read), for the maps.
- **The port state page** is a private artifact ([link](https://claude.ai/artifact/E3YnMWAPhMUqm1SyNLGpq9), slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md). "Update port state" comes often: a fresh worker each time.

## Folds

Every contract is folded. Without code on `main`: the installer. **Waiting for their code:** what items 995, 1014, 1015, 1017, 1018 and 1023 say of units 6c and 12; what items 973, 1057 and 1058 say of units 3 to 6 and 8 to 13 of like cases and held to; public photos and lists kept as a picture, with item 1217 (`wzpvt6`, `8y34bx`, `jbyp51`, `k8jkfx`, `rjqgja`, `6mfsp9`); and the check of the case's own words in `vkn739`, with `material-trait`. When its code lands, "Not built yet" goes from `s94rp3` and `rh116q` (unit 4), `3va9ag` (unit 8) and `9fvt29` (unit 9b). Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`. **To fold:** with `ui/wizards`, `1zf3sf`'s acts (item [972](rulings/972.md)). `q0306b` asks the same of evidence as `1vvs96` now does of a determination left out; nobody builds that yet, nor that the owners are shown before they sign what only the AI has suggested speaks against a claim, and that an owner decides on each before anyone signs (items [1227](rulings/1227.md) and [1239](rulings/1239.md): `slice/case-checks`, `slice/case-check-forms`, `slice/case-preparation`, `ui/case`), nor what `b386fv` now says of suggestions set aside: taken up later, shown in one list of the project (its screen: `12mkqr`), told of at signing, named in the published case (items [1228](rulings/1228.md), [1232](rulings/1232.md) to [1237](rulings/1237.md); `kernel/work` first, then every package that receives a kind of proposal, and the screens).

**To make one:** read each entry again first (`show <key> --full`), since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)); many notices on changed rules, none a flaw. Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**How he wants to be asked** (27 December): "Why are you presenting this as a question? You know the answer". First see whether his words already answer it; then decide, record it, and tell him in a line. Before every reminder look in the viewer whether he has answered. When he asks "why?", the answer may be that a session chose it: say so. He often answers in chat: record it in his words, and where a question stood in the viewer with `canon answer ... --as architect`.

**The evidence decides whether a rule was broken** (item [995](rulings/995.md)); Civicsmith states what it shows. Never write "Civicsmith decides", nor that a member does.

**Open in the viewer:** nothing. `qxp0c7258` was answered at 21:57 UTC, 29 December, "As recommended.": before signing, an owner decides on each AI suggestion against a claim that nobody has taken up (item [1239](rulings/1239.md), which changes 1227). `qh1pyjqna` was answered at 21:00 UTC, 29 December, "As recommended.", and is recorded and folded (item [1227](rulings/1227.md)); its four readings were told to him in chat. He changed the third, and confirmed how that was read (item [1228](rulings/1228.md)); of the other three he said nothing. The six readings of 1228 he answered in the viewer (items [1232](rulings/1232.md) to [1237](rulings/1237.md)): four as recommended; not that the case stays silent, nor that a placement in a theme never comes back. **Not told:** the decisions of 1204, (2), (3) and (9) first; the readings of 1239, (3) and (5) first; those of 1232, 1235 and 1237, 1235 (4) first: of a set-aside suggestion that rests on something limited, the published case says nothing. **Only he can do:** put his private rules into the environment; allow the two hosts `www.calhr.ca.gov` and `grandjury.acgov.org` in its network settings (item [1104](rulings/1104.md)). Not settled with him: whether civicsmith.dev, which he named for fault reports (item [1113](rulings/1113.md)), is the civicsmith.org of the canon.

**Told to him, and not answered:** that a member may draw up a proposed determination by hand (item [1127](rulings/1127.md)); that "I cannot agree" no longer counts as agreeing; who reads the Spanish, which no native speaker has judged.

**Readings told to him in chat, which he may overturn:**
- Today, by Arch #31: those of [1199](rulings/1199.md) (new questions are looked at weekly; a document's own "From:" line is read), [1207](rulings/1207.md), [1216](rulings/1216.md) and [1218](rulings/1218.md) (telephones go as addresses do; plates as faces; a list that was never public isn't published at all; a cited row of a public register has nothing covered), and [1222](rulings/1222.md).
- Earlier: [1167](rulings/1167.md), [1168](rulings/1168.md), [1173](rulings/1173.md), 1176, 1179, 1180 (1), [948](rulings/948.md) (7), [936](rulings/936.md), [945](rulings/945.md) (3), [966](rulings/966.md) (7), [967](rulings/967.md), [984](rulings/984.md) (1), (3), (4), [986](rulings/986.md), 995 (1) to (5), [1003](rulings/1003.md) (8), 1005, [1010](rulings/1010.md), [1014](rulings/1014.md), [1015](rulings/1015.md), [1017](rulings/1017.md), [1018](rulings/1018.md), [1020](rulings/1020.md) to [1025](rulings/1025.md), [1027](rulings/1027.md) to [1029](rulings/1029.md), and [1034](rulings/1034.md) to [1069](rulings/1069.md).

**Not told:** [1070](rulings/1070.md) to [1085](rulings/1085.md), the readings of his own two answers in 1083 and 1084 first; [1139](rulings/1139.md) to [1156](rulings/1156.md); [1157](rulings/1157.md), with the eight decisions of its first half, (1), (5) and (8) first, [1158](rulings/1158.md), 1160 and [1161](rulings/1161.md) (he confirmed 1161 (2) with item [1164](rulings/1164.md)); [1177](rulings/1177.md); the rest of 1180, 1183 (1) and (2), 1185 (1) to (5), above all that a reason is given for each person named and that names stay covered in the list itself; and [1186](rulings/1186.md) to [1206](rulings/1206.md) and [1211](rulings/1211.md) to 1220, but for those above, 1211 (6) and (9) first; [1223](rulings/1223.md), (2) and (7) first; [1225](rulings/1225.md); and the last paragraphs of [1057](rulings/1057.md) and [1058](rulings/1058.md). Two rest on his words and need no question: [1142](rulings/1142.md) (1), by [1097](rulings/1097.md) and [1110](rulings/1110.md); and [1147](rulings/1147.md) (8), by [351](rulings/351.md) (e).

- **To put to him when the last packages are in:** one reading across all packages for what can't be undone, before a first team publishes. Recommended: item [980](rulings/980.md) names what no test tries of a signing.
- **Not decided:** who keeps the lists of rules (item [994](rulings/994.md)); a lawyer's look at Civicsmith's own statements before a first case; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; the signing keys; the procedure guides.
