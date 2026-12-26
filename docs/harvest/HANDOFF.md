# Civicsmith re-architecture: handoff

As of 26 December 2026, 08:35 UTC, by Port #21 (`session_01RAN5ejo7mHJp7qf4ztwgAs`, depth 15), the last porting session of its account. Bob, typed to it that day at about 06:45 UTC: "Complete the development work that has already started then stop so that development can be moved to another account." The next is Port #22, on another account. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

**Nothing runs, and nothing is left to land by itself.** No other pull request of the port's was open when this was written. Every branch is on GitHub. Newer than this page, where it says something else, is `scratch/p21/runs/todo-p21.md` on the branch `claude/p21-scratch`; `todo-p20.md` and `graph.md` there are older than both.

## Where the work stands

`main` holds every pull request up to 862, but 407 and 410, the old docket's, which are closed unmerged. **Waves 1 to 11 are complete. Of the 38 pieces of waves 8 to 14, 29 are on `main` and 9 are written on branches. Of the ten pieces beside them, 3 are on `main`, 3 are written, and 4 aren't begun:** `counsel-packets`, `plans`, `plan-replies`, `assistant`. What each wave holds: [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md).

**Every branch that is written and not on `main`.** "Joined" means started in `app/plane`, with nothing standing in for a package beneath; "checked", read blind and mended. All commands run in `runs/`; "`land`" is `python3 land.py <run> <unit> land`, "`join <n>`" is `python3 pieces-on.py <run> <unit> build <n>`, which goes on to the check by itself. Each needs its worktree first ("To take the runs over").

| Branch, commit | State | Waits for | Goes on by |
|---|---|---|---|
| `claude/six-determinations` `0f972954c` | joined, checked | nothing | `land`: `six-pieces-3-determinations` `six-determinations` |
| `claude/six-success-records` `ead1ea4e4` | joined, checked | determinations, unit B | `land`: `six-pieces-3b-success-records` `six-success-records` |
| `claude/dt-1` `e62b4b4f7` | checked, but its last commit is read by nobody | unit B, made on it | lands within success-records |
| `claude/w14-action-keeping` `2779d651d` | joined, checked | success-records | `land`: `wave14-pieces-2-action-keeping` `w14-action-keeping` |
| `claude/w14-action` `4fda46c29` | joined, checked | action-keeping, unit A | `land`: `wave14-pieces-3-action` `w14-action` |
| `claude/w13-case-checks` `746e7b9d4` | not joined, not checked | nothing | `SAY="$(cat say-w13-checks.txt say-w13-checks-2.txt say-w13-checks-3.txt say-w13-checks-4.txt)" python3 start.py wave13-pieces-4-join` |
| `claude/w13-case-preparation` `18f292a86` | not joined, not checked | case-checks joined | `join 2`: `wave13-pieces-5-case-preparation` `w13-case-preparation` |
| `claude/w12-projects` `c45df1b5d` | joined, not checked | nothing | `SAY="…" python3 land.py wave12-pieces-5-projects w12-projects check` |
| `claude/w14-litigation-holds` `5b7ea5d33` | not joined, not checked | case-preparation joined; to land, action and unit C | `join 2`: `wave14-pieces-4-litigation-holds` `w14-litigation-holds` |
| `claude/w14-action-dates` `41a9f7828` | not joined, not checked | litigation-holds joined, unit A | `join 2`: `wave14-pieces-5-action-dates` `w14-action-dates` |
| `claude/six-case-signing` `871002810` | not joined, not checked | case-preparation joined, projects checked | `join 2`: `six-pieces-4-case-signing` `six-case-signing` |
| `claude/six-escalation` `f9121bbee` | not joined, not checked | action-dates joined, determinations | `join 3`: `six-pieces-6-escalation` `six-escalation` |
| `claude/six-filings` `b451e6147` | not joined, not checked | action-dates joined | `join 5`: `six-pieces-5-filings` `six-filings` |

What each still needs, step by step, is in its `left.md`: `scratch/p21/wave<N>-pieces/<unit>/` or `scratch/p21/six-pieces/<unit>/`; of `dt-1`, `scratch/p21/units/small-p20-10/dt-1/`. Read the first page before each start.

## The order of work

A technical order, which the dependencies force; what is built when is Bob's to say.

**1. Side by side, at once.** Six jobs:

- **Unit A, first of all,** in `substrate/calendar`: an item `progressionOf(calendar, key)` that answers a flow's current stages at once, or refuses `progression_unknown`. Without it `slice/action` refuses every proposal of what a request seeks.
- **Unit B,** made from `claude/dt-1` with `main` merged in: `n0cd7hk4d` (`slice/import`: nothing tells that a publisher's stake was read otherwise, then as before) and `nehfdky7q` (`substrate/norm-binding`: nor whose binding was withdrawn). In `slice/determinations` it also puts the office's mark, one line ([`fl21-1.md`](../engineering/slices/port/owed/fl21-1.md)), and sees to the pin of a norm. Its blind checker also reads `e62b4b4f7`.
- **Unit C,** which litigation-holds needs before it lands: `nqry8tjqm`, `nh3fz228s`, `nmk948zbq` (`intake/capture`, `slice/register-list` and `substrate/contracts` register no focus reader, so nothing can be removed as confidential while any hold stands).
- **The landing of determinations.** First take `bc48dffa8` of `claude/w14-action` onto it with `git cherry-pick`: without that it doesn't compile over `main`. It needn't wait for unit B, whose faults show only through the mark that `dt-1` adds.
- **The joining and check of case-checks.** It also mends `n0txc87x1`, `n2w78vzyw` and `n9fr7r48z`; without the first no test of case-preparation passes.
- **The check of projects,** in halves. First merge `main` in, with the newest journal. Its SAY: an instance whose amount is known to lie outside a need's bounds is no instance of that need; where none is left the need is unmet: one sentence before `ProgressState`, one line of `src/instances.ts`, a case. Its landing also closes `np0pkbn1t`, `naxd8gcr2`, `neq4s5kca` and `nz0kstk0h`, which its `left.md` doesn't name, once each is read as met.

**2. Success-records** lands with `dt-1` and unit B merged in.

**3. Action-keeping** lands. First take `3e9684029`, then `24d8cb227`, of `claude/w14-action` onto it with `git cherry-pick`; the first closes `nt86ycmd0`. Its landing also mends `nt33ek19d` (the note of a reply's first mark of pressure can't be read).

**4. Action** lands, and its lander takes up unit A. **Beside 2 to 4: case-preparation** is joined and checked, once case-checks is, and lands after it.

**5. Side by side,** once case-preparation is joined: **litigation-holds,** which merges the newest action in; and **case-signing,** once projects is checked too. Case-signing lands after both; its landing closes `n3ktxn40b`, which its script doesn't name.

**6. Action-dates,** once litigation-holds is joined. Its joining mends `n3kma7qzs`: asked where a held case stands, it can ask itself without end. Before its check decide the four gaps on its page ([`w14-action-dates.md` on its branch](https://github.com/believeinoakland/civicsmith-next/blob/claude/w14-action-dates/docs/engineering/slices/port/owed/w14-action-dates.md)), each with a recommendation. It lands after litigation-holds.

**7. Escalation and filings, side by side,** once action-dates is joined; both land after it.

**8. Not begun:** `six-pieces-5b-counsel-packets` after filings; beside it `six-pieces-7-plans`, after filings and escalation; then `six-pieces-8-plan-replies`.

**9. Last, `six-pieces-10-assistant`,** after **unit D:** `nv5kt4fz5` (`slice/answer-check`: a true sentence withheld with a wrong code; a broken end passes), whose blind checker reads `33ce251a5`. The assistant's SAY names `ndqvncn7g` (what an answer may offer) and `n62nveayj` (an AI that says something was done).

**Small units that nothing waits for,** in places left free, all before the first installation (531):

- **Unit E:** `nf4ymd91k` (`slice/docket-signing` `docketOwes`: a listed response can stand as owed after a copy is put back), with the row of [`OWED.md`](../engineering/slices/port/OWED.md) on `slice/docket` and a response that was withdrawn once.
- **Unit F:** `ntw3924qd` (`substrate/time`: an expunged document changes an event's date and tells nobody).
- **Unit G:** two comments, `nrwqxkb0h` (`substrate/organisations`) and `nw709wcjr` (`found/jurisdictions`); and in `tools/world` a kind of standard whose text is kept, with its case in `slice/determinations`, once that is on `main`.
- **Unit H:** what is left of court orders in `kernel/store`, `kernel/record` and `kernel/record-forms`: seven notices, all in one unit, since each change there raises a notice for every user.

The small units have no script. Make one after `small-p21-1-build.py`, each with `check: 'blind'`, but the comments of G.

**Landings go one after the other,** since nearly all change `app/plane` and `edge/words`. Writing, joining and checking go beside them; ten workers are the most.

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md); the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

## Decisions of Port #21 that stand

- Action doesn't merge while `changeIn` refuses `seeks`: unit A comes first (481, 525).
- `FilingsStart` takes `analysis` and `obligations`, so that a figure of a finding not yet published, by a calculation or an occurrence, reads as borne out. The writer who joins filings adds them.
- An asking to sign whose draft is set aside is told to nobody, and stands again when the draft is taken up.
- The contract of case-checks stays whole at 91,137 bytes.

Each is numbered as its package lands, with Port #20's on `slice/projects`.

## Holds

- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Two canon entries go as their code lands:** `8tgk19` with litigation-holds, `pwvwan` with escalation. Tell the discussion session.
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit".
- **Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`), nor `small-p21-1-time`, whose flaw is mended.

## With Bob

**No question is open in the viewer.** What he typed on usage and on pace on 24 to 26 December was for the account that ends here: ask him how fast to go on the new one.

- **Only he can do:** allow `www.fec.gov` in the environment's network settings, or give the file `indiv_header_file.csv` from there. The rest: [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Waits for his go-ahead:** the removal of 14 pages of `port/owed/` whose rows are in `OWED.md`, since the permission check refused it: `p15-saves`, `p16-instance-lists`, `p16-subjects-lists`, `p14-subjects-needs`, the four `w3-ai-*`, `w3-time-contracts`, the three `w3-calendar*`, `w3-fetch-rest`, `w3-member-sign-ins`. They do no harm.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. The discussion session numbers them from the pull requests' descriptions; items up to 858 cover 855. **Next free: 859,** for what 857 to 862 decided |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 (70 stand at 862) |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p21-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p21/` into `S/p18`, but its `units/` into `S/p19`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/053059964164/scratchpad` by `S`, and `session_01RAN5ejo7mHJp7qf4ztwgAs` by your session's id. (3) In `save.sh` change the branch and the folder to your number, and start `saveloop.sh` with `setsid`, again after each restart. (4) Bring the first paragraph of `later.md` up to `main`: every run is given it. (5) No worktree comes along. Make each anew, at the path that its script names in `wt`: `git branch --no-track <branch> origin/<branch>`, `git worktree add <wt> <branch>`, then `pnpm install` in it. The `.js` files are made anew right before each start |
| Its small programs, in `runs/` | `start.py <run>`, `land.py` and `pieces-on.py` make a run's `.js`, which Workflow then starts with `scriptPath`. `start.py` and `land.py` take `SAY`, what the coordinator adds, from the environment. **`pieces-on.py` takes none:** write it at the head of `later.md` for that start. `land.py` also goes on from `build`, `check` or `mend <pr>`. `status.py`: who is at work. `lands.py`: what each landing returned. `push.sh`: pushes running branches that have no open pull request. `stuck.sh`: tests that stand still. Run Python as `python3 -I` where a script imports `copy` |
| The limit on whole checks | [`pnpm-limit.sh`](../engineering/substrate/workflows/pnpm-limit.sh): copy it to `/root/.local/bin/pnpm`, executable, before pnpm's own in `PATH`, with the real pnpm in its line `R=` |
| After a landing | `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>`, in the background, closes the notices that the description lists |
| The discussion session | Arch #14, `session_01RAN5ekVz9tdMj8r4f1MeQU`, on the account that ends here. On another it can't be reached: ask Bob who it is. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
