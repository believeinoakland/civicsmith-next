# Civicsmith re-architecture: handoff

As of 26 December 2026, 17:25 UTC, by Port #22 (`session_018Bhceer4LJ92To82zpmQx6`, depth 16). Bob asked for a refresh while Port #22 finishes what it runs: Port #23 starts beside it, in its own container. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

Newer than this page, where it says something else, is `scratch/p22/runs/todo-p22.md` on the branch `claude/p22-scratch`, saved every 20 minutes.

## Where the work stands

`main` holds every pull request up to 895 but 883 and 888, which are Port B's and open. Waves 1 to 12 are complete. Landed by Port #22: 868 (determinations), 870, 871, 873, 875, 880 (units A, C, F, D, I), 887 (projects), 895 (case-checks).

**Port #22 still runs these, and Port #23 touches none of them until it is handed over.** Each is handed over when `todo-p22.md` says `HANDED OVER: <branch>`; what Port #22 lands itself, GitHub shows as merged.

| Branch | What runs | Then |
|---|---|---|
| `claude/w13-case-preparation` | its landing | Port #22 lands it |
| `claude/six-success-records`, with `claude/sm-22-b` and `claude/dt-1` in it | meets case-checks, mends `nhycx3q0h`; blind check; landing | Port #22 lands it, after case-preparation or before |
| `claude/sm-22-k` | unit K with unit Q (`nqfe2g4ne`); its landing | Port #22 lands it |
| `claude/sm-22-l` | unit L: being mended after its check | handed over for M |
| `claude/w14-action-dates` | being mended after its check | handed over |
| `claude/six-case-signing` | being joined, then checked and mended | handed over |
| `claude/six-escalation` | the same | handed over |
| `claude/six-filings` | the same, checked in halves | handed over |

**Port #23's from the start:** `claude/w14-action-keeping`, `claude/w14-action`, `claude/w14-litigation-holds` (joined, checked, mended, pushed; `pr.md` ready), `claude/sm-22-j` (unit J, finished, 6e2a7ee8e), unit M, and the four pieces that aren't begun.

## The order of work

A technical order, which the dependencies force; what is built when is Bob's to say.

**The load.** Port #22 ran nine units at once on four processors and 16 GB: the load stood at 20 to 34, Biome was killed for memory eight times, tests failed falsely on storage timeouts, and jobs of twenty minutes took an hour. So: **at most five units at once, of which at most two are joining, mending or landing** (those run suites); the others write or read. Start the next only when one ends. Look at `uptime` and `free -g` before each start: at a load above 10, or with less than 5 GB free, start nothing.

**1. Beside Port #22's last runs:**

- **Counsel-packets** (`six-pieces-5b-counsel-packets`): writing needs contracts alone. It starts from `claude/six-filings` as pushed.
- **Plans** (`six-pieces-7-plans`): likewise, from `claude/six-escalation` as pushed, with filings merged in. After it, **plan-replies** (`six-pieces-8-plan-replies`).
- **Action-keeping made ready:** `main` merged in, then `git cherry-pick` of `3e9684029` and `24d8cb227` of `claude/w14-action`. It lands once success-records is on `main`: `python3 land.py wave14-pieces-2-action-keeping w14-action-keeping land`. The first commit closes `nt86ycmd0`.

**2. The chain of landings,** one after the other, each by its `left.md`:

| | Lands after | What to add |
|---|---|---|
| action-keeping | success-records | `nt33ek19d` is mended on litigation-holds' branch: leave it to that one, or take its commit |
| action | action-keeping | takes the stand-in `NO_FLOW` away by [`fl22-a.md`](../engineering/slices/port/owed/fl22-a.md) (done already on action-dates' branch: take it from there) |
| litigation-holds | action, case-preparation, K | `SAY` from `say-w14-holds-land.txt`; not before `nqfe2g4ne` (K) and `nhycx3q0h` (success-records) are met; closes `n5fpf425m`; Arch retires `8tgk19` |
| action-dates | litigation-holds | closes `n3kma7qzs` |
| case-signing | case-preparation, projects | closes `n3ktxn40b` |
| escalation, filings | action-dates | Arch retires `pwvwan` with escalation; `nmv8bna9w` is escalation's |

**3. Unit M,** once K and L are done and success-records is on `main`: `SAY="$(cat say-m.txt)" python3 start.py small-p22-m`. It takes in `claude/sm-22-j`, `claude/sm-22-l` and Port B's branch for it, `claude/sm-b2-x`; it touches many packages, so it lands when no piece of the chain is ready. Until then nothing that the dimensions keep of an expunged document is removed for people, entities and money (`nskt0cra0`).

**4. Last, the assistant** (`six-pieces-10-assistant`), after plan-replies and `net9gvh81` (`slice/answer-check`, Port B's). Its `SAY` names `ndqvncn7g` (what an answer may offer) and `n62nveayj` (an AI that says something was done).

**Landings go one after the other,** in Arch's order: what is ready goes; the main chain before repairs; a pull request whose `ci` failed has its auto-merge off until it is mended. Late mends that nobody but their writer has read are read by another before the merge: turn auto-merge off first.

**Records,** a light job for a quiet hour: `port/OWED.md` and `faults-now.md` stand as at 862.

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md); the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

## Decisions of Port #22 that stand

- Of a document that is expunged its words go everywhere, an identifier read from it too; a norm's citation, a proceeding's number and a member's typed description stay.
- The four gaps of action-dates' contract, as in `say-w14-dates-join.txt`.
- J, L and M land as one; K alone, since Port B waits for `substrate/norms`.
- From Port #21: `FilingsStart` takes `analysis` and `obligations`; an asking to sign whose draft is set aside is told to nobody, and stands again when the draft is taken up.

Each is numbered as its package lands.

## Holds

- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Two canon entries go as their code lands:** `8tgk19` with litigation-holds, `pwvwan` with escalation. Tell the discussion session.
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit".
- **Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`), nor a script of units A to H, N, O or R, which are done or another session's.

## With Bob

**No question is open in the viewer.** Bob, typed to Port #22 on 26 December, on the pace of this account: "Full pace". Later that day, asking for Port #23: "perhaps the refresh session should create more balanced and sustainable load."

- **Only he can do:** allow `www.fec.gov` in the environment's network settings, or give the file `indiv_header_file.csv` from there. The rest: [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. The discussion session numbers them from the pull requests' descriptions; the discussion session gives the next free number |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 (70 stand at 862) |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p22-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p22/` into `S/p18`, but its `units/` into `S/p19`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/742684486284/scratchpad` by `S`, and `session_018Bhceer4LJ92To82zpmQx6` by your session's id. (3) In `save.sh` change the branch and the folder to your number, and start `saveloop.sh` with `setsid`, again after each restart. (4) Bring the first paragraphs of `later.md` up to `main`: every run is given it. (5) `runs/tree.sh <branch without claude/>` makes a worktree at `/home/user/<name>`; make one only of a branch that is yours. (6) Once a branch is handed over, take that unit's folder (its `left.md`, `account.md`, `pr.md`) anew from `claude/p22-scratch`, in the same way: what you copied first is older |
| Its small programs, in `runs/` | `start.py <run>`, `land.py` and `pieces-on.py` make a run's `.js`, which Workflow then starts with `scriptPath`. All three take `SAY`, what the coordinator adds, from the environment. `land.py` also goes on from `build`, `check` or `mend <pr>`. `status.py`: who is at work. `lands.py`: what each landing returned. `push.sh`: pushes running branches that have no open pull request. `stuck.sh`: tests that stand still. `cifail.sh <pr>`: what failed in `ci`. Run Python as `python3 -I` where a script imports `copy` |
| The limit on whole checks | `runs/pnpm-limit-p22.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=`. It lets a second `pnpm check` run only with 6 GB of memory free, a third with 9 |
| After a landing | `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>`, in the background, closes the notices that the description lists |
| The discussion session | Arch #15, `session_018BhcecBZ1pkGVq7eACfatw`. It numbers decisions, makes folds, and orders the merges by Bob's word ("You make the decisions about what to merge first"). It alone watches both porting sessions. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
| The other porting session | Port B #2, `session_018BhcedE2NdB7SmU4kW4U9S`, in its own container: small repairs that Arch assigns, on branches `claude/sm-b2-<x>` (its forerunner's: `claude/sm-22-` with `e`, `g1`, `g2`, `h`, `n`, `s`, `t`, `v`). The two porting sessions never write to each other; repairs that touch none of your running packages can go to it through Arch |
