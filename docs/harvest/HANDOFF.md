# Civicsmith re-architecture: handoff

> **No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO."
>
> Tests run only through the record (`pnpm check <package>`, `pnpm test`), never round it; `node --test <file>` for the one file being changed, once after the change. No run "to be sure", none on `main` or beside it to compare, none after a merge of `main` for code that didn't change: `ci` does that. A reader reads. `runs/worker.md` says it to every worker, at its head.

As of 29 December 2026, 17:20 UTC, by Port #31 (`session_012hdw2SoZ11CrgAyFpLQynM`, depth 25), for **Port #32**. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "Under the guidelines provided in your last prompt, continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." What it covers: item [1160](rulings/1160.md). Questions go into the viewer, and the work that doesn't hang on one goes on (item [1138](rulings/1138.md)).

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p31-scratch`: `runs/` below is its folder `scratch/p31/runs/`, `units/` is `scratch/p31/units/units/`. What happened, newest last: `runs/todo-p31.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. A path under `/home/user` or `/tmp` in the notes is of a container you can't see.

## First of all: what is open

Nothing of Port #31 runs any more, but the merge of 1217.

Each pull request: `gh api repos/believeinoakland/civicsmith-next/pulls/<number> --jq '"\(.state) \(.merged_at) \(.head.sha)"'`. If it is merged, see that the notices of `units/<unit>/ids.txt` are closed, and leave the rest of its row.

| What you find | What to do |
|---|---|
| **1208,** `claude/br-people-1`: people in a published case, part 1. Head `0d8cefab1` | Three readers each found leaks in the copy's text, all of one cause: file and text were made by two programs. Now the text is read from the copy's own file (`825e5ceec`, `8e22fc7ab`; why: `units/br-people-1/findings-3.md`, "The shape"). **Your first piece:** a blind reading of the **whole** path, by somebody new. One was begun and stopped: how far it got, and what it suspects and has not settled, which is taken first, is in `units/br-people-1/findings-4.md`; what was changed, and what to doubt, in `account-text.md` beside it. If it finds nothing: `runs/merge26.sh 1208` with the 14 notices of `ids.txt`. If anything: mended, and read whole again by somebody new, until one finds nothing |
| **1217,** `claude/br-10f`: what came of an act, and the escalation (10f, first half). Head `578df570c`, item 1188 | Read twice; it merges once `ci` passes. See whether it has. It closes no notice. If it is still open: `runs/merge26.sh 1217`. The keyboard's place moves with each form now, on every screen (`ui/shell`); that wasn't tried with a screen reader |
| **`claude/br-route`,** `dde2e8fcd` at 17:20 UTC: asked work, part 1: a request stands in the asker's own queue. No pull request. Item 1189 | Stopped where `units/br-route/left.md` says. Finish what it leaves of part 1; then a blind reading, starting with what that page says to doubt first; then the pull request with its `body.md`. `np97jx0rb` stays open until part 2 |
| **`claude/br-proposed`,** `f27833b10`: a member decides on Calculation what is proposed in analysis. No pull request, no number: ask Arch | A blind reading (`units/br-proposed/left.md`), then the pull request. Closes `nbdcscfsc`, `n6fgz3wrx` |
| **1219,** Port B's, in `kernel/store` (item 1186): one of three causes of a slow case in `ci` | It merges once, right after 1211, and rightly runs nearly all suites again: land no code just before it |
| **`nxm6pafvn`** and **`nks0t6wat`,** the other two causes, in our packages | Small, beside the main line: `lay` of `slice/norm-answers` judges the whole list of questions at each reading; the test world of `slice/success-records` works everything out anew |

## What Port #31 brought

Unit 6b-2 of the rebuild came in with 1181 (item [1156](rulings/1156.md)) as this session began. Since then, all on 29 December:

| Pull request | What | Item |
|---|---|---|
| 1191 | 9b-3: the case behind a letter that says "not followed" | [1163](rulings/1163.md) |
| 1192 | a duty that ended with its law has no due day in a case | [1162](rulings/1162.md) |
| 1201 | the dates of an action whose law ended | [1168](rulings/1168.md) |
| 1206 | the page on an act: the days it goes by, papers not read whole | [1170](rulings/1170.md) |
| 1207 | what waits for an AI account's owner is in their queue | [1171](rulings/1171.md) |
| 1204 | people in a published case, part 2a: what finds the columns | [1172](rulings/1172.md) |
| 1210 | lists that ask about words the law leaves open (`spirit.md`, part 1) | 1174 |
| 1213 | a date and an analysis asked of the assistant | [1178](rulings/1178.md) |
| 1215 | a law's end is asked only once a date's day is over | 1184 |
| 1216 | thanks name the rule and its part | 1187 |

Of the open notices 209 were closed as already met. 471 are open at 17:20 UTC.

**What a case can bear:** an installed copy gives one call 300 seconds of computing, so some 170 rules in one case, by reckoning and not tried. (This page said 16.)

## Holds on publishing

No case is published from a copy of the program, and no review link to a case with a list of private persons by race or the like is given to an outsider, until all of these are on `main`:

| Hold | Why |
|---|---|
| **Part 3a** of notices unit 10 | a register's row, a review copy or a claim beside a covered row still tells who somebody is |
| **Every column of such a list shown to the member** in part 2b, covered or not, or 2a widened (item [1172](rulings/1172.md)) | 2a doesn't propose postal codes, employers, job titles, firms, nor officers who are merely listed; item [984](rulings/984.md) covers "the names, and anything else that tells who they are" |
| **Unit `material-trait`** (items [1180](rulings/1180.md), [1185](rulings/1185.md)) | race and the like stay readable though not material |
| **Unit `act-named`** (item [1157](rulings/1157.md)) | a case can't say which of two like acts it speaks of |
| `nn6p5zymg` (notices unit 12) | a case doesn't say that a cited duty's law had ended, where that points against a claim |
| `njgrz556e` (`slice/case-evidence`) | an end of a law that the owner can't see gives a wrong day |
| `n0725y7e7` (`slice/renditions`) | a photo marked before members were asked about such lists counts as looked at |

## What is left, in order

The numbers 6 to 12 with a letter name units of the rebuild, and "notices unit" those of the plan for the open notices, `units/notices/plan-31.md`, each with its page `unit-<n>.md`: two different lists.

### 1. The main line, one after another

Each opens the case's packages and changes the published form, which is free only until a first case is signed.

| Unit | What to know | Open |
|---|---|---|
| **10, part 2b:** found and covered well | After 1208, on its paper `case-people-answers.md` (on that branch). Read `units/br-people-2a/left.md` and point 3 of `units/br-people-1/left.md` first. Two things go before the paper: every column is shown to the member (above), and a column of race or the like **can** be covered, since §1, §4 and §5 still say that it always stays (item 1180). The worker adds to the paper `both` and the missing reader of headings. `njgrz556e` goes with it | 36, all of unit 10 |
| **10, part 3a:** rows, what the case tells, review copies | With `n0725y7e7`, and `npccwqyzk` and `ndpp1n2z6` of the docket. §5's refusal of a name beside its own covered row changes as `material-trait.md` has it | |
| **`material-trait`** | [`material-trait.md`](../engineering/slices/port/owed/material-trait.md): best built along with 2b and 3a, which open the same packages; at the latest after 3a | the notices of `ew2jnz`, `2d7jtz` |
| **`act-named`** | [`act-named.md`](../engineering/slices/port/owed/act-named.md). It calls `qy8bfg5vf` open: that is answered, by 1180 and 1185 | its flaws, some 12 |
| **10, parts 3b and 4** | the calculation's table; a name or a title | |
| **11,** what a case states is held to evidence | Two workers in turn. New: `n817c8gtv` (`ui/case`), and what `supportOf` of `slice/basis` now gives `ntzkmesay`. The second report in `nv0t7k1dz` is part 4's | 20 |
| **12,** what is left out, and the choice of what goes in | A page of design first, then two workers in turn. New: `nn6p5zymg`. 6b-2 names a *rule* left out; evidence left out is still to do | 64 |
| **13,** facts and opinion, marked and confirmed | After a page of design | 33 |
| **14,** every owner agrees before one signs | After a table of states | 25 |
| **15,** a timestamp held over an archive | `n7jbxzpjs`. A design first; anywhere among 10 to 14 | 1 |

### 2. Beside it, where the packages don't meet

- **Asked work,** `docs/engineering/slices/contracts/asked-work.md` on `claude/br-route`, §11; each part a pull request. After part 1: **2,** the assistant started on a request (closes `np97jx0rb`); **4,** shared with the project; **3,** beside the button. Bob answered `qvs1ad53m` "As recommended.": the project's joined members see a request, and the first who takes it has it. So 4 may be built; what it needs is in `units/br-route/left.md`. **5,** options for a plan: whoever lands second of part 1 and Port B's `slice/plan-replies` adds the row for `PLAN_WORK` to `packages/app/plane/src/asked.ts`, or the program doesn't start.
- **Some 100 notices are newer than the plan,** most of them from today's folds: a worker sorts them into these units. In none yet, besides the two above: `n398sbkkq` (`substrate/obligations`: a member who sees a part isn't told of a change).
- **Found on the way:** nine acts that ask for work have no button (`asked-work.md` §3), and `wizard_script` stands in no row of `WORK_TAKEN`.

Closed or met: notices units 1 to 8, 16, 17 and 18; of 9 only `nmch2mazq` is left, which waits for the proposed determination. Why others stay open: `units/notices/plan-31.md`, D and E, and `units/notices/others.md`.

### 3. The rest of the rebuild

It follows the open notices with no further word from Bob (item [1160](rulings/1160.md), reading 2), and what stands by itself may begin sooner where a place is free and no package is shared.

| Unit | What to know | Waits for |
|---|---|---|
| **10d** the case inside the team: `ui/case` | The owners choose the rules of a case, each named with its part; until then a case made from the screens states no rule. [`br-6b2.md`](../engineering/slices/port/owed/br-6b2.md), and "For 10d and 10e" in `units/br-10b/left.md`. Closes `nwzz8bc5z`; it owes the work of `nn7cedef0` too, with 6c, though that notice was closed with 1181 | not beside a part of the main line that opens `ui/case` |
| **10f, second half** | `docs/engineering/slices/port/owed/br-10f.md` on `claude/br-10f`. By itself: successes, carrying one, a harm put right or a cure into a case, and an amount from a fact about money | 1217. Attaching an action, judging a reply and "Start a letter": `ui/action` |
| **6c** the act undone, in the form of a case | It counts as putting the breach right (item [1099](rulings/1099.md)). Closes `ntsmyr4nb`, `nf2fqb2tv`, `n0m2dvfqg` | nothing |
| **12a** the bridge comes out; **12b** the answer's names | `determinations-answers.md` §8, `action-answers.md` §8. 12a also takes out the member's claim and the override of `slice/action` and `slice/action-keeping` (`n8a0z9sch`, `n3a1at4cm`, `nyk1nzg2j`) | 10d, 10f |
| **11** Oakland's four lists, and California's drafts | `units/br-11/left.md`. The check on lists is mended (1210), and draft 3 goes on. Drafts 4 and 8 are refused still: [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md). What the case says of open words: part 2 of [`spirit.md`](../engineering/slices/port/owed/spirit.md) | Oakland's: the City's published code, which the environment can't reach |

Still owed by [`br-10e.md`](../engineering/slices/port/owed/br-10e.md): a question asked for what is missing doesn't lead back to its rule, a listing doesn't tell a withheld outcome from none stated, and no project leads to `/app/matter/new/<project>`. Jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md) are made in the units that open their packages.

### 4. Then the chain

Each once the one before is on `main`; **each must take the rebuild in**: where it reads an outcome that a member gave, or lets a member word a breach, it takes Civicsmith's statement.

| | Read first, and settle | Closes |
|---|---|---|
| **The action screens,** `claude/ui-action`, `617d1410d` | `c415b81c4` is unread. From `slice/counsel-packets` as it is on `main`: `nextOf` passes on a theory's `proposal`, and the screens take `removed` and the refusal `words_accuse`. Its themes in `ui/projects` take `wentFrom` of `src/parts.ts` as 1019 has it | `n5w88mr6x`, `nv120jh7x`, `nkwt7qdap`, `nnz21vspy`, `n17t11jda`, `n66sn2186` |
| **The matter screens** | Unit 10f. The plan screen and the team's own rules (part 4 of `claude/ui-matter`, `d797d74c0`) wait for Port B's plans | |
| **The wizards,** `ui/wizards` | Every screen its scripts name comes first. Arch folds `1zf3sf` with it | |
| **The installer** | Not begun | |

**After the installer,** the two features: first the **proposed determination** (items [1125](rulings/1125.md), [1127](rulings/1127.md), and [1158](rulings/1158.md) for that of a law's spirit), then **poor pages and tables read by AIs** (items [1120](rulings/1120.md), [1122](rulings/1122.md)). Each is planned first, and no AI is asked. If a unit before needs one of them, tell Arch.

**After the main chain, before the trial installation** (item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), and [what a government is held to](../engineering/slices/port/owed/held-to.md), with `nb76wtw12`, `nnkpxzfxq`, `n8razm03h`, `n3en6n9g3` and the rest of `n72a0thfv`. **Then:** the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

**Not ours:** `slice/counsel-packets`, `slice/plans` (1211), `slice/plan-replies`, the assistant with `ui/ai` (Port B's); the tests of AI models (Arch's).

**A records worker's:** the pages in `port/owed/` since 1059 aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet.

## For Arch: decisions and texts not numbered or folded yet

Technical, by Port #31, none of it Bob's words. The numbers named here were given by Arch.

| What | Where it stands |
|---|---|
| 1208, by its parts; `6mfsp9`, `277yj4`, `23w6jr` | `units/br-people/body.md` and `units/br-people-1/body.md`; its paper's seventh decision is settled by items 1180 and 1185 |
| 1210 (1174), 1215 (1184), 1216 (1187: `kcwkwe`), 1217 (1188: none) | the descriptions of the pull requests |
| Asked work, part 1 (1189): `y3drm9`, `epwtsj`, `6mjkke`, a new rule under `k45v2e`; with part 4 `72p2gr` | `units/br-route/body.md` |
| `claude/br-proposed`: `x6e7zq` | `units/br-proposed/body.md` |

The decisions of Ports #23 to #29 stand in the rulings up to [1082](rulings/1082.md), and in this page as it was: `git show 2ce60bdff:docs/harvest/HANDOFF.md`, "Decisions that stand".

## What was learned

- **A leak found three times is a shape to change, not to mend again.** In 1208 every leak of the copy's text came of a second program guessing what the first had covered.
- **A reading that finds something is read again by somebody new,** the reader's own mends with it, until one finds nothing. What decides what is published most of all.
- **The permission check refused a merge that held a commit only its writer had read** (1210). It was right, and the reading then found that the commit mended nothing. A refused merge is left alone, Arch is told, and what nobody read is looked for first.
- **A storage timeout in `ci` was a real cost of the code** (1215): each firing had become three times as dear. So look for the cause before calling it the machine, and don't quiet it with rests in the test. A test that is only slow beside others on a crowded machine is no fault either: the suites of the case and of `slice/success-records` go one at a time.
- **`pnpm install` without `--frozen-lockfile` cuts `pnpm-lock.yaml`.** Look at that file before a commit. **`ci` runs biome over `CLAUDE.md` files too,** and stops where a new type with codes has no words in `edge/words`.
- **The second session merges as well,** so `main` moves between a green `ci` and the merge: `runs/merge26.sh` takes it in and lets `ci` run again. Start one such run at a time. `edge/words` and `app/plane` meet most often.

## Holds

- **Those on publishing,** above.
- **No AI is asked,** of any provider (item [1135](rulings/1135.md): "So stop testing until the AI tests have themselves been fully tested and debugged, and corrected.").
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **The report of a fault** is built just before the first general release (item [1113](rulings/1113.md)).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** by `contract.ts` on `main`: `substrate/money` 99,998, `substrate/norms`, `substrate/time` and `intake/capture` 99,993, `slice/contradiction` 99,991, `intake/text` 99,973, `slice/find` 99,519, `intake/interpretation` 99,507, `slice/project-stances` 98,977, `slice/docket` 97,033; and `slice/case-facts` 96,005 with 1208. Whoever opens one shortens its comments first.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

**No question of any session is open in the viewer** at 17:15 UTC: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. No unit above waits for a word of his. That something waits for him is written only with his own words, and where he typed them (item [1160](rulings/1160.md)).

- **Port #32's start:** he typed to Port #31 on 29 December, 17:10 UTC: "Produce a prompt for Port #32 once the handoff is on main". He gets it in that chat and starts Port #32 with it.
- **Before the trial installation** he is told first (item 1160, reading 4); so before anything of money or accounts.
- **Only he can do:** allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md): "As recommended."; then `nnnrew9xp` is a small job); and [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Reserved by him:** the browser tool: "shouldn't be listed in the browser stores until I've confirmed that it's ready for general release" (in the viewer, 22 December, item [377](rulings/377.md)). Secret scanning by GitHub: "Extensive experience indicates that no scanning is needed." (to Port #7, 23 December, item [422](rulings/422.md)).

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Arch alone numbers them, from the pull requests' descriptions; the newest on `main` is 1185, with 1174, 1177, 1184 and 1186 to 1189 still to come |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p31-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p31/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/392095094870/scratchpad` by `S`, and `session_012hdw2SoZ11CrgAyFpLQynM` by your session's id. (3) In `runs/save.sh` change p31 and "Port #31" to your number, and in `runs/worker.md` "Port #31"; begin your own list, `todo-p32.md`. (4) The first paragraph of `runs/later.md`, to which every worker is sent, is written for you: bring it up to `main` where that has moved |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, the standing text that binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/br-*/` for the rebuild, `units/notices/` for the notices (`plan-31.md` first): `left.md`, `findings.md`, and `body.md` for the pull request. What Bob's items 1083 to 1129 ask of each unit: `units/rulings-1083-1129.md`. The older chain's are in `six-pieces/<unit>/`, the screens' under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| Bob's two private pages | Port state, slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`; the AI model map, slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`. How each is updated: `units/pages/left.md`, and [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | Arch #30, `session_012hdw2R4xeDef5HRbuLHDJZ`; Arch #31 follows it and will write to you, or [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) names it. It numbers decisions, folds, and orders the merges: ask it for a number for each merge with code |
| The second session | Port B #11, with `slice/plans` (1211) and then `slice/plan-replies`. You never write to it or to its successor; what one needs of the other goes through Arch |
