Which AI account serves a piece of work, what is held for it and what it took have a package of their own. The code was in `slice/ai-accounts` and is moved, behind the contract written first (`docs/engineering/slices/splits/ORDER.md`, wave 3; harvest map §6 items 525, 528, 529, 531 to 535). With it the family of `slice/ai-accounts` is whole: `fleet/keyholder`, `slice/ai-catalog`, `slice/ai-accounts`, `slice/ai-use`.

## What it does

- **`slice/ai-use`** has its code: `choose`, the holds, the calls and their cost, budgets and the free amount, what waits for an account's owners (`aiAttention`), the question about exploring, the name a member goes by with a provider, and the counts a team shares. `startAiUse` provides six ops, registers one consumer, `ai-use-upkeep`, and fills the slot of `slice/ai-accounts` by `registerUseOfAccounts`.
- **`slice/ai-accounts`** publishes `accountsHeld`, `registerUseOfAccounts` and their types; all that only the use needed is gone from it.
- **`app/plane`** starts it last of the three; the whole record in `slice/restore`'s test has its tables; **`edge/words`** has a file of codes for it. The wording is unchanged but for two sentences that said something false: a provider's new term, and an account's AI that objected.
- **Faults of the moved code, mended on the way:**
  - counts that weren't received for more than 31 days were dropped; now they are sent, 31 days at a run, until caught up;
  - a step outside any project, paid by a project's account, didn't set the alarm;
  - once a project was purged, what its account had paid was lost to the act's cost, to the member and to the plan's free amount; its holds are now kept, without the owner;
  - counts and looks were grouped by a fraction, so not by UTC day and by quarter hour;
  - a member's own account went on telling of a project that the member may no longer see;
  - an account kept one trouble alone, so a later limit hid that its credit was empty; now each is kept with its own end. A trouble told again after a call was cleared by that call's report;
  - `connecting: 0` was taken for a connecting; and another's session could report on a member's own exploring.

## How it was checked

The eleven test files of the use moved with it, with new cases for each mend. A blind check of the moved code found eight faults, all real and all mended (the last four points above and the two sentences among them). `pnpm check` passed on `slice/ai-use`, `slice/ai-accounts` and `edge/words` after the mends, and, with `main` merged in, on the three packages both sides changed: `edge/words`, `app/plane` and `slice/restore` (142 tasks); after #546 came in, on `edge/words` and `app/plane` again. Neither merge had conflicts. Not tested: the migration step for the new shape of `account.health`, over a row that holds a trouble. `ci` runs the rest.

## Contract changes, and who must act

Both contracts are as their papers, which are deleted. `canon merged --dry-run` raises one notice:

- `slice/ai-accounts` `accountsForWork`, `AccountsForWork` (gone to `slice/ai-use`) -> **`slice/assistant`**, which has no code: in its own job it takes the seam from `slice/ai-use`, made of `AiUseRoot`.

Nobody else must act: `app/plane`, `edge/words` and `slice/restore` are brought into step here (docs/engineering/slices/port/owed/w3-ai-use.md).

## Technical decisions, as the text of a harvest map §6 item

> **The use of AI accounts has its own tables, and what a purged project's account paid still counts** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) The upkeep keeps a purged project's holds and takes the owner off them, so the plan's free amount, the member's use and the act's cost stay true, with no payer named. *Tradeoff:* a hold outlives its project, naming only account, member and act. (2) An act whose last step was paid by a project since purged asks the member to agree to the next payer. *Tradeoff:* one question more; no payer changes unasked. (3) An account keeps each trouble apart; told first is the empty credit, then the limit, then the fall, and of two limits the later end binds. (4) `ai-use-upkeep` takes the place of two duties. *Tradeoff:* a team that shares its counts for the first time may wait up to a day for the next run. (5) The tables begin in today's shape and take nothing over from `slice/ai-accounts`, as nothing is installed (item 528). *Tradeoff:* a development copy made before loses its counts and holds. (6) A refused credential's change is told as `machine:slice-ai-use`'s. (7) The tests' lists, routes and stand-ins are copied. *Tradeoff:* a change to a list's form is made in three places.

## Left open

- `app/plane` gives `accountsForWork` to nobody yet, since `slice/assistant` has no code.

No known fault. No question for Bob.

## Notices

Met, to be closed by this pull request: `n686j81az`, on `slice/ai-use`, which asks for just this move.

Left open, on flaws and rules this branch doesn't touch:

@@N@@

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
