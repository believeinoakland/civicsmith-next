# The discussion session: handoff

As of 29 December 2026, 03:30 UTC, for **Arch #26**, which Bob made the lead Arch that day (it runs on another account), from Arch #25 (`session_01RAN5ekPtnjGmPKY7dQ62MC`), which has finished what it had begun and stopped. Arch #26 changed it at 04:04 UTC only where item [1135](rulings/1135.md) and that night's work made it untrue. **You are the Arch session:** what Bob answers, in chat or in the viewer, you record and fold at once, so that its notices go out. Written for a session that has nothing but this repository, the canon and Bob's private rules. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the building stands, in [`HANDOFF.md`](HANDOFF.md) (the main chain, "Port") and [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md) (repairs and plans, "Port B").

**Your work now is the map of AI models,** and it goes on without stopping, but **no model is asked for now** (item [1135](rulings/1135.md), below). Bob, 28 December, to Arch #22: "I keep telling you to keep making process on the mapping and testing, but you keep stopping. Why?" So a finished step leads into the next in the same turn; a report is no reason to end one, nor is an open question that blocks nothing; and where a turn must end, `send_later` wakes you to go on. What he wants is in items [1115](rulings/1115.md) to [1135](rulings/1135.md), the process in [`ai-process.md`](../engineering/ai-process.md), the map in [`ai-map.md`](../engineering/ai-map.md). The tests are on the branch `claude/ai-first-tests` alone: read `tools/ai-first-tests/README.md` and `audit/changed-*.md` there first. You go on without asking (1118), except that a run waits for Bob's word (1135); the rules' words, the pass marks, any new limit of money and code on `main` are his. Read what passed as well as what failed before you believe a score, and try three items before ten: nearly every new form had a fault of its own at first.

**Where it stands** (29 December 2026, 04:04 UTC). `claude/ai-first-tests` is at gate 30.1 (`68808ad05`), with everything of Arch #25 merged in. 144 tests are registered, 3 confirmed (`page_clear`, `page_worn`, `page_injected`). **`gpt-6-luna` was asked all 144, and all her 1,439 answers are read:** 107 tests stood, 37 needed a mend, and 459 faults of the tests are listed. The mends are being joined on `claude/arch-26-mend-score`, and aren't on `claude/ai-first-tests` yet. **Her figures are provisional** until the tests are confirmed; [`ai-map.md`](../engineering/ai-map.md) and Bob's page still show those of 28 December.

**What he wants now: stop testing models.** Bob, 29 December, 04:04 UTC (item [1135](rulings/1135.md)): "The workflows testing various models are only supposed to run once the AI modules and test infrastructure is fully debugged. But flaws are being found at every turn yet. So stop testing until the AI tests have themselves been fully tested and debugged, and corrected." So no model of any provider is asked, neither Luna nor Haiku; stand-ins and hand-written answers go on. **In this order** (items [1123](rulings/1123.md) to [1135](rulings/1135.md), design in [`ai-tests.md`](../engineering/ai-tests.md)):

1. **Debug and correct** the AI modules (the gate, the tester, the agent), the programs that ask and store, and the tests' questions, keys and scoring, without asking a model. Join the mends, and bring them onto `claude/ai-first-tests`. Then tell Bob that all is debugged: a run begins at his word.
2. **Only after his word:** `gpt-6-luna` the changed tests again, then `claude-haiku-5-5` all 144. Bob has said yes to $8 for Anthropic and $7 for OpenAI (item [1133](rulings/1133.md)); his own key has still to set them, and they aren't needed until then.
3. **How to ask, once he has said so:** `model.ts` in `tools/ai-first-tests`, the workflow for one model, as its README's step 5 says. It has run for real once, with no fault: about 35 seconds a test. A new machine wants `run.ts --new-ledger` once. One paid run at a time. Don't change the checkout that a run uses while it goes: every test loads the program anew.
4. **Read and confirm in one step,** after both have answered: a worker who wrote none of it reads all ten answers of both models, tries to prove the keys wrong, and confirms the test or proves it wrong. No round of three before it. Tests 33 to 36 were read and mended by Arch #25's workers, and so were the old scans' keys and the mends of 1130: another session confirms them. For those: a typed line on p17 of `scan_typed` fails a true copy in another reading order; nobody but its writer has read the new item 4 of `real_explore`; `audit/changed-29.1.md` and `changed-30.1.md` tell what still slips through.
5. **The map, then his page,** once ten are counted.
6. Speech to text (41): needs his word on the engines and what they cost, and recordings with a known text (`gaps.md`). Who reads the Spanish of `real_translation` is his to say too.

**In the store** (`canon ai-tests material <digest> --out <file>`; the list gives the digests): `mgxx5x218`, every reading and verdict of 28 and 29 December, with `materials.tsv` (which material and job each test on papers has), the protocols and `gaps.md`; the 36 briefs (`49e22f70`); the whole answers in four parts, "Arch 24". `papers-2` holds folders a, b and h, each needing a link `text` to `../text`. The money spent is all in the store, and nothing is held.

**For Bob, not asked:** the rows left in `tools/ai-first-tests/audit/for-bob.md` on that branch. He approved eight more on 29 December (item [1130](rulings/1130.md)), and those are done; of the rest most wait to see whether the clearer question helps. Told to him and not answered: that a member may draw up a proposed determination by hand (item [1127](rulings/1127.md)), and that "I cannot agree" no longer counts as agreeing.

Bob's private page, "Civicsmith AI model map" (slug `a6fc602c-8915-4e8b-9aaa-173f4643d14b`), is brought up to date after each counted stage, by `tools/ai-first-tests/map/README.md` on that branch. A copy of the canon from before the store's tables is in its private files, `backup/canon-2026-12-28-before-0004.tgz`; citations and uses aren't in it, since code makes them.

**The pass marks** are his since item [1119](rulings/1119.md): two standards, one to offer an AI and one to publish. 1115 to 1130 are folded where they needed it.

**No building was begun by Arch #25:** he gave it no word for "To do first" (4) or the order below. Meanwhile (a), the day of an act, came onto `main` with pull request 1147, from another session; what Bob told that session isn't known here.

Work was brought to a close. Bob, 27 December, to Arch #19: "we should stop taking on new work. The focus should be on finishing up what's been started." `main` holds every pull request up to 1149, and the one that brings item 1135. About a thousand notices are open, most of them from the folds of 28 December. **Next free item: 1136.** Bob's answers of 27 and 28 December after 15:11 UTC are folded and marked applied, as items 1086 to 1114. Nothing of them is built. Every merged pull request with code has its item, up to 1115 (item [1082](rulings/1082.md)).

## To do first

1. `bash docs/harvest/setup/check.sh`; `npm ci` in `tools/canon`, and see that the canon answers. Bob's private rules must be in your context, and the environment's settings in place: [`setup/README.md`](setup/README.md). If either is missing, tell him, and ask for no value in chat.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. Recorded: all of his up to `q3y7ttjq3`, 29 December, 03:33 UTC.
3. Look on GitHub whether any pull request is open, and at the heads of the branches named in the two handoffs.
4. Then give Port #30 and Port B #10 their go, each in one short message: that you have taken over, the next free item, and what each does first. Bob starts all three from [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md), you first.

## What comes first, in this order

Details, branches and notices stand in the two handoffs; only the order is here.

- **(a) The day of an act** (`ng9bjrcz0`, with `n3e2qxnzh`) is on `main` with pull request 1147.
- **(b) Unit 6b-2,** what a case is held to: written in part and not proven. It takes in `1vvs96`, `d35sdn` and `d738cc` before it lands (items [1095](rulings/1095.md), [1114](rulings/1114.md); flaw notice `n1nd7x4w1`). **Until it is on `main`, no case may be published from a copy of the program,** since it could rest on a paper that can't be published.
- **(c) Unit 8b,** escalations, with one known gap; then **9b,** the statement in a letter; and the small unit by which a member's reason takes no mark of a machine's draft (`nam4kt4v4`, `nnqmt961s`, `ng69xdpjq`, `n79cffr60`).
- **(d) Bob's two answers of 27 December, built:** the founder is never voted out (item [1083](rulings/1083.md); a flaw notice on `voteAdministratorRemoval` of `kernel/members`), and nobody removes the reasons given in an open vote (item [1084](rulings/1084.md); flaw notices on `expungeMemberWords` of `kernel/members` and `expungeWords` of `kernel/authority`). One small pull request holds both. The tests of what stands above the two packages run again.
- **(e) Port B:** `slice/counsel-packets`, unit B (`nzeddt6dh`, with `nb9920f73`); the assistant's tool for `substrate/analysis-proposals` (`n1jr9mq6e`); the call of `registerSentLetters` in `app/plane` (`n3127b7gv`), which can begin, since 8c is on `main`; after 8b `slice/plans`, then `slice/plan-replies` with the assistant's parts for plans. The text for the contract of `slice/plans`, `contract.B.diff`, is lost, and is written anew from `paper.md` and `left.md` on `claude/port-b8-scratch`. After 9b, `n78cx7s93`. The contract of `slice/contradiction` stands at 100,054 bytes, over its limit: whoever opens it shortens it first.
- **(f) Then** `ui/action`, the rest of `ui/matter`, `ui/wizards` and the installer. After them, before the trial installation (Bob, item [954](rulings/954.md)), [like cases](../engineering/slices/port/owed/like-cases.md) and [what a government is held to](../engineering/slices/port/owed/held-to.md), whose contracts are written (items [1057](rulings/1057.md), [1058](rulings/1058.md)).

(b) and (c) are the main chain's; who takes (d) is yours to say. What isn't started, like (f), waits for Bob's word that new work may begin: his prompts give it for (b) to (e) if he sends them as they stand. The trial installation (item [454](rulings/454.md)) now puts up nine helpers and four images, more than its item says.

**Nobody's yet:** `nw7g5vgd9` (what waits for the owner of an AI account is in no queue; a design is written), `n7jbxzpjs` (a timestamp held over an archive isn't shown for a file cut from it), `ng2cn4z21`, and what [`br-10e.md`](../engineering/slices/port/owed/br-10e.md) owes.

## How the sessions are run

- One Port and one Port B at a time, watched by Arch alone (`get_session`, about once an hour), none past 50% of its context without closing. Bob starts each successor until he says otherwise.
- **The order of merges is Arch's,** the main chain before a repair. **Before a pull request with code merges,** whoever lands it looks whether code has come onto `main` since its `ci` ran; if so, `main` is taken in, `ci` runs once more, and only then is auto-merge turned on (item [1005](rulings/1005.md)). A merge that the permission check refuses waits for Bob's word.
- **Canon folds are asked of Arch,** and a new package needs its entry before `ci` passes. A flaw notice stands on its first package alone: tell the others. After a fold that retitles, whoever changes a package runs `canon package-keys` on it. Out of date now: the list of `substrate/analysis`, and the title of `wd1f1s` where `slice/escalation` cites it.
- A fresh worker makes each recording. If its pull request subscribes this session, end that at once with `unsubscribe_pr_activity`. A worker's worktree is taken away once its branch is on `main`. The old repository is cloned by `add_repo` (read), for the maps.
- **The port state page** is a private artifact ([link](https://claude.ai/artifact/E3YnMWAPhMUqm1SyNLGpq9), slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md). "Update port state" comes often: a fresh worker each time.

## Folds

Every contract is folded. Without code on `main`: `plans`, `plan-replies` and the installer. **Waiting for their code:** what items 995, 1014, 1015, 1017, 1018 and 1023 say of units 6b-2, 6c, 8b, 9b and 12; `xr88q9` and `ej45e4`, built in filings, until `app/plane` calls `registerSentLetters`; those of items 973, 1057 and 1058 and `6mfsp9`, with like cases. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To fold:** with 6b-2, the sentence for `c02xkd` on what a case does with an old reason that says whether a rule was followed (`njh17h8dw`): the text asked for leaves it out and says so, the program refuses the case, and nobody has settled which; with 8b, the sentences for `kx7enk` and `62dj9f`, once its code is read. Both stand under `scratch/p29/units/` on `claude/p29-scratch`, `br-6b2` and `br-8b`, `for-arch.md`. With `ui/wizards`, `1zf3sf`'s acts (item [972](rulings/972.md)). **8b takes `wd1f1s` as it reads now** (item [1085](rulings/1085.md)): the system never offers the reason for opening an escalation.

**To make one:** read each entry again first (`show <key> --full`), since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon applied <question> <change> --as architect`.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address (item [790](rulings/790.md)); many notices on changed rules, none a flaw. Court orders are out ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)), and no prompt may call them open.

## With Bob

**How he wants to be asked** (27 December): "Why are you presenting this as a question? You know the answer". First see whether his words already answer it; then decide, record it, and tell him in a line. Before every reminder look in the viewer whether he has answered.

**The evidence decides whether a rule was broken** (item [995](rulings/995.md)); Civicsmith states what it shows. Never write "Civicsmith decides", nor that a member does.

**Open in the viewer:** nothing. `q0r41ze4g`, four more mends of the AI tests, he answered on 29 December, 04:04 UTC ("As recommended."); it has still to be recorded. He approved the three changes to the Foundation, `cakxx5xdx` among them. He often answers in chat: record it in his words with `canon answer ... --as architect`.

**Only he can do:** raise the limits of money in the tests' store, which he set on 29 December (not needed until a run may begin, item [1135](rulings/1135.md)); allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md)). Not settled with him: whether civicsmith.dev, which he named for fault reports (item [1113](rulings/1113.md)), is the civicsmith.org of the canon.

**Readings told to him in chat, which he may overturn:** [948](rulings/948.md) (7), [936](rulings/936.md), [945](rulings/945.md) (3), [966](rulings/966.md) (7), [967](rulings/967.md), [984](rulings/984.md) (1), (3), (4), [986](rulings/986.md), [995](rulings/995.md) (1) to (5), [1003](rulings/1003.md) (8), [1005](rulings/1005.md), [1010](rulings/1010.md), [1014](rulings/1014.md), [1015](rulings/1015.md), [1017](rulings/1017.md), [1018](rulings/1018.md), [1020](rulings/1020.md) to [1025](rulings/1025.md), [1027](rulings/1027.md) to [1029](rulings/1029.md), and [1034](rulings/1034.md) to [1069](rulings/1069.md). **Not told:** [1070](rulings/1070.md) to [1085](rulings/1085.md), the readings of his own two answers in 1083 and 1084 first.

- **A real AI** (item [952](rulings/952.md)): models of OpenAI, Anthropic and Google answer through Cloudflare's gateway, each within limits. On `claude/ai-first-tests` alone, with the two rules of item [1094](rulings/1094.md).
- **To put to him when the last packages are in:** one reading across all packages for what can't be undone, before a first team publishes. Recommended: item [980](rulings/980.md) names what no test tries of a signing.
- **Not decided:** who keeps the lists of rules (item [994](rulings/994.md)); a lawyer's look at Civicsmith's own statements before a first case; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; the signing keys; the procedure guides.
