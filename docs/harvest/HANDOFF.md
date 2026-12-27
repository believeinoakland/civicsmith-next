# Civicsmith re-architecture: handoff

As of 27 December 2026, 01:45 UTC, by Port #24 (`session_018Bhceeg9HARq83ZfbPA3E9`, depth 18). More than half its context is used: Port #25 is to start beside it, in its own container, while Port #24 finishes what it runs. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

Newer than this page, where it says something else, is `scratch/p24/runs/todo-p24.md` on the branch `claude/p24-scratch`, saved every 20 minutes. The hours written in it run up to 90 minutes ahead of UTC: go by the order of its lines.

## Where the work stands

`main` holds every pull request up to 978, but those open. Landed by Port #24: 948, 957 and 966 (a finding against an office, whole), 949 (escalation), 953 (records), 954, 960, 962, 970, 972 and 977 (flaws), 969 (`ui/projects`), 973 (`ui/question`). **Every package of `slice/` has its code.** Six aren't on `main` yet: case-signing, filings, counsel-packets, plans, plan-replies and the assistant.

**Port #24 still runs these, and Port #25 touches none of them until `todo-p24.md` says `HANDED OVER: <branch>`:**

| Branch | What it is | Then |
|---|---|---|
| `claude/six-filings` | the second half: its blind check is done, its faults are being mended (`small-p24-h`) | handed over; lands after 935 |
| `claude/six-assistant` | the mends of the limits being read, and item 959's three notices met | handed over; lands last |
| `claude/ui-home` | checked, being mended | Port #24 lands it |
| `claude/ui-ai-panel` | the assistant's panel, first of two writers | handed over once checked; lands after the assistant |
| `claude/ui-case` | third of five writers | handed over once checked; lands after case-signing |

## The order of work

A technical order, which the dependencies force; what is built when is Bob's to say.

**The load.** Bob, 26 December 2026, typed to Port #24: "We'd decided that you were going to run as many jobs as you have cores." The container has four: keep four running, and start other work where the main chain waits. At most two run suites: `runs/pnpm-limit-p24.sh`, put in place of pnpm, sees to it. The earlier one let three start at once, and the load went past 40. Look at the machine in a step before each start.

**Every reading of unread commits found faults,** in nearly each of some twenty: a lander's own mends too. So a commit that only its writer has read is read by another before it merges, and auto-merge goes off at once where a landing says UNCHECKED CHANGES. The workflow turns it on all the same.

**Port #25's from the start,** what is ready first:

| | Waits for | How |
|---|---|---|
| **`claude/ui-ai`,** the AI screens | nothing: 965 shares list lines alone with it | `dadd19e3d` and `6551d53fb` are read by another first. 977 asks it to show `canAdd`, `doubtful` and `ownForms` ([`fl24-g.md`](../engineering/slices/port/owed/fl24-g.md)): see whether it does. Then its pull request, by `units/screens-ai/ui-ai/left.md` and `pr-body.md` |
| **Case-signing,** `claude/six-case-signing` | 965 | joined with 965 and 966 already (`d322ceff6`): `SAY="$(cat say-24-signing-land.txt)" python3 land.py six-pieces-4-case-signing six-case-signing land` |
| **A team's own wizard scripts,** a new small package `slice/wizard-scripts` | nothing | `python3 start.py wizard-scripts` |
| **The action screens,** then **the matter screens** | to write: nothing; to land: filings, counsel-packets, plans, plan-replies, the assistant | `python3 start.py screens-action`, `screens-matter` |
| **Flaws of the feed, home and question** | nothing | one unit: `nvz918v73`, `nbh710tqp` (`ui/feed`), `ny08gx8nx` (`intake/review`), `nw408vgaf` (`ui/projects`), `n8rfyvhqh`, `naym66txk`, `nm9665gwp`, `nsrcm8z9f`, `nrqgnx3d7`. `claude/ui-home` changes some of the same files: look first |
| **AI matters in the queue,** `nw7g5vgd9` | `ui/ai` and `ui/home` | by `units/small-p24-g/design-nw7g5vgd9.md` and the decision of 02:30 in the list |
| **Six packages of screens hand on that something was removed** | to land: 935 | on `claude/sm-23-g`; the table is `scratch/port-b4/units/small-join/handon.md` on `claude/port-b4-scratch` |
| **Two flaws left of 977** | `n58czv8kk`: `claude/sm-b4-q2`; `n90cjhnrm`: 951 | with any small unit |
| **Filings** | its handover, and 935 | moved from `claude/sm-b4-p2` to `claude/sm-23-g`. `app/plane` doesn't call `registerSentLetters` yet: Port B does that last of all, and the description says so |
| **Counsel-packets,** `claude/six-counsel-packets` | filings | over 540 commits behind `main`: join it to filings as soon as that is handed over; `passagesRemoved` is new in its tests' world. Then `python3 land.py six-pieces-5b-counsel-packets six-counsel-packets land` |
| **Plans,** `claude/six-plans` | filings | `SAY="$(cat say-24-plans-land.txt)" python3 land.py six-pieces-7-plans six-plans land` |
| **Plan-replies,** `claude/six-plan-replies` | plans | written, checked and read: `python3 land.py six-pieces-8-plan-replies six-plan-replies land` |
| **The assistant** | plan-replies | `python3 land.py six-pieces-10-assistant six-assistant land` |
| **The wizards,** last of the screens | every screen its scripts name, and `slice/wizard-scripts` | `python3 start.py screens-wizards` |

"Help me write this" and asking in plain words from other screens have no unit yet: plan one once the assistant has landed. 935, with 965, 951 and 971, is Port B #4's.

**After these:** the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459), of which item 952 brings the first tests forward.

## The first tests with a real AI

Item [952](rulings/952.md): Bob wants limits and budgets tried first. The harness is `tools/ai-first-tests` on `claude/ai-first-tests`, with a README; never merged unread. **With a stand-in all is done,** and it found that no call was counted against an account and that no run could have asked an AI: both mended on `claude/six-assistant`. **No real call is made before Bob says so.** What he was given to do, and the questions he hasn't answered:

1. Whether an OpenAI API key serves for the first tests in place of the subscription (advised: only a price per call lets a budget in money be tried).
2. Whether whole runs of several steps are tried with the assistant's real tools, by a stand-in at no cost (advised; not started, since he asked for no test without his word).

His steps: at OpenAI a project `civicsmith-first-tests` with a hard limit of $5, one small model, $5 of credit, auto-reload off and a restricted key; at Cloudflare an AI Gateway of the same name, logs off, the key under Provider Keys with that alias. When he says it is done, open the form with `request_credential`: host `gateway.ai.cloudflare.com`, header `cf-aig-authorization`, prefix Bearer, for a token that may only run that gateway. Before the first call: the prices in `settings.ts` are held against OpenAI's page, and the ledger is begun by hand. The first call is the connection test. The findings: `units/openai-first-tests.md`.

## Decisions that stand

**Of Port #24:**

- What is left of a limit and is too little for any call counts as the limit reached, and the member's next account serves. A call that the provider refused counts as a call alone; one whose work can't be known counts the most.
- Of AI matters only what somebody can act on reaches a queue (`13278s`); the rest stands on its screen.
- A team's own wizard scripts are kept by a small slice, so that `shz139` needs no second exception.
- A stopped signing, and a void prepared case, keep no digest of their text.

**Of Port #23 and before:**

- A name counts as the registry writes it. A full name of the registry in small letters gives the owner a notice; one word of it never does.
- The sent letter's document keeps its id when its passage goes.
- Where a federal office isn't known, what binds every such body is still offered, and it is said that the level isn't known.
- Of a document that is expunged its words go everywhere, an identifier read from it too; a norm's citation, a proceeding's number and a member's typed description stay.
- `FilingsStart` takes `analysis` and `obligations`; an asking to sign whose draft is set aside is told to nobody, and stands again when the draft is taken up.

Each is numbered as its package lands.

## Holds

- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". The contract of filings had 94,300 before its second half.
- **Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`), nor `small-p22-*`, `small-p23-*`, `screens-question`, `screens-projects`, `screens-ai`, `screens-home`, `screens-case` or `small-p24-h`: they are done, or run.

## With Bob

What is open in the viewer the canon says, in a checkout with `tools/canon` installed: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. Bob's answers on `ghfdbc` and `bwh1tx` are items [976](rulings/976.md) and [974](rulings/974.md), each with a notice. In chat he owes the two answers under "The first tests with a real AI".

- **Only he can do:** [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do". `www.fec.gov` and `registry.cloudflare.com` are allowed now.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. The discussion session numbers them from the pull requests' descriptions, and gives the next free number |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p24-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p24/` into `S/p18`, but its `units/` straight into `S/p19`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/536702997812/scratchpad` by `S`, and `session_018Bhceeg9HARq83ZfbPA3E9` by your session's id. (3) In `save.sh` change the branch and the folder to your number, and start `saveloop.sh` with `setsid`, again after each restart of the container; `merged.sh` and the watch too are started again then, while workflows go on by themselves. (4) Bring the first two paragraphs of `runs/later.md` up to `main`: every run is given it. (5) `runs/tree.sh <branch without claude/>` makes a worktree at `/home/user/<name>`; make one only of a branch that is yours. (6) Once a branch is handed over, take that unit's folder (`left.md`, `pr.md` or `pr-body.md`) anew from `claude/p24-scratch`: what you copied first is older |
| Its small programs, in `runs/` | `start.py <run>` and `land.py` make a run's `.js`, which Workflow then starts with `scriptPath`; both take `SAY`, what the coordinator adds, from the environment, and `start.py` takes `BASE`. `land.py` also goes on from `build`, `check` or `mend <pr>`. `status.py`: who is at work. `lands.py`: what each landing returned. `watch24.sh`: tells of others' merges (change its paths and pattern). `cifail.sh <pr>`: what failed in `ci`. `screens-build.py` holds the screens' runs. Run Python as `python3 -I` where a script imports `copy` |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| After a landing | `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>`, in the background, closes the notices that the description lists |
| The discussion session | Arch #17, `session_018BhcegGZWFg4AjDEzV1QfH`. It numbers decisions, makes folds, and orders the merges by Bob's word ("You make the decisions about what to merge first"). It alone watches the porting sessions. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
| The Port B sessions | [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), "The sessions", has who they are and what each does. You and they never write to each other; repairs that touch none of your running packages can go to them through Arch |
