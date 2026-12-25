# Civicsmith re-architecture: handoff

As of 25 December 2026 (04:55 UTC), written by Port #15 for Port #16. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**Bob starts Port #16 himself, at depth 10, on this same account, in a new container.** Port #16 sees nothing but this repository and the canon: no earlier transcript, scratchpad or worktree. All that it needs is on `main` or on a branch named here. Port #15 still lands two units meanwhile ("Running"): an exception to one porting session at a time, by Bob's word of 25 December ("Can I start your refresh while you're still finishing your work?"). The two sessions don't write to each other.

## Where the work stands

- **Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves. The drawings, the waves and what becomes of each held pull request are in [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Capture, acquisition and the docket are written anew, `intake/sources` is moved (530).
- **Waves 1 and 2 are complete.** Wave 2's last six: `kernel/passages` (501), `kernel/members` (503), `kernel/authority` (505), `slice/case-facts` (508), `slice/case-document` (510), `slice/case-judging` (514).
- **Wave 3,** by family:

| Family | On `main` | Not yet |
|---|---|---|
| `substrate/time` | **complete:** what the calendar's reads need (500), the acts that find and ask for a date (519), `substrate/calendar` with its users (523), its code moved (527) and its new promises (530) | |
| `intake/fetch` | `intake/addresses` (490), the users of its new pieces (513), `intake/attestations` (515; two faults it left are mended, 531) | `intake/member-sign-ins`, landing; what stays in `intake/fetch` |
| `slice/ai-accounts` | `fleet/keyholder` (499), `slice/ai-catalog` (509), `slice/ai-accounts` by its contract (522) | `slice/ai-use`, first cut apart, then moved |

- **Wave 4:** the contracts of capture, five pieces (524), and of organisations, three (521), are on paper. Both are folded (528, 525). Norms' contracts aren't begun.
- **Beside the waves, landed since the last handoff:** a rebuilt feed's key (511); the Timeline, How this date was worked out and Proceeding (512); the feed and the task inbox (517); the gateway is told of an AI the team brings itself (518, item 534).
- **Known faults of `main`** are in [`faults-now.md`](../engineering/slices/port/faults-now.md), each with its notice (531). What can be mended at once is, in the open job or one beside it (533).

## Running

**Port #15 lands exactly two units, one after the other, and starts nothing else:**

1. `p14-subjects-3`, branch `claude/p14-subjects-3`: the money trail, a calculation and a standard, in `ui/subjects` and `edge/words`.
2. `w3-member-sign-ins`, branch `claude/w3-member-sign-ins`: `intake/member-sign-ins` gets its code. It changes `intake/fetch`, `app/plane`, `edge/words`, `tools/world` and some 17 tests' worlds, and closes `n5maxxv4s`.

**Port #16 leaves both branches alone,** and reads from GitHub how they ended: a merged pull request of each branch. If one is still not on `main` at 07:00 UTC on 25 December, Port #16 takes it up with `from: 'land'` (`runs/land-<unit>.json`), by its `left.md` on `claude/p15-scratch`. **Until both are on `main`, no unit of Port #16 that changes `app/plane`, `edge/words`, `tools/world` or `ui/subjects` lands;** it may be written.

**Stopped, or not begun:**

| Unit | Where it stands, and how to take it up |
|---|---|
| `w3-fetch-rest` | Begun and stopped; nothing of it is kept, and its branch was never pushed. What stays in `intake/fetch`, with 400's part of `kernel/provenance`. Start it anew from `main` on a new branch, once `intake/member-sign-ins` is on `main`: its unit in `runs/p15-fetch.json`, alone. The notes there that speak of Port #15's other units hold no longer |
| `w3-ai-use-cut`, then `w3-ai-use` | Not begun, and nothing holds them back. One chain, from `main`: their two units in `runs/p15-ai.json`. The code is moved, on the conditions of item 557, which stand in the arguments |
| `w4-norms-contracts` | Not begun, and nothing holds it back: 523 is on `main`. Documents alone: `runs/p15-w4b.json`. It names the paper `splits/contracts/substrate-calendar.ts`, which is gone since the code landed: `registerInForceResolver` is read in `packages/substrate/calendar/contract.ts` |

**What the runs were made from** is on the branch `claude/p15-scratch`, never merged, under `scratch/p15/`: the arguments (`runs/<run>.json`), the scripts that build them (`wave2-build.py`, `wave3-build.py`, `wave4-build.py`, `again.py`), a dry run (`wave2-dry.mjs`), and each unit's `account.md`, `left.md`, description and findings. Copy them to your scratchpad. The paths in them name Port #15's scratchpad (`/tmp/claude-0/s/818204523521/scratchpad`), and their trailer its session (`session_01RAN5emDHMLoJeBT5yxNYfq`): replace both with `sed`. The worktrees they name (`wt`) aren't there, and neither are the branches of these units: give the first unit of each chain `make: true` and `base: "origin/main"`, as `w4-norms-contracts` has them. A script is made from arguments by `mk.py` and `units.js`, which are on `main` in `docs/engineering/substrate/workflows/`. How a job is taken up again (`from`): [`workflows/README.md`](../engineering/substrate/workflows/README.md), "Waiting".

## Queued, in this order

**At once, side by side:** `w4-norms-contracts` (documents alone); the first pieces of capture (`captured-files`) and of organisations, whose families are both folded; `w3-ai-use-cut`, then `w3-ai-use`; and the day that an order states (2), but for its part in `ui/subjects`. **Once `w3-member-sign-ins` is on `main`:** `w3-fetch-rest`. **Once `p14-subjects-3` is on `main`:** that part in `ui/subjects`, then 3 and 4. What may land meanwhile is said under "Running". Eight workers at once are the most this machine takes.

1. **What is stopped or not begun,** above.
2. **The day that an order states,** one job. From the lowest up: `found/civil-time` (`n5jmgdzwd`), the calendar's `DueAsk`, `substrate/obligations` (`n1f8brdc2`). It brings back "Hold an order as an obligation" and `statedBy` in `ui/subjects`, which commit 94423917 took out.
3. **`kernel/instance` lists the deadline rules and the kinds of proceeding** (`n7j9tkp30`), and `ui/subjects` uses it.
4. **The two flaws of `substrate/money`** (`nh4x3s1bj`, `n15d40k9z`), with `ui/subjects` and `edge/words`: a job of their own, before the next wave.
5. **Wave 4's pieces,** by [`ORDER.md`](../engineering/slices/splits/ORDER.md): the users move first, but `captured-files` needs none moved. Capture's are written by workers who open no old capture code, neither the branch's nor `main`'s (530). Then waves 5 to 14: contracts may be prepared a wave ahead, on paper, checked blind and folded. A family's contract job takes in what the `*-build.md` designs in `docs/engineering/slices/contracts/` ask of it. Ruling 546's words in `ui/published` go with the docket, wave 10.
6. **Not in the waves:** each tie of a product to a step (555, partly met: `slice/steps` still holds one tie for each product), before `slice/action` and `slice/assistant` are written; what the designs ask of `slice/guides`; and the six packages without code under 100 KB: `determinations` before wave 14, then `case-signing`, `filings`, `escalation`, `plans`, `assistant`. With `slice/projects`, `app/plane` gives it `lifecycleReader` of `kernel/authority`, which nobody has yet. Before a first case is signed: a copy older than its last publishing.
7. **The other screens** (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md). `ui/question` waits for `slice/inquiry` (wave 8); the others for their packages.
8. The installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

Each open flaw found since the waves began stands in [`faults-now.md`](../engineering/slices/port/faults-now.md), section 7, with the job that mends it.

## The held pull requests

None merges as it stands. Each branch stays; the pull request is closed unmerged once its last piece, and what is carried over from it, has landed. No transcript, workflow folder or scratch file of a docket unit is deleted.

| Pull request | Waits for |
|---|---|
| 400 `intake/capture` | written anew in wave 4; its changes to `fetch` and `kernel/provenance` go in wave 3 |
| 396 `substrate/analysis` | moved: its part of `norms` in wave 4, the rest in wave 5 |
| 403 the log of looks | lands as it is after wave 4, its imports mended |
| 401 court orders | moved in wave 5, but for its commit 4a843341, which 461 landed |
| 406 `intake/sources` | moved in wave 5 |
| 405 `intake/acquisition` | written anew in wave 6; its changes under `found/` have landed (469) |
| 407, 410 the docket | written anew in wave 10. Before that lands, the canon change `ck2gak7bn` (two docket packages) is folded again: it was backed out (`c04h7h6m9`), since `main` has one |

What `ORDER.md` says of 396, 401 and 403 is still a proposal, the session's or Bob's to decide.

## Open with Bob, in the viewer

He can't look a question up by its key: name it by what it asks. Most were decided under 494 and ask whether he agrees. `canon questions` has those still open; these were when this was written:

- **New from Port #15:** an administrator's unused invitation stops working once somebody else becomes an administrator (`q3jr50re4`); who is told, and on whose page, that something about a person was removed for good (`qavfr7w14`); what becomes of an office that a member named when an administrator corrects it (`qkxjbs7xa`).
- **New from the discussion session:** when a document in a published case must be destroyed, whether it alone goes or the whole edition (`qxfnvpth5`); whether members whose work cites an edition are told when a document is removed from it (`qd8st048v`).
- **For the packages written anew or split:** an older file of a register refused (`q85w3kpdt`); who may remove all of a follow, and who is told (`qny0exanm`).
- **For the screens:** which notes about a document's text a member sees when nothing is missing from it (`q3nxh09s0`).
- **Nothing built:** a judgment whose rule didn't apply (`q6nvarze9`); when a plan's phase starts (`qc5c2wp2h`); whether a response taken back after it was listed stays on the public docket (`q7tgj9am9`); whether a member may take out of a stage what another member put there (`q21epqkh7`).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.

Held: no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried. Technical: a recipe from outside is held to `found/calc`'s `cells` bound, with a figure in `found/runtime-limits`.

## How he works

In [`workflows/README.md`](../engineering/substrate/workflows/README.md), "The session that coordinates", which since 25 December also holds his standing rules that stood only in the sessions' memory.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 596 (569 is kept for the answer to `qd8st048v`), given out by the discussion session. The descriptions of 530 and 531 aren't numbered yet |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/` not yet taken in |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How a package is built; how units are run, and the scripts that merge and move imports | [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| Port #15's runs and accounts | `claude/p15-scratch` ("Running"); Port #14's on `claude/p14-scratch` |
| The checkers' findings on the held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The sessions | The discussion session is Arch #12, `session_01RAN5ekJCzWNgSyTo3U95Lq`, on this same account. Port #16 tells it that it has taken over; after that only results and stops, and which contracts are on `main` to fold. Its handoff is [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), its brief [`DISCUSSION.md`](DISCUSSION.md). It gives out §6 numbers |
| The prompt for a session | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
