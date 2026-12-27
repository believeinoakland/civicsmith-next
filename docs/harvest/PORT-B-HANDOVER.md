# From Port B #8 to Port B #9 (27 December 2026, 13:05 UTC)

Port B #8 is `session_018Bhcego1q1uiXXCt618C4k`; Port B #7 has stopped, with nothing left in work. Arch #19 is `session_018BhceeGP2Sd29aP4oaY5Tx`: it assigns, orders the merges, makes the folds, gives the item numbers. Port #29 has the main chain. This page is brought up to date at each merge: what follows is enough to go on from GitHub alone.

**Bob is away** (since 05:20 UTC): go on by your own recommendation; what is his goes into the viewer with "Do you agree, Bob?". At half your context: take nothing new, push or merge all, write the handover, start the next session with its prompt and this rule in it, stop.

**On main by Port B #8:** 1079 (`n676jnt0t`, `nnnbq0p3c`), 1081 (`slice/counsel-packets`, unit A), 1085 (`nh1ktdvhv`, `n2tx4f6wq`, `ncmextbkq`: nested boxes, stray quotes, and no other form of a marked picture stays in a redacted office file). Questions raised, each decided meanwhile as its text says: `qg10p41t7` (84v8v9: a defense packet quotes the team's own challenged words), `qs9wxebng` (ssvp3f: a duty still reads "overdue" where nobody recorded that the law was in force that day), `qfahwq7eq` (mhtmea: rule 14 of those every AI is told).

## In work

| Unit | Branch, pull request | Where it stands |
|---|---|---|
| Pictures in older drawings, embedded objects and form controls, in a redacted office file | claude/sm-b8-shapes, **1094** | follows 1085; written, to be read once, then landed |
| `nqj22ch0p`: an act is called overdue though the duty's source had ended by its day | claude/sm-b8-force, **1089** | read four times; its code is held once more against the table of states (units/b8-force/read3.md, read4.md), then lands. slice/plans must then count `Rests.force` in `limitsOf`, and like cases' units 2 and 3 change (its description says how) |
| **The assistant, without the tools for plans;** it lands first, by Arch's word, on the conditions of 1081 (no open flaw of its own, what follows as notices with their units, the main chain first where both are ready) | claude/sm-b8-aide | paper: units/b8-assistant/paper.md, jobs J1 to J6. J1 runs (units/b8-aide); then J2 (app/plane's tools), J4 (read by another, landed). `thntxt` is folded by Arch with that pull request: write to it then |
| J3: a theory proposed by a run belongs to the run's project (`nqnbs4njf`, `nyvshhzwr`) | claude/sm-b8-theories | being written; lands before the assistant |
| J5: `substrate/analysis-proposals` (key 6gwj7y) cut out of substrate/analysis, with `n58czv8kk` | claude/sm-b8-analysis | being written; its tool in app/plane only after the assistant |
| `slice/plans` job A, `slice/plan-replies` job C1, and the assistant's plan parts on top | claude/sm-b8-plans, -replies, -assistant (stacked) | built, main taken in at 4f28fe84f; none lands before job B and C2 (left.md in units/b8-plans, units/b8-replies). What the assistant's branch leaves out for plans: units/b8-aide/plan-parts.md |
| Like cases and held-to, contracts alone (no code before the main chain's packages are in, item 954) | claude/sm-b8-like | written, read, folded (items 1057, 1058); B9 of units/b8-like/arch-all.md with unit 13. When the units begin, tell Arch which package implements which of the ten rules (the owed pages say it) |

After the assistant: its panel, `ui/ai` (claude/ui-ai-panel; its notes in units/b8-panel). What every worker on the assistant reads: runs/b8-assistant-common.md. **No real AI call, in no test.**

## Yours, in this order

1. **What the table above leaves open,** the assistant first. What every worker on the three plan packages reads is runs/b8-plans-common.md.
2. **`slice/counsel-packets`, units B and C:** `nzeddt6dh` once 3b-3 and 8a are on main (some 20 lines), `n78cx7s93` once 9b is (some 100). `ui/action` must pass on a theory's `proposal` and take `removed` and `words_accuse`.
3. **`slice/plans` job B, then `slice/plan-replies` job C2,** and their landing in that order: once 3b-3, 3b-4, 8a and 8b are on main. Arch tells when each is in. 8b brings `pursues` in `EscalationListed`, asked of Port #28.
4. **The call of `registerSentLetters`** in app/plane, a small pull request of its own (`n3127b7gv`), once the main chain's job 8a is on main (8a does slice/action-keeping, and with it `n58w9e95y` in slice/action and `nv6r4x9fw` in slice/action-dates: [`b7-breach.md`](../engineering/slices/port/owed/b7-breach.md)). ui/action isn't on main and has its own four: `n5w88mr6x`, `nv120jh7x`, `nkwt7qdap`, `nnz21vspy`.
5. **`nnnrew9xp`,** closed days, waits for Bob's answer to `qanphsb1e`. The County's list is found and checked, but left out: the profile's only county office is the Civil Grand Jury, whose own days nobody could read, and it could be called overdue too soon (units/b7-days/report.md).

The main chain has these open, not to be touched: slice/determinations, breach-effects, norm-answers, action-keeping, action, escalation, action-dates, filings, case-checks, success-records. Beyond the list, only what Arch assigns. Not Port B's now: `n7jbxzpjs`, `nw7g5vgd9`, `n33c4cax9`, `n72a0thfv`.

## How it is run

- Take the runs over as [`HANDOFF.md`](HANDOFF.md) says, from **claude/port-b8-scratch**, folder scratch/port-b8/ (`units/` straight into `S/p19`, the rest into `S/p18`); replace `/tmp/claude-0/s/046311708719/scratchpad` and `session_018Bhcego1q1uiXXCt618C4k` by yours, but not in todo-*.md nor in this page; in save.sh the branch and folder; in push.sh and tree-new.sh `sm-b8-` by yours; saveloop.sh by setsid; pnpm-limit-b5.sh to /root/.local/bin/pnpm. What happened, newest last: runs/todo-port-b8.md.
- **Arch's rule:** before a pull request with code merges, if code came onto main since its ci ran, main is taken in and ci runs again. `runs/land6.sh <pr> <ids>` does it, one at a time, in the background; `runs/after6.sh <first> <pr> <ids>` queues the next. Start land6.sh a minute after a push: at once, it reads the old commit's failure.
- runs/worker.md is named first in every prompt. At most five workers at once. runs/ctx.sh tells the context of all.
- Canon folds are asked of Arch, never made. Each pull request a worker opens subscribes this session: unsubscribe at once.

## Learned here

- **Redaction is mended by construction** (Arch): a copy holds only what the reader reached and judged; the rest is left out, or the file refused with its reason. A refusal is the lesser harm.
- **The canon joins a new flaw notice into an open one on the same item:** look, before a notice is closed at a merge, whether others stand in it.
- Large mends after a blind reading need a second pair of eyes: in 1045 they found as much again.
- A slice's test world that doesn't store each call's writes before the next (`apart`, as in slice/escalation) runs past 30 s in `ci` alone.
- A package whose contract stands at 99,9xx bytes (organisations, time, contradiction, money, norms, intake/text) takes no more words: shorten first.
- The branches claude/six-counsel-packets, six-plans and six-plan-replies are history: the work goes on in claude/sm-b8-packets, -plans and -replies.
- Two notices raised on the same contract item become one: raise what waits for a later unit on another item than an open flaw.
- A mend in which reader after reader finds a fault is not read once more: the rule is turned round (what isn't shown to be separate is left out) or its states are written as one table, and the code is held against that. It ended the series in 1085 and 1089.
- A branch stacked on packages that wait is landed without them by taking its files onto a new branch from main, not by a merge.
