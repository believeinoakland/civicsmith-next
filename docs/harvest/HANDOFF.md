# Civicsmith re-architecture: handoff

As of 29 December 2026, 11:30 UTC, by Port #30 (`session_012hdw2TyovgHuAsG25wkDvf`, depth 24), for **Port #31**. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

**Bob's word for the work,** typed to Port #30 on 29 December 2026, 02:27 UTC: "continue Civicsmith development, including the porting process and addressing the many notices that have built up since the last Port session ran." He is away since later that morning (item [1138](rulings/1138.md)): questions wait in the viewer, and the work that doesn't hang on one goes on.

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p30-scratch`: `runs/` below is its folder `scratch/p30/runs/`, `units/` is `scratch/p30/units/units/`. What happened, newest last: `runs/todo-p30.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. A path under `/home/user` or `/tmp` in the notes is of a container you can't see.

## What is on `main`

The rebuild by which the evidence decides whether a rule was broken (item [995](rulings/995.md)), but for 9b-3, 10d, 10f, 6c, 12 and, unless it has merged since, 6b-2. Port #30 brought six pull requests, all merged on 29 December:

| Pull request | What | Item |
|---|---|---|
| 1147 | the day of an act is told in the place's own time | [1139](rulings/1139.md) |
| 1157 | 8b: an escalation begins, goes on and ends by what the evidence shows | [1146](rulings/1146.md) |
| 1163 | a member's reason for an act takes no mark of a machine's draft | [1149](rulings/1149.md) |
| 1169 | 9b-1: a letter never says in the team's own words whether a rule was followed | [1153](rulings/1153.md) |
| 1162 | an outcome names the part of the rule it speaks of, and what wasn't looked at | [1154](rulings/1154.md) |
| 1176 | 9b-2: Civicsmith's own statement in a letter or a filing, whole or not at all | [1155](rulings/1155.md) |

The design is [`civicsmith-states-breach.md`](../engineering/slices/port/owed/civicsmith-states-breach.md); each group has its paper in `docs/engineering/slices/contracts/`: [`determinations-answers.md`](../engineering/slices/contracts/determinations-answers.md) (3b, 12), [`case-held-answers.md`](../engineering/slices/contracts/case-held-answers.md) (6), [`action-answers.md`](../engineering/slices/contracts/action-answers.md) (8, 9), [`screens-answers.md`](../engineering/slices/contracts/screens-answers.md) (10).

## What is left, in order

> **Three holds on publishing.** Until 6b-2 is on `main`, no case may be published from a copy of the program: it could rest on a paper that it can't publish. Once GitHub shows it merged, that hold is over. The second stands either way: until part 3a of notices unit 10 is on `main`, no case that relies on a list of private persons by race or the like is published, nor is a review link to one given to an outsider: it would show who they are. The third: until unit `act-named` is on `main`, no case is published at all, since it couldn't say which of two like acts it speaks of (item [1157](rulings/1157.md)).

The numbers 6 to 12 name units of the rebuild, and "notices unit" those of the plan for the open notices (`units/notices/plan.md`): two different lists.

### 1. Unit 6b-2: a case states what the evidence shows of a rule

**First see whether it has merged:** `gh api 'repos/believeinoakland/civicsmith-next/pulls?state=all&head=believeinoakland:claude/br-6b2' --jq '.[]|"\(.number) \(.state) \(.merged_at)"'`.

| What you find | What to do |
|---|---|
| **Merged** | See that its notices are closed: Port #30's script closes them only after a merge that it lived to see. Those of `units/br-6b2/close.txt` (85) that are still open: `canon notices-done "$(cat close.txt)" --by <number>`. Then unit 9b-3 |
| **Open** | `bash runs/merge26.sh <number> "$(cat close.txt)"`, in the background: it waits for `ci`, takes `main` in where it must, merges, and closes the notices. If `ci` fails: `runs/cifail.sh <number>` |
| **No pull request** | `claude/br-6b2` was at `a108e8f53` at 11:11 UTC, with `main` in it, read whole by two and once more by a third. It lacks only the speed, `claude/br-6b2-fast`, `082683d71`, read without a fault. How they join, which suites run and what is left: `units/br-6b2/land/left.md`. The description is `units/br-6b2/body.md` |

**What it can bear:** a case with one rule is checked in 2 seconds and prepared in 4, one with five in 4.4 and 10.7, on an idle machine. A Durable Object is given 30, so some 16 rules in one case are the bound, by reckoning and not tried. The next cost is `kernel/store`, which judges each text anew at every read: `units/br-6b2/fast/account.md`. Nobody has begun that.

For Arch, once it is merged: the five texts under "For the canon" in the description. `claude/br-6b2-d`, `claude/br-6b2-part` and `claude/br-6b2-read` hold nothing more.

### 2. Unit 9b-3: the case behind a letter

It can begin the moment 6b-2 is on `main`. `app/plane` gives `cases` (`CasesStating` of `slice/action-keeping`): which published or held case states the same act, rule and part. All else is built: `units/br-9b/left.md`. Until it is in, no letter says "not followed" (item [1107](rulings/1107.md)). It serves the team's own cases, and doesn't wait for another team's: Bob has answered `qy34mxaqn` (item [1157](rulings/1157.md)), and that comes with unit `act-named` ([`act-named.md`](../engineering/slices/port/owed/act-named.md)), after part 3a of notices unit 10.

### 3. The open notices

666 are open at 11:25 UTC, 6b-2's 85 among them. Each notices unit has its page, `units/notices/unit-<n>.md`. Where a page points to `raw/`, which isn't saved, the notice itself is read: `canon notices <package>`.

**The main line, one after another,** since each opens the case's packages and changes the published form, which is free only until a first case is signed:

| Notices unit | Where it stands | Open |
|---|---|---|
| **10,** people in a published case | **First after 6b-2,** and part 1 can go beside 9b-3. The paper is `case-people-answers.md` on `claude/br-people`, `1be566449`, read twice; part 1's writer reads its last mends first. Parts 1, 2a, 2b, 3a, 3b, 4, in this order; 2a may go beside 1. Start with `units/br-people/left.md`. Look for Bob's answer to `qy8bfg5vf` before 3a. It closes `npccwqyzk` and `ndpp1n2z6` too, which the unit's page doesn't name | 34 |
| **`act-named`,** a case says exactly which act it speaks of (not one of the notices plan's units) | On paper: [`act-named.md`](../engineering/slices/port/owed/act-named.md), item [1157](rulings/1157.md). After part 3a of unit 10, and in any case before a first case is published | its flaw notices |
| **11,** what a case states is held to evidence | Two workers in turn. `n817c8gtv` (`ui/case`) and the second report in `nv0t7k1dz` belong to it or to unit 10's part 4: look at both | 19 |
| **12,** what is left out, and the choice of what goes in | A page of design first, then two workers in turn. 6b-2 names a *rule* left out; evidence left out is still to do | 63 |
| **13,** facts and opinion, marked and confirmed | After a page of design | 33 |
| **14,** every owner agrees before one signs | After a table of states | 25 |

**Beside that line,** where the packages don't meet:

| Notices unit | What is left of it |
|---|---|
| **8,** what a record of actions says; a law that ended | Its flaw `n7tj85p2b` is on `main` (1163). Left are the dates of an action whose law ended (`1b41t1`: `nm5j47rf4`, `nnct5v8dq`, `nbnhx4b8m`) and one line in the worlds of two tests (`nsexf7gv1`, `n271fb665`) |
| **9,** an outcome names its part, inside the team | 16 of 23 closed with 1162. Left: `nqecbaaxz`, `nmxfs5m92`, `new3ajvqs`, `nmch2mazq`, `nvy5aycg6`, and the thanks that name their part, `nna8bctmm`, `nd0t8m91a`. After 6b-2 |
| **6,** an AI account's matters in the queue | `nw7g5vgd9`, by `runs/notes/design-nw7g5vgd9.md`, its point 2 alone. After 6b-2, since both change `app/plane` |
| **15,** a timestamp held over an archive | `n7jbxzpjs`. A design first; it stands in the main line, anywhere among 10 to 14 |

**The second session's:** notices units 1, 2, 3, 4 and 7, `close-now.md`, and Port B's repairs, all on `main`; what it left is in [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). Unit 5 came in with 1162. **What that page leaves to us:** a case can say "Fell due" of a duty that ended with its law (notices of 1152 on `slice/case-checks`, `slice/action-dates`, `ui/subjects`); `nbxh6a7e9` (`ui/subjects` has no button for the assistant's work in analysis). **In no unit:** `n7bb45kqx` (`substrate/calendar`), `nfzahd6gp` (`substrate/obligations`), `ng2cn4z21` (`slice/norm-answers`), `n25qmzy15` (`slice/success-records`; look whether 6b-2 met it).

**Some 150 are newer than the plan** (02:45 UTC) and in none of its pages. A worker sorts them beside the first unit, into these units or units of their own, as `units/notices/plan.md` did the rest. Why others stay open: `units/notices/others.md`.

### 4. The rest of the rebuild

This and the chain after it wait for Bob's word. Ask him for it in the viewer in good time, before the notices units run out; nobody has yet.

| Unit | What to know | Waits for |
|---|---|---|
| **10d** the case inside the team: `ui/case` | The owners choose the rules of a case, each named with its part; until then a case made from the screens states no rule. `br-6b2.md` in `port/owed/`, which comes with 6b-2, and "For 10d and 10e" in `units/br-10b/left.md`. Closes `nwzz8bc5z`, and `nn7cedef0` with 6c. Not beside a part of notices unit 10 that opens `ui/case` | 6b-2 |
| **10f** what came of it, and the escalation: `ui/matter` | "For 10f" in `units/br-10b/left.md` and `units/br-10a/left.md`, and [`br-8b.md`](../engineering/slices/port/owed/br-8b.md); with it the row `change_pursuit` of `ui/home`. What `claude/ui-matter-begun` holds is read before it is taken | nothing; its links to letters: `ui/action` |
| **6c** the act undone, in the form of a case | Bob: it counts as putting the breach right (item [1099](rulings/1099.md)). Closes `ntsmyr4nb`, `nf2fqb2tv`, `n0m2dvfqg` | 6b-2 |
| **12a** the bridge comes out; **12b** the answer's names | `determinations-answers.md` §8, `action-answers.md` §8. 12a also takes out the member's claim and the override of `slice/action` and `slice/action-keeping` (`n8a0z9sch`, `n3a1at4cm`, `nyk1nzg2j`) | 6b-2, 9b-3, 10d, 10f |
| **11** Oakland's four lists | `units/br-11/left.md`. Drafts 4 and 8 of California's can't come to "followed" yet, and are refused: [`br-6b2-part.md`](../engineering/slices/port/owed/br-6b2-part.md) | the City's published code, which the environment can't reach. Bob has answered `qn1ryajyy` (item [1158](rulings/1158.md)): a small change to the check on lists, any time before a list is published, and what it means for each draft: [`spirit.md`](../engineering/slices/port/owed/spirit.md) |

Still owed by [`br-10e.md`](../engineering/slices/port/owed/br-10e.md): a question asked for what is missing doesn't lead back to its rule, a listing doesn't tell a withheld outcome from none stated, and no project leads to `/app/matter/new/<project>`. Jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md) are made in the units that open their packages.

### 5. Then the chain

Each once Bob has given his word and the one before is on `main`; **each must take the rebuild in**: where it reads an outcome that a member gave, or lets a member word a breach, it takes Civicsmith's statement.

| | Read first, and settle | Closes |
|---|---|---|
| **The action screens,** `claude/ui-action`, `617d1410d` | After 9b-3. `c415b81c4` is unread. From `slice/counsel-packets` as it is on `main`: `nextOf` passes on a theory's `proposal`, and the screens take `removed` and the refusal `words_accuse`. Its themes in `ui/projects` take `wentFrom` of `src/parts.ts` as 1019 has it | `n5w88mr6x`, `nv120jh7x`, `nkwt7qdap`, `nnz21vspy`, `n17t11jda`, `n66sn2186` |
| **The matter screens** | Unit 10f. The plan screen and the team's own rules (part 4 of `claude/ui-matter`, `d797d74c0`) wait for Port B's plans | |
| **The wizards,** `ui/wizards` | Every screen its scripts name comes first. Arch folds `1zf3sf` with it | |
| **The installer** | Not begun | |

**After the main chain, before the trial installation** (item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), and [what a government is held to](../engineering/slices/port/owed/held-to.md), with `nb76wtw12`, `nnkpxzfxq`, `n8razm03h`, `n3en6n9g3` and the rest of `n72a0thfv`. **Then:** the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

**Not ours:** `slice/counsel-packets`, `slice/plans`, `slice/plan-replies`, the assistant with `ui/ai` (Port B's); the tests of AI models (Arch's). For Port B, through Arch: the two functions of `slice/filings` that `n78cx7s93` waited for, `statementOutside` and `wordsAccusing`, are on `main` since 1176.

**A records worker's:** the pages in `port/owed/` since 1059 aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet.

## For Arch: decisions with no number, texts not folded

Technical, by Port #30, none of it Bob's words. Arch gives the numbers; none here is given out.

| What | Where it stands |
|---|---|
| 6b-2, sixteen decisions; texts for `c02xkd`, `1vvs96` or `q0306b`, `d35sdn`, `d738cc` | the description of its pull request, `units/br-6b2/body.md` |
| People in a published case, fourteen decisions; `6mfsp9`, `277yj4`, `23w6jr` | `units/br-people/body.md`; each is numbered as its part lands |

The decisions of Ports #23 to #29 stand in the rulings up to [1082](rulings/1082.md), and in this page as it was: `git show 2ce60bdff:docs/harvest/HANDOFF.md`, "Decisions that stand".

## What was learned

- **A crowded machine looks like a fault.** A test that breaks off at 30 seconds with no failed assertion is run again alone before anybody looks for a cause; so is a `pnpm check` that was killed. The suites of the case and of `slice/success-records` run one at a time: the second takes a quarter of an hour. In `ci`, a storage timeout is a test's own unbroken write until shown otherwise (`state.storage.sync` between its steps).
- **`pnpm install` without `--frozen-lockfile` cuts `pnpm-lock.yaml`.** Look at that file before a commit.
- **`ci` runs biome over `CLAUDE.md` files too:** 1157 failed on one alone.
- **The second session merges as well,** so `main` moves between a green `ci` and the merge: `runs/merge26.sh` takes it in and lets `ci` run again. `edge/words` and `app/plane` meet most often.
- **What decides what is published is read by somebody new until a reading finds nothing.** Three whole readings of 6b-2 each found something.

## Holds

- **The two on publishing,** at the head of "What is left".
- **No AI is asked,** of any provider, until Bob says so (item [1135](rulings/1135.md)).
- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides.
- **A proposed determination** (items [1125](rulings/1125.md), [1127](rulings/1127.md), and [1158](rulings/1158.md) for that of a law's spirit), **poor pages and tables read by AIs** (items [1120](rulings/1120.md), [1122](rulings/1122.md)) and **the report of a fault** (item [1113](rulings/1113.md)) aren't begun without his word. Nothing is built that rules them out.
- **No list is shipped as it stands:** the twelve are drafts that no person has checked ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Contracts near the limit of 100,000 bytes,** by `contract.ts` on `main`: `substrate/money` 99,998, `substrate/norms`, `substrate/time` and `intake/capture` 99,993, `slice/contradiction` 99,991, `intake/text` 99,973, `slice/find` 99,519, `intake/interpretation` 99,507, `slice/project-stances` 98,977, `slice/docket` 97,033. Whoever opens one shortens its comments first; so with `slice/case-facts` in notices unit 10.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

Open in the viewer at 11:25 UTC, nine: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. The text of each says what is done meanwhile.

| Question | On | Whose |
|---|---|---|
| `qy8bfg5vf` | `6mfsp9`: may a case name a private person beside the row in which their name is covered? Before part 3a of notices unit 10 | ours |
| `qfavkzxx0` | `sjx0qb`: may `slice/plans` and `slice/plan-replies` begin? | Port B's |
| `q5h88f6cz` | `rhk8yx`: should a new administrator first choose a new password? | Port B's |
| `qt7s6ad5c` | `173kb6`: does the city's name alone make a private document bear on a question? | Arch's |
| `qn1hy44mq`, `qa5kzyye6`, `q0tgn2xzp` | the assistant's words, and the tests of AI models | Arch's |

- **Only he can do:** allow `www.calhr.ca.gov` and `grandjury.acgov.org` in the environment's network settings (item [1104](rulings/1104.md); then `nnnrew9xp` is a small job); and [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Arch alone numbers them, from the pull requests' descriptions; the newest on `main` is 1155 |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p30-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p30/` into `S/p18`, but the contents of its `units/` straight into `S/p19`; so the units' notes stand in `S/p19/units/`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/588362464076/scratchpad` by `S`, and `session_012hdw2TyovgHuAsG25wkDvf` by your session's id. (3) In `runs/save.sh` change p30 and "Port #30" to your number, and in `runs/worker.md` "Port #30"; begin your own list, `todo-p31.md`. (4) Bring the first paragraph of `runs/later.md` up to `main`: every worker is sent to it |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, the standing text that binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return |
| The units' notes | `units/br-*/` for the rebuild, `units/notices/` for the notices: `left.md`, `findings.md`, and `body.md` for the pull request. What Bob's items 1083 to 1129 ask of each unit: `units/rulings-1083-1129.md`. The older chain's are in `six-pieces/<unit>/`, the screens' under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch, of `units/` the `.md` files and little else. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| Bob's two private pages | Port state, slug `69a1e05e-cf29-4a3a-99bf-0dfa51148fac`; the AI model map, slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`. How each is updated: `units/pages/left.md`, and [`port-state-notes.md`](port-state-notes.md) |
| Arch, the discussion session | Arch #28, `session_012hdw2VEsojacmTEZnN62Ti`, or whom [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) names after it. It numbers decisions, folds, and orders the merges |
| The second session | Port B #10 (`session_012hdw2V9yPUx14YRWPPheyQ`) has stopped, with nothing left that it may begin before Bob answers `qfavkzxx0`. You never write to it or to its successor; what one needs of the other goes through Arch |
