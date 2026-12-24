# Civicsmith re-architecture: handoff

As of 24 December 2026, written by Port #13 for Port #14. **This is one page, replaced whole each time.** Never add a second "Now" section; git keeps the older ones. It carries where the work stands, what runs and the queue, and no rule of process (488): that goes in a skill, `BUILDERS.md` or the workflows' README, a rule of Bob's in its ruling too, and what one package owes another in [`OWED.md`](../engineering/slices/port/OWED.md).

**Bob starts Port #14 himself,** at depth 8. It starts no successor.

## Where the work stands

- **Every package whose contract passes 100 KB is split before the first installation** (528, 529): 26 packages into 69 pieces, in 14 waves. The drawings, the waves and what becomes of each held pull request are in [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md). Capture, acquisition and the docket are written anew, `intake/sources` is moved (530).
- **Wave 1 has mostly landed.** The 29 new names are in (432, 434, 436 to 440), each only passing its items on from the old package, and so are their 56 users (441 to 451, 453, and 456 for contracts taken whole). What is left of it is under "Running".
- **Known faults of `main`** are listed in [`faults-now.md`](../engineering/slices/port/faults-now.md): 47 in packages with code. What can be mended at once is, in the open job or one beside it; a notice is for what can't be (533). Nine wait for the job that splits or changes their package (532); those in packages written anew go to that job (531); the other ten are mended before wave 2.
- **Open notices:** ten on `k8jkfx` (ruling 487: a member's document on a public docket goes as a cleaned copy), one each on `slice/projects` and `slice/understanding`, which wait for their code. During the port, work may land past a notice on a flaw it doesn't touch and that can't be mended at once (533).

## Running

**These seven are Port #13's to land; it starts nothing new.** The next session takes over any that hasn't merged once Port #13 has ended. Those not pushed yet stand in Port #13's container alone.

| Branch | What it is |
|---|---|
| `claude/w1-readers` (457) | 398, 404 and 411 as one: the readers of files, and whether text was lost |
| `claude/w1-405` | what 405 changed under `found/`; after `w1-readers` |
| `claude/p13-setup` (455) | fault 47: setup sends nobody to a screen that doesn't stand |
| `claude/p13-limits` | fault 45: the depth of a published case's page |
| `claude/p13-copy` | commit 4a843341 of 401: a docket entry says that it carries a cleaned copy (533) |
| `claude/p13-rung1`, `claude/p13-rung2` | fault 46: an expunging is `terminal` in all packages |

## Queued, in this order

1. **The known faults that are mended before wave 2,** as far as the seven above leave any: the ten are rows 37 to 43 and 45 to 47. Beside them, Declared bias (`ui/settings`) sends members to "People", which doesn't stand (455).
2. **The notices of every fault still on `main`,** by the list in `faults-now.md`, once wave 1 has landed and before wave 2 (531).
3. **Wave 2, which waits for Bob's word:** `record`, `authority` and `case-document`, moved, each family's contracts first. Then waves 3 to 14, by `ORDER.md`; a family's contract job takes in what the `*-build.md` designs in `docs/engineering/slices/contracts/` ask of it.
4. **Not in the waves:** what the designs ask of `substrate/money`, `substrate/obligations`, `slice/steps` and `slice/guides`; and the six packages without code under 100 KB: `determinations` before wave 14, then `case-signing`, `filings`, `escalation`, `plans`, `assistant`. Before a first case is signed: a copy older than its last publishing.
5. **The other screens** (493), in the order of [`e-ui-port.md`](../engineering/slices/port/e-ui-port.md): `ui/question`, `ui/subjects`, `ui/published`, the code of `ui/feed`, then those whose packages are written.
6. The installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459). Nothing is installed while a flaw notice is open (531).

## The held pull requests

None merges as it stands. Each branch stays; the pull request is closed unmerged once its last piece, and what is carried over from it, has landed. No transcript, workflow folder or scratch file of a docket unit is deleted.

| Pull request | Waits for |
|---|---|
| 398, 404, 411 | `claude/w1-readers`, which lands them as one |
| 400 `intake/capture` | written anew in wave 4; its changes to `fetch` and `kernel/provenance` go in wave 3 |
| 396 `substrate/analysis` | moved: its part of `norms` in wave 4, the rest in wave 5 |
| 403 the log of looks | lands as it is after wave 4, its imports mended |
| 401 court orders | moved in wave 5, but for the commit on `claude/p13-copy` |
| 406 `intake/sources` | moved in wave 5 |
| 405 `intake/acquisition` | written anew in wave 6; its changes under `found/` are `claude/w1-405` |
| 407, 410 the docket | written anew in wave 10. Before that lands, the canon change `ck2gak7bn` (two docket packages) is folded again: it was backed out (`c04h7h6m9`), since `main` has one |

What `ORDER.md` says of 396, 401 and 403 is still a proposal, the session's or Bob's to decide.

## Open with Bob, in the viewer

He can't look a question up by its key: name it by what it asks. All were decided under 494, and ask whether he agrees.

- **Built, or being built, so:** signing with a device's key beside the passphrase (`qbsjzg1pd`); which AI account packages are written anew (`qfaxh2a1r`; best answered before `ai-accounts` is split, in wave 3); the hand-made step at Cloudflare for an AI that isn't listed (`q682qz4dd`); the address a document came from stays in the log of looks after it is expunged (`q2dh28qmq`).
- **For the packages written anew or split:** a response its sender takes back (`qa60sa6pq`); which arrival a response belongs to (`qqq4wz4tw`); a response whose sender nobody recorded (`qjmn2740s`); a court's order judged by document (`qw3xp18ne`); streets left out of what agendas name (`q7d14h1n7`); an older file of a register refused (`q85w3kpdt`); who may remove all of a follow (`qny0exanm`).
- **Nothing built:** how near in time an archive's copy must be (`q9hz3kaad`); a sheet's name in a place looked at (`q7n0rvg5d`); that a copy put back has lost withdrawals (`qrsq7qgqv`); a judgment whose rule didn't apply (`q6nvarze9`); a hold keeps the threat that prompted it (`qnyhe57s7`); an escalation that ends for no breach (`qtf3kk4sw`); when a plan's phase starts (`qc5c2wp2h`); the assistant's work of a member who left the project (`qwxyq8vv6`).
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.

Held: no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried. Technical: a recipe from outside is held to `found/calc`'s `cells` bound, with a figure in `found/runtime-limits`.

## How he works

In [`workflows/README.md`](../engineering/substrate/workflows/README.md), "The session that coordinates". He wants usage not held back until 26 December. Bob, 24 December, typed to Port #13: "I was expecting you to be doing real work while I was away from my computer. BUt I come back to find that you're halted waiting on something you should have been able to figure out yourself (or at least put aside for the time being while you do other productiive work)."

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. Next free: 534, given out by Arch |
| What is owed, and what only Bob can do | [`OWED.md`](../engineering/slices/port/OWED.md), and the pages in `port/owed/` not yet taken in |
| What every slice contract keeps | [`RULES.md`](../engineering/slices/contracts/RULES.md) |
| How a package is built; how units are run, and the scripts that merge and move imports | [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| The checkers' findings on the held code | `claude/p11-evidence`; the earlier docket's on `claude/p9-docket-evidence` |
| The sessions | Port #13 is `session_018BhceeSbwYx41WoLDgr86o`, depth 7. The discussion session is Arch #11 (`session_018BhcecKfAkm261PHWPxMGh`; [`DISCUSSION.md`](DISCUSSION.md)); it gives out §6 numbers, and wants only results and stops |
| The prompt for a session | [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) |
