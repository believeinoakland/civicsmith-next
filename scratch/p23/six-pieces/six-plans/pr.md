<!-- DRAFT by the first lander, 26 Dec 20:45 UTC. Fill every [..], take out this line, and don't open the PR while "Known faults" names one. -->
**What it does.** `slice/plans` has its code, every item of its contract bound: a plan and its matters, options, scenarios with phases and checkpoints that a member judges, what a reply changes (marks), reviews, days and reminders, the page, the history, and closing a plan with a copy of where it stood. It is joined to `app/plane` (start, readings, rebuild, holds, `src/planning.ts`), `edge/words` and `ui/find`. The page: `docs/engineering/slices/port/owed/six-plans.md`.

**How it was checked.** [`pnpm check packages/slice/plans packages/edge/words packages/app/plane` over the merged slice/escalation; until now it passed only with that package's `src/outward.ts` left out of the type-check.] Two adversarial checks, each finding mended or named below. Untested: the root's `shortReader` grading a held finding, that an office holder is kept back by `tellsOfSource`, and a wait of which no day is known, sorted last.

**Contract changes, and who must act** (nobody; `slice/plan-replies` and `slice/assistant`, which use it, are contracts alone)
- `PlanAct`, `PutByAct`, `planHistory`: an act tells what it put in the place of what stood.
- `startPlans`, `PlansStart`: takes `joinedSince` and `lastDeparture`; `app/plane` gives both here.
- `ScenarioShown`, `layOutScenario`: a checkpoint gives `afterDays`; a new refusal, `occurrence_unread`.
- `OfferUnknown`: an offer given back is judged anew less often.
- Comments alone: `remindMeOfOption`, `PlanCheck`, `repliesThatMarked`, `PLAN_ITEMS`, `adoptInto`, `PLAN_TEAM_TEXTS`, `MatterShown`.

**Decisions, as a §6 item** (all readings by the session, under Bob's delegation; number from Arch)
> `slice/plans` is built from its contract. A mark of a reply is settled only by an act of a member who was given it, so one left for others may name a phase as it was laid out before. An offer given back as it was read stays, since it may stand by a cure the member can't see; so one that nothing supports any longer may stay too. A phase starts by what happens and by no act. With any part of a determination withheld, how a matter stands reads `undetermined`, even where only a passage is. A rhythm of reviews set today begins at its next day. A reminder ends as its member leaves the project (the contract said: once they see the plan no longer, which nothing beneath can date); so an administrator who leaves a project whose plan they go on seeing asks again, and one who loses sight of a plan and regains it is reminded again; nobody is told of a plan they don't see. `closePlan` is never undone and asks for no password, since it destroys nothing. A plan is listed by its question only while the matter is suspected. The rest stands on the page.

**Left open.** The contract is 93,633 bytes, over the 90,000 past which one is cut again. `n81m164bb` and `n4y7ew6m4` stay for `slice/plan-replies`.

**Known faults**
- `phase_opened` never comes for a phase that waits on a stage or state of a matter's escalation (`nv3rc4ezc`, `escalationHistory` of `slice/escalation`), nor for one that waits on a duty's first occurrence (`nkx9tt3h6`, `occurrencesOf` of `substrate/obligations`). [Take out once both are met and `movesOf` of `done.ts` and `readFrom` of `phases.ts` call what they give.]

**Notices closed by this:** nemag8xpe, nxm14zc0f, ntyfccyqs, nvj42kkrp, nkg5p4ppm, np8r8egk5, n2t9pdhcp, n8r7adkta, n4tscx3jk, n4nvaf0kp.
**Notices it lands past** (item 533): `nskt0cra0` (`mainProgram` of `app/plane`) and `n6y57x91t` (`ui/find`): not touched here. [Those `notices --below` still names on packages only used: flaws or changed requirements of theirs, which this doesn't touch.]

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceezHvZxr4SZu7TpQ5m
