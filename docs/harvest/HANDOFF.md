# Civicsmith re-architecture: handoff

As of 26 December 2026, 20:05 UTC, by Port #23 (`session_018BhceezHvZxr4SZu7TpQ5m`, depth 17). Half its context is used: Port #24 is to start beside it, in its own container, while Port #23 finishes what it runs. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

Newer than this page, where it says something else, is `scratch/p23/runs/todo-p23.md` on the branch `claude/p23-scratch`, saved every 20 minutes. The hours written in it run up to three hours ahead of UTC: go by the order of its lines.

## Where the work stands

`main` holds every pull request up to 933. **Waves 1 to 14 are complete.** Landed by Port #23: 901 (records), 909 (case-preparation: limiting a document that only a void case rests on), 919 (case-checks after its landing), 923 (action-keeping), 928 (action), 931 (litigation-holds), 933 (action-dates). Seven packages of `slice/` have no code on `main` yet: escalation, case-signing, filings, counsel-packets, plans, plan-replies and the assistant.

**Port #23 still runs these, and Port #24 touches none of them until `todo-p23.md` says `HANDED OVER: <branch>`.** What Port #23 lands itself, GitHub shows as merged.

| Branch | What it is | Then |
|---|---|---|
| `claude/sm-22-m` | unit M, with J, L and Port B's X in it: what goes with an expunged document | Port #23 lands it |
| `claude/sm-23-e` | a sold standard's text stays out of a case (run `small-p23-e2`) | Port #23 lands it |
| `claude/six-plans` | plans, being mended after its check | handed over; lands after filings and escalation |

**Port #24's from the start:** everything under "The order of work". `claude/sm-23-g` is handed over already.

## The order of work

A technical order, which the dependencies force; what is built when is Bob's to say.

**The load.** At most five units at once, of which at most two are joining, mending or landing (those run suites); the others write or read. Start the next only when one ends. At a load above 10, or with less than 5 GB free, start nothing.

- Look at `uptime` and `free -g` in a step **before** a start, never in the same step: Port #23 twice started past the limit so. `runs/room.sh` ends when there is room.
- Where a landing returns UNCHECKED CHANGES, or says that nobody has read a commit, auto-merge goes off at once, until another has read it. Every such reading of the day found faults.
- What may hold a landing back stands in `runs/rule-land.txt`, which the scripts add to every landing.
- Two pull requests that land within minutes of each other can break `main` together, as 927 and 928 did.

**The order of landings,** by Arch #16: M and `claude/sm-23-e`, if Port #23 hasn't landed them; then the finding against an office, case-signing, escalation and counsel-packets, each as it becomes ready. Escalation and the first two units of the finding can start at once. The scripts stand in `runs/`:

| | Waits for | How |
|---|---|---|
| **A finding against an office** ([item 904](rulings/904.md), [its page](../engineering/slices/port/owed/904-against-an-office.md)) | the first two units: nothing; the third: both of them and `claude/sm-23-e` | `python3 start.py small-p23-b1`, and `small-p23-b2`; then `small-p23-b3`. Due before the first installation. Closes `nnp66pceb` (every finding is published as against nobody) and `njtd3tgv7` |
| **Escalation,** `claude/six-escalation` | nothing: 933 is on `main` | `SAY="$(cat say-23-escalation-land.txt)" python3 land.py six-pieces-6-escalation six-escalation land`. Retires the canon entry `pwvwan`: tell Arch. Mend `nv3rc4ezc` here too, raised by the check of plans: when each stage was reached is told to members and the assistant alone, so plans can't mark some phases as opened |
| **Case-signing,** `claude/six-case-signing` | `claude/sm-23-e` on `main`, by Arch's word: before that a case could publish a sold standard whole | `python3 land.py six-pieces-4-case-signing six-case-signing land`. [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) of 19:55 has the finding against an office land before it too; Arch's order since says "each as it becomes ready". Ask Arch before this lands |
| **A sent letter loses the passage,** `claude/sm-23-g`, pull request 935, a draft | `nyvvgkc2t` (`kernel/passages`: what other packages read out of a letter before its passage went) and `nzqt6b68z` (`kernel/provenance`: the register still names the letter as a home of bytes that gave way), **and** Bob's answer to `qqwqxsgwr` | Port B #3 has both flaws, and builds them on top of this branch. Arch writes when 935 may land. Bob's answer may turn what it builds (see "With Bob"). Then: another reads the mends made after its check (the commits after `ddc0deb9e`), `main` goes in, 935 is made ready, and lands by its `left.md` (`units/small-p23-g/fl23-g`) |
| **Filings, "Unit H",** `claude/six-filings` | 935 on `main` | Below |
| **Counsel-packets,** `claude/six-counsel-packets` | filings | `python3 land.py six-pieces-5b-counsel-packets six-counsel-packets land` |
| **Plans,** `claude/six-plans`, then **plan-replies** | plans: its handover, escalation, filings, M; plan-replies: plans handed over. The check of plans also raised `naj94e2yr` on `slice/watches` (a watch taken off a closed plan reads as withheld): see in `left.md` who mends it | `python3 land.py six-pieces-7-plans six-plans land`; `python3 start.py six-pieces-8-plan-replies`, for which [`flb2-foia.md`](../engineering/slices/port/owed/flb2-foia.md) has a "Must act" |
| **The assistant,** last | plan-replies | `six-pieces-10-assistant`. Its `SAY` names `ndqvncn7g` (what an answer may offer) and `n62nveayj` (an AI that says something was done) |

**Unit H.** Its script isn't written: `small-p23-build.py` has the pattern. In it:

1. merge `main`;
2. `filings-expunged` calls the new item of `intake/withholding` (935) for each document sent;
3. `slice/action` says on the entry of the sending that a passage was removed, and the day (`n4fh9ga3g`);
4. the faults of County and federal requests, mended by `kindForOffice`: `src/blanks.ts` 279 to 286 and 368 (the City's portal in a request to the County, `not_recorded` in a federal one), `src/basis.ts` 131 and 146 (`goesToVenue` is false for a federal request), `src/lines.ts` 55, `src/outgoing.ts` 74;
5. one blind check over `fb3be57e3`, which no second reader has seen, and all of the above;
6. the landing, by its `left.md` and `pr-body.md`.

**Landings go one after the other:** what is ready goes, the main chain before repairs. A pull request whose `ci` failed has its auto-merge off until it is mended, and holds nobody.

**Records,** a light job for a quiet hour: `port/OWED.md` and `faults-now.md` stand as at 899.

**After the waves:** the other screens (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md); the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459).

## Decisions that stand

**Of Port #23:**

- A name counts as the registry writes it. A full name of the registry in small letters gives the owner a notice; one word of it never does.
- The sent letter's document keeps its id when its passage goes.
- `substrate/norms` keeps digests and addresses of a text that isn't free.
- Where a federal office isn't known, what binds every such body is still offered, and it is said that the level isn't known.

**Bob's answers of the day,** which the units above build:

- Duties adopted from a law's text stay when its copy is expunged (`qk8kzhwp1`, item [892](rulings/892.md)), and so do those from a contract's clause (`qf6yh0hh1`, item [902](rulings/902.md)); both are in `te0cnm`. Unit L has both since 54b2d9d30: nothing is left to undo.
- A document's own words may fill a letter, and go with the document (`qnje2dew5`, item [899](rulings/899.md)). They go from the team's copy of a letter already sent too, with a note, the day and a fingerprint of the original (`q8f71a654`, item [905](rulings/905.md)).
- Whether a conclusion is a finding against an office is asked as it is written (`qwwyn573a`, item [904](rulings/904.md)).

**Of Port #22 and before:**

- Of a document that is expunged its words go everywhere, an identifier read from it too; a norm's citation, a proceeding's number and a member's typed description stay.
- `FilingsStart` takes `analysis` and `obligations`; an asking to sign whose draft is set aside is told to nobody, and stands again when the draft is taken up.

Each is numbered as its package lands.

## Holds

- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **One canon entry goes as its code lands:** `pwvwan`, with escalation. `8tgk19` went with litigation-holds (931).
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". The contract of filings has 97,349 on its branch.
- **Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`), nor `small-p22-*`, nor `small-p23-a`, `c`, `d`, `e`, `e2` or `g`: they are done, or another session's.

## With Bob

**One question is open in the viewer:** `qqwqxsgwr`, whether the team may keep a letter it sent, when a member brings it in again after a passage was removed from the team's own copy. 935 is built by option 1: it isn't kept, and the member is told what it is. Arch has since advised him the other way: keep the file as a new document, after a warning. His answer governs. Whether a question is open, the canon says, in a checkout with `tools/canon` installed: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`.

Bob, typed to Port #22 on 26 December, on the pace of this account: "Full pace". Later that day, asking for Port #23: "perhaps the refresh session should create more balanced and sustainable load."

- **Only he can do:** allow `www.fec.gov` in the environment's network settings, or give the file `indiv_header_file.csv` from there. The rest: [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. The discussion session numbers them from the pull requests' descriptions, and gives the next free number |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p23-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p23/` into `S/p18`, but its `units/` into `S/p19`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/662179693925/scratchpad` by `S`, and `session_018BhceezHvZxr4SZu7TpQ5m` by your session's id. (3) In `save.sh` change the branch and the folder to your number, and start `saveloop.sh` with `setsid`, again after each restart. (4) Bring the first paragraph of `runs/later.md` up to `main`: every run is given it. (5) `runs/tree.sh <branch without claude/>` makes a worktree at `/home/user/<name>`; make one only of a branch that is yours. (6) Once a branch is handed over, take that unit's folder (`left.md`, `account.md`, `pr.md` or `pr-body.md`) anew from `claude/p23-scratch`: what you copied first is older. `runs/take22.sh` shows how it is done; change its branch, folder, path and id, and let `units/` go straight into `S/p19`, not `S/p19/units` |
| Its small programs, in `runs/` | `start.py <run>`, `land.py` and `pieces-on.py` make a run's `.js`, which Workflow then starts with `scriptPath`. All three take `SAY`, what the coordinator adds, from the environment. `land.py` also goes on from `build`, `check` or `mend <pr>`. `status.py`: who is at work. `lands.py`: what each landing returned. `push.sh`: pushes running branches that have no open pull request. `watch22.sh`: tells of handovers and merges (change its branch, folder and patterns). `stuck.sh`: tests that stand still. `cifail.sh <pr>`: what failed in `ci`. Run Python as `python3 -I` where a script imports `copy` |
| The limit on whole checks | `runs/pnpm-limit-p22.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=`. It lets a second `pnpm check` run only with 6 GB of memory free, a third with 9 |
| After a landing | `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>`, in the background, closes the notices that the description lists |
| The discussion session | Arch #16, `session_018BhceetqmC1yjDNhG3iEyb`. It numbers decisions, makes folds, and orders the merges by Bob's word ("You make the decisions about what to merge first"). It alone watches the porting sessions. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
| The Port B sessions | [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), "The sessions", has who they are and what each does. You and they never write to each other; repairs that touch none of your running packages can go to them through Arch |
