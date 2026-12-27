# Civicsmith re-architecture: handoff

As of 27 December 2026, 05:15 UTC, by Port #25 (`session_018BhceeJEABVR49faWuQ39m`, depth 19). Half its context is used: Port #26 is to start beside it, in its own container, while Port #25 finishes what it runs. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

Newer than this page, where it says something else, is `scratch/p25/runs/todo-p25.md` on the branch `claude/p25-scratch`, saved every 20 minutes: its last thirty lines govern, but for the two points named under "Beside the chain" and "Holds". Its hours are UTC.

## Where the work stands

Landed by Port #25: 980 (`ui/ai`), 984 (`ui/home`), 985 (flaws of feed, home and question), 986 (`slice/wizard-scripts`), 991 (`slice/case-signing`), 995 (a finding against an office names what it is measured against), 999 (`ui/case`), 1001 (flaws of registers, attestations, interpretation, subjects). 935, 951, 965 and 971 of Port B are on `main` too.

*Changed by Arch #18, 05:35 UTC: the order of the chain, by Bob's word (item [995](rulings/995.md)), and what of "Holds" and "With Bob" hung on it.*

**Not on `main` yet:** `slice/filings` (998, open), counsel-packets, plans, plan-replies, the assistant; of the screens the assistant's panel in `ui/ai`, `ui/action`, `ui/matter` and `ui/wizards`. All are written but `ui/matter`, of which part 1 of four is being written, and `ui/wizards`, which isn't begun. The installer isn't begun either.

**Port #25 still finishes these. Port #26 touches none of them until `todo-p25.md` says `MERGED` or `HANDED OVER: <branch>`:**

| Branch | What it is | Then |
|---|---|---|
| `claude/six-filings`, 998 | filings, its last commits being read | Port #25 merges it, and closes the notices that the list names; `nwx14fh45` and `n3127b7gv` stay open |
| `claude/sm-25-g` | a container's copy whose co-attestation was missed (`nbaa98nsp`), and `nzj77bag1` | Port #25 opens its pull request and merges it |
| `claude/ui-matter` | the matter screens, part 1 of four | handed over after part 1; it lands with job 10 of the rebuild (see "Holds") |

`claude/sm-25-j` was the fourth, and is **handed over already** (05:07).

## The order of work

A technical order, which the dependencies force; what is built when is Bob's to say, and what merges first is Arch's.

**The load.** Bob, 26 December 2026: "We'd decided that you were going to run as many jobs as you have cores." The container has four: keep four running, and start other work where the main chain waits. At most two run suites: `runs/pnpm-limit-p24.sh`, put in place of pnpm, sees to it. Look at the machine in a step before each start.

**The chain,** each once the one before is on `main`. Each is joined onto the one before already, the last two with `main` up to 991. Give `land.py` in `SAY` what the row names; the older `say-24-*.txt` are out of date.

| | Waits for | Read first, and settle | Closes | How |
|---|---|---|---|---|
| **The evidence decides whether a rule was broken** (item [995](rulings/995.md)): jobs 1, 3, 4 and 6 to 11; Port B #6 makes the two cuts, 2 and 5 | filings (998) | [`civicsmith-states-breach.md`](../engineering/slices/port/owed/civicsmith-states-breach.md), section 5: what waits for what; and [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md), jobs 3 to 6, made in the same jobs | | no run written yet |
| **Counsel-packets,** `claude/six-counsel-packets`, `83fbcb79e` | the row above | `83fbcb79e` is unread. Add `proposal` to `PacketShown` (`nmhcyeg4s`; `nextOf` in `ui/action` passes it on). `src/show.ts` gives `action?.action ?? null` to `exhibitsFor`. The tests' world gives `withholding` | by its `left.md`, and `nmhcyeg4s` | `python3 land.py six-pieces-5b-counsel-packets six-counsel-packets land` |
| **Plans,** `claude/six-plans`, `0cdce2f06` | counsel-packets | `3c479e2d3` is unread. The tests' world gives `withholding`. The description says how it stands with `n9s40my49` | by its `left.md`, and `nkfhxjmnn`, `nh31m80ag`, `n4tscx3jk`, `n2t9pdhcp`, `n8r7adkta` | `land.py six-pieces-7-plans six-plans land` |
| **Plan-replies,** `claude/six-plan-replies`, `8e462ccce` | plans | of the join: `contract.ts` and `src/kept.ts` of `substrate/norms` | by its `left.md`, and `n4y7ew6m4`, `n81m164bb` | `land.py six-pieces-8-plan-replies six-plan-replies land` |
| **The assistant,** `claude/six-assistant`, `0bf4cf1e7` | plan-replies; `n5wy82mdp` | of the join, in `app/plane`: `questionOfStep`, `proposeTheory`, `THEORIES_WORK`, `askForTheories`. It needs `applied` where it handles a yes (995), and `question` for `openSuggestedVersions` and `openStepProposals` (`app/plane`, `src/tools.ts`; [`fl25-a.md`](../engineering/slices/port/owed/fl25-a.md)), as `ui/action` and the panel may | by its `left.md`, and `n1yk3gms9`, `nphkvc1fr`, `n1vd9gvfh`, `ns4q2n2nb` | `land.py six-pieces-10-assistant six-assistant land` |
| **The assistant's panel,** `claude/ui-ai-panel`, `902a0b450` | the assistant | `ddeffac20` is unread. The key list of `ui/ai` lacks `jyarfw` and `7h7gk4`: `canon package-keys`. 30 days is built, and right (item [996](rulings/996.md)) | `n5p8nhefa`, `ncskeafaj`, `nm4b11g1f` | `land.py screens-ai ui-ai-panel land` |
| **The action screens,** `claude/ui-action`, `617d1410d` | the assistant | `c415b81c4` is unread. `n30sb1md6` is Port B's: ask Arch how it stands. `ngfq61qks` stands on Arch's list as Port B's: tell Arch that this branch meets it | `npxm65b0r`, `ngfq61qks` | `land.py screens-action ui-action land` |
| **The matter screens,** `claude/ui-matter` | its handover; to land, job 10 of the rebuild | parts 2 to 4 are to write: `pieces-on.py screens-matter ui-matter build 2`. Part 1 (`src/making*.ts`) has the act of judging, which is made anew in job 10 | by its `left.md` | then `land.py screens-matter ui-matter land` |
| **The wizards,** last | every screen its scripts name | no script on judging before job 10. Arch folds `1zf3sf` with it | | `python3 start.py screens-wizards` |

**Beside the chain:**

| | Waits for | How |
|---|---|---|
| **The pages say that something behind an answer was removed,** `claude/sm-25-j`, `92d8cd1c3` | **nothing: first of all** | nobody but its writer has read it, and it has no pull request. A reader and lander, by `left.md` (the ids to close) and `body.md` in `units/small-p25-j/`. Themes in `ui/projects` are mended on `claude/ui-action` too: whichever merges second takes `wentFrom` of `src/parts.ts` |
| **Two flaws of a package each:** `nwf3867d3` (`slice/run-kinds`), `ne4qycd8t` (`slice/web-search`) | go with the assistant | a small unit |
| **`n58czv8kk`** (`substrate/analysis`) | the same | the package is cut first (item [528](rulings/528.md)); see what `claude/sm-b4-q2` holds |
| **AI matters in the queue,** `nw7g5vgd9` | the assistant, which changes `slice/ai-use` | by `runs/notes/design-nw7g5vgd9.md` |
| **What Arch assigns:** `ng18f7qjq` (`kernel/members`), `nk605np49` (`slice/import`) | Arch's word | [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), "New, and Arch assigns" |
| **Since lines** of items 938, 943, 960 and 976 | nothing | a worker for records. For Arch: a fold of `razm7v` ([`fl25-d.md`](../engineering/slices/port/owed/fl25-d.md)) |

The list names owners' votes, `ncaq60bhb`, as free: 994 has closed it (item [982](rulings/982.md)), so start nothing for it. `app/plane` doesn't call `registerSentLetters` yet: Port B does that last of all. "Help me write this" and asking in plain words from other screens have no unit: plan one once the assistant has landed.

**After the main chain, before the trial installation** (item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), with `nv1kw2js3` (item [984](rulings/984.md)) in its unit 6, and [what a government is held to](../engineering/slices/port/owed/held-to.md), the office's uneven use and the comparison of item [976](rulings/976.md) among it. **Then:** the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459), of which item 952 brings the first tests forward.

**What Port #25 learned:**

- A reading of unread commits found faults nearly each time, a lander's own mends too: filings' search for removed words was read five times. So a commit that only its writer has read is read by another before it merges, and auto-merge, which the workflow turns on all the same, goes off at once where a landing says UNCHECKED CHANGES.
- Workers' notes, and the heads they stopped at, stand in each unit's `left.md`: read it before starting anything on that branch.
- The chain was joined before its turn. So a landing merges `main` once, and reads only what its row names and what that merge changes.
- **Before a pull request with code merges,** whoever lands it looks whether code has come onto `main` since its `ci` ran; if so, `main` is taken in, `ci` runs once more, and it merges then (item [1005](rulings/1005.md)). The look comes before auto-merge is turned on, since auto-merge doesn't look.

## The first tests with a real AI

Item [952](rulings/952.md): Bob wants limits and budgets tried first. The harness is `tools/ai-first-tests` on `claude/ai-first-tests`, with a README; never merged unread. **With a stand-in all is done,** and it found that no call was counted against an account and that no run could have asked an AI: both mended on `claude/six-assistant`. That branch has moved on since, to `0bf4cf1e7`, and goes into `claude/ai-first-tests` **first**, before any real call. **No real call is made before Bob says so.** What he was given to do, and the questions he hasn't answered:

1. Whether an OpenAI API key serves for the first tests in place of the subscription (advised: only a price per call lets a budget in money be tried).
2. Whether whole runs of several steps are tried with the assistant's real tools, by a stand-in at no cost (advised; not started, since he asked for no test without his word).

His steps: at OpenAI a project `civicsmith-first-tests` with a hard limit of $5, one small model, $5 of credit, auto-reload off and a restricted key; at Cloudflare an AI Gateway of the same name, logs off, the key under Provider Keys with that alias. When he says it is done, open the form with `request_credential`: host `gateway.ai.cloudflare.com`, header `cf-aig-authorization`, prefix Bearer, for a token that may only run that gateway. Before the first call: the prices in `settings.ts` are held against OpenAI's page, and the ledger is begun by hand. The first call is the connection test. The findings: `runs/notes/openai-first-tests.md`.

## Decisions that stand

**Of Port #25,** numbered: items [980](rulings/980.md), [987](rulings/987.md) and [989](rulings/989.md), for 991, 995 and 999. Item [990](rulings/990.md) overtakes 987 (1) and (2).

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

- **Who says that a rule was broken** (items [990](rulings/990.md) and [991](rulings/991.md)): only Civicsmith states it, never a member. Bob answered `qwp497yqt` and `qggbd35tc` so, in chat with Arch. The evidence decides it (item [995](rulings/995.md)), and the design is decided, `owed/civicsmith-states-breach.md`. The hold ends with its jobs: until then no new screen or package is begun in which a member picks an outcome for a norm or words a breach, and `ui/matter` doesn't land: if its lander opens a pull request, auto-merge goes off. Filings lands as it is; counsel-packets, plans and plan-replies land after the rebuild, brought to it.
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". The contract of `slice/case-checks` has 99,771: units 8 and 10 of `held-to.md` add nothing to it. Filings has 97,000, plans 93,633, the assistant 90,800.
- **Never start** a whole run (`waveNN-pieces.js`, `six-pieces.js`), nor `small-p22-*`, `small-p23-*`, `small-p24-*`, `wizard-scripts`, nor by `start.py` any of the screens but `screens-wizards`: they are done, or run.

## With Bob

What is open in the viewer the canon says, in a checkout with `tools/canon` installed: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. On 27 December, 05:30 UTC, none was; `qjkha8p9e` and `qwbh8nmfq` are settled (items [996](rulings/996.md) and [993](rulings/993.md)).

In chat he owes the two answers under "The first tests with a real AI".

- **Only he can do:** [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do". `www.fec.gov` and `registry.cloudflare.com` are allowed now.
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. The discussion session numbers them from the pull requests' descriptions, and gives the next free number: 1001 by its handoff of 05:35 UTC |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p25-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p25/` into `S/p18`, but its `units/` straight into `S/p19`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/434858177031/scratchpad` by `S`, and `session_018BhceeJEABVR49faWuQ39m` by your session's id. (3) In `save.sh` change the branch and the folder from p25 to your number, and start `saveloop.sh` with `setsid`, again after each restart of the container; `merged.sh` and the watch too are started again then, while workflows go on by themselves. (4) Bring the first two paragraphs of `runs/later.md` up to `main`: every run is given it. (5) `runs/tree.sh <branch without claude/>` makes a worktree at `/home/user/<name>`; make one only of a branch that is yours. (6) Once a branch is handed over, take that unit's folder (`left.md`, `pr.md` or `body.md`) anew from `claude/p25-scratch`: what you copied first is older. `runs/refresh.sh <folder under units/>` does it, once you have put into it p25 for p24, and the path and session of (2) as what is replaced. The notes of the chain's units are in `six-pieces/<unit>/`, those of screens and small units under `units/` |
| Its small programs, in `runs/` | `start.py <run>` and `land.py` make a run's `.js`, which Workflow then starts with `scriptPath`; both take `SAY`, what the coordinator adds, from the environment, and `start.py` takes `BASE`. `land.py` also goes on from `build`, `check` or `mend <pr>`. `status.py`: who is at work. `lands.py`: what each landing returned. `pieces-on.py`: goes on with a unit written in parts. `watch25.sh`: watches others' merges, and the list of the session before (change its branches, folder and pattern; its `tail -0` leaves the list out). `cifail.sh <pr>`: what failed in `ci`. `screens-build.py` holds the screens' runs. Run Python as `python3 -I` where a script imports `copy` |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| After a landing | `bash docs/engineering/substrate/workflows/merged.sh <pr> <ids>`, in the background, closes the notices that the description lists |
| The discussion session | Arch #18, `session_018Bhceghb9Fx3DpE1TGq1aa`. It numbers decisions, makes folds, and orders the merges by Bob's word ("You make the decisions about what to merge first"). It alone watches the porting sessions. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md) |
| The Port B sessions | [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), "The sessions", has who they are and what each does. You and they never write to each other; repairs that touch none of your running packages can go to them through Arch |
