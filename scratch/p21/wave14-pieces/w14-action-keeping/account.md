# w14-action-keeping: account (both writers)

Branch claude/w14-action-keeping, pushed; no pull request opened. slice/action-keeping has all its code: every item of contract.ts is bound, none is declared.
It lands after claude/six-success-records (merged in here as it stood at ead1ea4e4, with main 846 and claude/six-determinations).

**Done**
- slice/action-keeping: tables, the table of states as one fold (src/fold.ts), sight (src/state.ts, src/eyes.ts), letters, writing (src/write.ts, the one place that changes an action), expunging (src/expunge.ts), lists, history and feeds, the readers for the root (src/readers.ts), readings and rebuild. 7 test files, over workerd: kinds, states, seen, written, claims, expunging, readers.
- A fault of the first part mended: the holder of an office was always told as nobody, since the zone was read under another name than the profile's (src/eyes.ts, `holderToday`).
- tools/world-actions: determinations, success records, guides, steps, docket, stances; `preparedOf` stands in for slice/case-preparation; `oneOfEach` and `succeeded` in `@civicsmith/world-actions/cases`. In pnpm-workspace.yaml, biome.json, ci.yml. A paragraph on it in tools/template/README.md.
- app/plane: `startActionKeeping` after slice/success-records; package, readings, rebuild, RESTING; `registerOwnActs`, `registerPursuitSource`, the timeline's `team_acts`, `requests_sent`, `team_sending`, `actionsResting`, `ACTION_TEAM_TEXTS`. Nothing starts an action until slice/action has its code.
- edge/words: words of the letters and of the short form (slice-action-keeping.ts); how an action stands, under slice/action; the types met only with slice/action's ops are listed in test/unmet-types.ts.

**Contract changed** (own start alone; user app/plane, in this branch; must act: none)
- `ActionKeepingStart.successes`: without it a replaced success (`basisMoved`) and one a published case opened couldn't be told.
- `ActionKeepingStart.obligations`: `TriggerAsk` names a duty by its id alone, and `requestsSent` needs its obligor and rule.

**Notices:** none open on slice/action-keeping. `n5w9a03y0` (on w16ang, slice/action) is met by `actionsResting`: the lander closes it by the pull request's number.

**Checks:** `pnpm check` passed for slice/action-keeping, edge/words, app/plane and tools/world-actions. After it two test files were laid out anew by the formatter (packages/slice/action-keeping/test/workers/expunging.cases.ts, tools/world-actions/src/cases.ts), no word changed; ci runs them. Key lists agree with the canon.

**Not done, with why** (all on docs/engineering/slices/port/owed/w14-action-keeping.md, "Owed by others")
- `noneExistsReader` isn't given to slice/projects: that has no code on this branch (claude/w12-projects); whichever lands second registers it.
- `actionsChangedAfter` isn't given to slice/network: `NetworkStart.worked` has no place for it.
- The drafts in tools/world-actions: tools/world-drafts comes with claude/w13-case-checks.
- Another team's finding in a determination (`another_team` of `discloses`) is written and has no test: no world brings one in.

**Reported, not changed**
- `requestsSent`: by its comment every letter under a records request starts the duty to answer, a bare reminder too. Recommended: the request's own stage alone (`yref5t`, `687gyk`). Technical.
- `kindNow`: its comment doesn't say that `stages` are in an entry's words. Technical.

**Decisions with their tradeoffs** are on that same page, "Decided". Those of weight:
- An act's id holds its place on the action, and the history orders by instant, then id. Tradeoff: an id tells how many acts came before on that action, to those who see them all.
- Expunging a name, a request or an outcome removes every earlier version of the bundle. Tradeoff: the record's own history of it is shorter; the package's history stays.
- Words repeated by a change stay the first act's, so one expunging takes them everywhere. Tradeoff: the page names the earlier act beside them.
- A sending recorded late leaves the action where the other order would have.
- A copy put back numbers its feed from the clock's milliseconds.
- `actionsHeld` by `restsOn` finds what an action rests on, not what it only advances.

**For slice/action's writer:** open a transaction, then `openAction`/`writeAction` join it; a write on an action the member doesn't see throws. A refusal is given before anything is written. The facts are `state` and, of `no_reply_owed`, `why` (`nobody_said`, `none_owed`), which need words in edge/words. test/workers/world.ts there shows the calls.

**Possible questions for Bob:** none.
