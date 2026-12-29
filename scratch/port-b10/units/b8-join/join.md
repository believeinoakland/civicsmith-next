# The join of the three plan packages (27 December 2026)

Joined over main d75919f00, by merges alone, all pushed:
| Branch | Head | Parents |
|---|---|---|
| claude/sm-b8-packets | 974be1ffe | 83fbcb79e, main d75919f00. Nothing of the join is unfinished there |
| claude/sm-b8-plans | 15528df69 | 0cdce2f06, 974be1ffe |
| claude/sm-b8-replies | 2037d0dab | 8e462ccce, 15528df69 |

Main has moved since (44fcbb4b3 as this was begun to be written) and is not merged in: `git diff origin/main` therefore shows more (found/images, found/redaction, tests of slice/filings and others) that is main's alone. Compare with d75919f00.

## How it was settled
- packets: four small conflicts (compose.ts, tsconfig.json, protected.ts, codes/index.ts), both sides. `filings.no_legal_advice` and `filings.not_for_filing` went out of protected.ts, since those words are in the vocabulary `counsel-packets`.
- plans and replies conflicted in some 200 files outside their package, by older states of what main has since. So, outside the package, the tree of the branch beneath was taken whole, and the unit's own changes put over it (the difference to the old head beneath: 83fbcb79e..0cdce2f06, and 0cdce2f06..bd21be468). The package itself is git's own merge, with no conflict in any of the three.
- substrate/norms is main's, byte for byte.

## What still differs from main outside the three (against d75919f00)
- slice/determinations, breach-effects, norm-answers, action-keeping, action, escalation, action-dates, filings, case-checks, success-records: nothing.
- app/plane: the three started, their readings, feeds, resting readers and rebuilds; `src/planning.ts`. edge/words: their words; the packet's codes stand in a vocabulary of their own, out of that of filings.
- substrate/obligations (plans): `changeSeen`, `changeLimits`, `ChangeLimits` and one assertion: a phase's mark and a checkpoint's day are told by them. On main in no form.
- ui/find, src/parts.ts and its test (plans): a plan can be marked, since `registerMarkable` is filled for `plan`.
- tools/world, src/intake-fetch.ts (plans): a test that starts slice/follow-readings leaves out the stand-in for follows.
- slice/restore, its tests' package list (replies): `[PLAN_REPLIES_PACKAGE, PLAN_REPLIES_READINGS]`.
- Three pages, docs/engineering/slices/port/owed/six-{counsel-packets,plans,plan-replies}.md, and pnpm-lock.yaml by `pnpm install`.

## Adapted, by what changed on main
- slice/determinations cut in two (1019): `consequenceOf`, `CONSEQUENCE_ID` come from slice/breach-effects. `PlansStart` and `PlanRepliesStart` take `effects: BreachEffects`; app/plane gives it; both pages say so under "Must act". In plans' tests `linkCure`, `recordConsequence`, `endCure` come from there too.
- slice/filing-templates cut from slice/filings: the tests' worlds of all three start it and give `templates`; a case of packets takes `readTemplate` and `writeTemplate` from it.
- `time` of `ActionDatesStart`: given in the tests' worlds of packets and plans (replies gave it already). `effects` of `EscalationStart`: in those of plans and replies.

## Type errors and failing tests left
None.
- Type-checked: the three; app/plane and edge/words on each branch; substrate/obligations and ui/find on plans; slice/restore on replies.
- Passed: counsel-packets (3 files, 19), plans (8 files), plan-replies (2 files, 14); substrate/obligations workers (158); on replies' branch edge/words (42) and ui/find (31).
- slice/plans replies.test.ts failed once: "Durable Object storage operation exceeded timeout", with two lanes of mine and another worker's tests running (load about 17). Run alone, on the same code: 10 passed. Its first case took 16 s alone, against the platform's 30.
- Not run: tests of app/plane and slice/restore; `pnpm check`.
- Biome clean on what was changed; package-keys clean (14 lists), checked on replies.

## For the paper workers: where a member's outcome is still read
It compiles, since `determined` and `outcome` of slice/determinations are on main as a member's still. None was changed.
- slice/plans
  - src/done.ts:22 and :47: a breach is `determined === "noncompliant"`: for the cures, and the norms an escalation pursues.
  - src/matters.ts:81: `infractionOf` is `determined !== "compliant"`; for a suspected matter it is what a member said (`infraction` of the matter, line 78). :92 and :176 the outcome shown, and `undetermined`.
  - src/compared.ts:49: the outcome is in the digest compared after a reply.
  - src/declare.ts:190 (`claimsBreach`) and the `override` after it: an action's fields as slice/action has them; they go or change with job 8.
  - contract.ts:180 and :537 (`NormOutcome`), :503 and :518 and :561 (comments), the key rk59kw.
  - edge/words: `outcome_says` and `matter_not_live` of refusals.ts speak of a determination judged anew.
- slice/counsel-packets
  - src/stood.ts:97: a norm's `outcome` in how a determination stood; :73 and :78 `claimsBreach`, `rests` of an action.
- slice/plan-replies: reads no outcome of a determination by name.
- Tests: each world's determinations give the outcome by hand (plans test/workers/deeds.ts `Finds`; world-actions' cases).

## For the coordinator
- Decisions waiting on the join: none. No item of the ten open packages is needed that main lacks.
- `proposal` in `PacketShown` (the row of counsel-packets in HANDOFF.md) is a change of contract and wasn't made.
- When main is next merged in, from packets upward: see the last line for what conflicts today.
- `git merge-tree` of 2037d0dab with main d840d2c16: no conflict
