# Mends wanted in slice/assistant (claude/sm-b8-aide), from the panel (claude/sm-b9-panel), 27 December 2026
Lines are of 0614f8dcd, as the panel's branch has it.

1. **`answerRunWait`, a later move to another account of whoever pays already is refused** (breaks `vm0wjs`: "a move to another account of the same owner goes ahead").
   `packages/slice/assistant/src/waiting.ts:118-121`: `if (!own && !agreed.some((one) => samePayer(one, owner))) return refuse("payer_not_agreed");`
   Wanted: also let pass an owner who is the payer of the account the run is on now, that is of the account that is down: the last it moved to (`MOVED`, `to_account`), else the one its last step was chosen on. `agreed` is `[]` for ordinary work on the team's account, so team to team is refused today. The comment at 115-116 then reads "to an account of the member's own, of whoever pays already, or of an owner they agreed to".
   `contract.ts`, `WaitAnswered`: "`move_at` an instant, to another of the member's accounts" gains "or of whoever pays the run already". So that a screen can tell which of `others` it may offer, `RunWait` `provider_down` should say it of each (for example `asksNothing: boolean`): neither `agreed` nor the payer before the first cost is in what a run's member is told. With that field the panel's `later` (`packages/ui/ai/src/stopped.ts`, `downShown`) becomes one condition.
   Test: a run on the team's account A, down, with the team's account B among `others`, takes `moveAt` with `to: B`; a project's account not agreed to is still refused.
2. **`quoteRun.uses` names uses that no tool serves in this copy.**
   `packages/slice/assistant/src/quote.ts:205`: `uses: run === null ? PART_USES[part] : usesOf(state, run)`.
   Wanted: only those uses of the part for which a `ToolGiven` of `AssistantStart` serves that part. Today a check says "Propose options for a plan" under "What it may do", and can't.
3. **`JsonValue` in app/plane `src/tools.ts`** is used and not imported on claude/sm-b8-aide (a type error); the panel's branch imports it (b6b4af2a2).
