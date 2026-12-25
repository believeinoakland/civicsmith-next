# Civicsmith re-architecture: handoff

As of 25 December 2026 (01:15 UTC), written by Port #14 for Port #15. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**Bob starts Port #15 himself, at depth 9, on another account.** Port #15 sees nothing but this repository: no earlier session, memory, transcript or container. All that it needs is on `main` or on a branch named here.

## Where the work stands

- **Every package whose contract passes 100 KB is split before the first installation** (528, 529), in 14 waves. The drawings, the waves and what becomes of each held pull request are in [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Capture, acquisition and the docket are written anew, `intake/sources` is moved (530).
- **Wave 1 is complete** (469 was its last).
- **Wave 2:** Bob gave his word: "Start wave 2 when ready". All its contracts are on paper (470, 472, 473) and folded; `kernel/record-declared` (482) and `kernel/record` (495) have landed.
- **Wave 3:** all its contracts are on paper (483, 484, 485) and folded; `intake/addresses` has landed (490).
- **Beside the waves, landed:** money, obligations and steps (468, 474, 479); the directory of people, and its accented order (475, 486); what the feed reads of the kernel (477); the published case's screens (488), and a stranger's page that loads only its own screens and words (497); the screens People and Person (496); the installer's contract (466); units wait only for pull requests that touch the same packages (476, 487).
- **Known faults of `main`** are in [`faults-now.md`](../engineering/slices/port/faults-now.md), each with its notice (531). What can be mended at once is, in the open job or one beside it (533).

## Running

**Nothing runs.** Every job was stopped at a clean point, and no worker's container is needed. No pull request is open but the held ones below.

**Stopped, each to be taken up again** (each chain in the order written):

| Run | Where it stands |
|---|---|
| `wave2-2-record` | `w2-passages`, not begun. **It comes first:** it is small, and two finished pieces wait for it |
| `wave2-3-authority` | `w2-members`: written whole, its writer not compacted (652,000 tokens), a member's sight of their own cover (543) included; NOT checked: `from: 'check'` (two checkers). Most of wave 3 waits for it. Then `w2-authority`, not begun. `ui/settings` has two notices, to show the cover |
| `wave2-4-case` | `w2-case-facts` and `w2-case-document`: finished, checked and corrected on their branches, no pull request; `from: 'land'` once `w2-passages` is on `main`. Then `w2-case-judging`, not begun |
| `wave3-2-time` | `w3-time-reads`: written, NOT checked; `from: 'check'`. Then `w3-time-acts`, `w3-calendar-users`, `w3-calendar-move`, `w3-calendar`, which must meet the notices `ncq3q58xk` and `npxntfkp0` (norms no longer registers its in-force read) and `nm473151q` (obligations takes calendar's handle) |
| `wave3-3-fetch` | `w3-fetch-users`: its branch ends in one UNFINISHED commit of a stopped worker. Start it anew from `main`, on a new branch. Then `w3-attestations`, `w3-member-sign-ins`, `w3-fetch-rest` |
| `wave3-4-ai` | nothing kept: `w3-keyholder`, `w3-ai-catalog`, `w3-own-ai-gateway` (534), `w3-ai-accounts`, `w3-ai-use-cut`, `w3-ai-use`. The code is moved, on the conditions of item 557, which stand in the arguments |
| screens (`args.json`) | `p14-feed` (the code of `ui/feed`): written, checked and corrected on its branch, but three known faults hold it. Its `left.md` says what they are and what is decided; one is mended only once `w2-members` is on `main`. Then `from: 'build'`, a blind check of what changed, and land. `p14-subjects-2` and `p14-subjects-3`: not begun |

**What the runs were made from** is on the branch `claude/p14-scratch`, never merged, under `scratch/p14/`: the arguments (`runs/<run>.json`, `args.json`), the scripts that build them (`wave2-build.py`, `wave3-build.py`, `again.py`), the workflows as run (`*-units.js`), and each unit's `account.md` and `left.md`. Copy them to your scratchpad. The paths in them name Port #14's scratchpad and worktrees, and their trailer its session: replace all of these with `sed`. How a job is taken up again (`from`): [`workflows/README.md`](../engineering/substrate/workflows/README.md), "Waiting".

## Queued, in this order

1. **The jobs above:** `w2-passages` and the check of `w2-members` first, side by side; then what waits for each. Eight workers at once are the most this machine takes.
2. **With the discussion session:** the key lists that `canon package-keys` was to write anew are in step on `main` (checked over all packages, 25 December), but for `ui/subjects`, which wasn't among them and lacks the keys of its last three screens (`x6e7zq`, `ctghwy`, `pex8b5`): whoever lands those screens writes it. `substrate/people` (`7nmas2`) and `substrate/interest-checks` (`b62mnn`) get theirs with their folders. The canon of `substrate/organisations`' three pieces is folded (`cj32kxbjg`), so they may start; so is that of capture's five (524; `cgge8dx1b`), and `intake/captured-files` (`9rk3s8`) gets its key list with its folder. It folds a later wave's contracts once the porting session tells it that they are on `main`. The decisions in the descriptions of 486, 488, 490, 495, 496, 497, 500, 499 and 501 are items 560 to 568, in that order; those of 455, 458, 459, 469, 472, 470, 473, 482, 503 and 505 are items 570 to 579, in that order; those of 508 to 514 are items 580 to 586; and those of 515, 518, 517, 519, 521, 522, 524, 523 and 527 are items 587 to 595, in that order. The entry that 488 recommends under `wx0txe`, for the list of published cases, is folded (`5c6yd3`).
3. **Wave 4 onward,** by `ORDER.md`. Contracts may be prepared a wave ahead: on paper first, checked blind, folded, then the pieces, which worked well for waves 2 and 3. A family's contract job takes in what the `*-build.md` designs in `docs/engineering/slices/contracts/` ask of it. Ruling 546's words in `ui/published` go with the docket, wave 10.
4. **Not in the waves:** each tie of a product to a step (555, in `slice/steps`), before `slice/action` and `slice/assistant` are written; what the designs ask of `slice/guides`; and the six packages without code under 100 KB: `determinations` before wave 14, then `case-signing`, `filings`, `escalation`, `plans`, `assistant`. Before a first case is signed: a copy older than its last publishing.
5. **The other screens** (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md). `ui/question` waits for `slice/inquiry` (wave 8); the others for their packages.
6. The installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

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

- **For the packages written anew or split:** streets left out of what agendas name (`q7d14h1n7`); an older file of a register refused (`q85w3kpdt`); who may remove all of a follow (`qny0exanm`).
- **For the screens:** which notes about a document's text a member sees when nothing is missing from it (`q3nxh09s0`).
- **Nothing built:** a judgment whose rule didn't apply (`q6nvarze9`); a hold keeps the threat that prompted it (`qnyhe57s7`); an escalation that ends for no breach (`qtf3kk4sw`); when a plan's phase starts (`qc5c2wp2h`); the assistant's work of a member who left the project (`qwxyq8vv6`).
- **Raised last:** whether a member may take out of a stage what another member put there (`q21epqkh7`); whether a response taken back after it was listed stays on the public docket, or only a notice of it (`q7tgj9am9`).
- **Answered and folded:** six answers of his, recorded as rulings 558 and 559 (pull request 502).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.

Held: no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried. Technical: a recipe from outside is held to `found/calc`'s `cells` bound, with a figure in `found/runtime-limits`.

## How he works

In [`workflows/README.md`](../engineering/substrate/workflows/README.md), "The session that coordinates", which since 25 December also holds his standing rules that stood only in the sessions' memory.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 596 (569 is kept for a point still with the discussion session), given out by the discussion session |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/` not yet taken in |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How a package is built; how units are run, and the scripts that merge and move imports | [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| Port #14's runs and accounts | `claude/p14-scratch` ("Running") |
| The checkers' findings on the held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The sessions | The discussion session on the new account is Arch #12, started by Bob, who gives its session id. Its handoff is `docs/harvest/ARCH-HANDOFF.md` (on `main` soon), its brief [`DISCUSSION.md`](DISCUSSION.md). It gives out §6 numbers, and wants only results and stops |
| The prompt for a session | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
