# six-determinations: after part 3 (judging)

Branch claude/six-determinations. Merged in, on 26 December: origin/main at 832, origin/claude/w12-project-stances (413c8921b) and origin/claude/w11-reevaluation (31d265669). Part 4 merges what came since.

**Read first:** the package's CLAUDE.md, "How it is built" (states, who answers what), then src/forms.ts.

**Built by part 1** (src): values, declare, tables, state, eyes, words, effects, spelling, kept, bundles, acts (`acting`, `onRecord`, `actOn`, `makeDetermination`, `makeConsequence`), feed (writing), pages, start.
**By part 2:** moves, norms, figures, findings, standing, stirred, cures (reading alone), reading, for-above.
**By part 3:** evidence (`Pieces.taken` before the transaction, `pieces.at` in it; `evidenceAt`; `allOf`; `piecesOf`), judging (`judgeAct`, `judgeNamed`, `judgeRow`, `judgeStated`, `restNow`, `findingFallen`), determining (the three acts), comparisons (kept, states, `drawOn`, `openSeen`), comparing (its ops, `COMPARISON_WORK`), `watchCuresBy` in cures; in declare `propose`, `ArgsOf`, `RunOf`.
**Bound in contract.ts by part 3:** determine, supersede, reevaluate, COMPARISON_WORK, askForComparison, proposeComparison, openComparisons, setComparisonAside, comparisonFrom. The contract is at some 88,600 bytes of 90,000.
**Still declared:** READINGS, rebuild, `determinations` (the list), parts 4 and 5's sections.

**Part 4 must know**
- The form of an act: `acting(on, prepare, write)`: only pieces and findings are taken in `prepare`; everything is judged once, in `write`, in the order stated, by `allOf` and early returns. `Pieces` and `evidenceAt` are yours to use for what shows a statement; a question given as evidence must be answered, by the project or the team. `onNewest` of determining.ts gives `determination_unknown` and `determination_superseded`; for a breach the act is on the last that finds it (`breachReadUnder`), so write yours beside it.
- `reevaluate` pins the figures of each part read under it anew (`keepStood(tx, look, part, ...)`) and clears its flag; of a part with no figure nothing is pinned, so `piecesShown` of a part goes by the later of the part's own act and the latest look at the determination it is read under, not by `stoodOf(part)`.
- `watchCuresBy(state, line, did)` is asked before the act and its answer called after; `supersede` and `reevaluate` do. No test shows `cure_moved`, harm under a line, or a cure's reading yet: yours, with `supersede` and `reevaluate` over a line of three.
- A cure is read already; write `linkCure`, `endCure`, `cureOf` (`cureSeen` + `cureShown`).
- A part's `stirred`: `flagShown`, `piecesShown(showing, part, at)`, `figureNow(...).moved`; the question of `followsBy` is yours (`conclusionNow`; the project's own answer by `stancesNow`).
- A figure whose `from` is `null` was withheld: call `showing.leaveOut()`.
**Part 5 must know**
- The consumer: `gather(state, tx, feed, limit)` for each of `FEEDS`, then `keptAfter(state, n, limit)` from a place of its own (keep it in `kept`; a look gathers too, so `gather` alone doesn't show what the consumer has not looked at). `noteFallen(state, tx, kept)` in the transaction that notes a fall. The feeds of published editions, imports and held cases aren't in `moves`: `findingNow` needs none. When a determination falls or comes back, tell `cure_moved` of the cures by it (`cureStands`).
- `in_copy`: `about` the determination or part, `stands` 0 where the piece no longer stands in the newest copy; `piecesShown` takes the latest row of each piece, and tells it if it is later than the look.
- In a copy put back `moved` and the secret are gone, so `mark.copy` names another copy and `since` reads each feed on from the place the look kept. The record keeps such places readable only in an administrators' copy: see what `cascadesSetOff` does with a place of another copy, and mend it in the rebuild if it starts nowhere.
- `normsListed` for the list. Expunging, items, feeds, READINGS, app/plane, edge/words, slice/restore: as part 1 left them (CLAUDE.md, the task). Consumer also `renewBundle(state, tx, null, id)`. Expunging in `askHold` over the bundle, one transaction: `expunge` of `words` by { act, slot } and `harmed` by { consequence }, `actOn(..., "expunge", ...)` with reason in slot `reason` (`lastingReason`), `renewBundle(state, tx, ctx, bundle)`, `expungeHistory` of every version but the live one, `tellUnderHold`. A comparison: by { proposal }, hold over its project: its words are in `content` and `aside` (the reason) of `comparison`, or in `comparison_content` once drawn on; `comparison_used` stays, since the determination reads it.
- app/plane: `work` bound with `COMPARISON_WORK`. The new kind's uses are in slice/run-kinds already (`propose_comparison`, the op's name).
- edge/words, ops: read_determination, determine, supersede_determination, reevaluate_determination, ask_for_comparison, propose_comparison, open_comparisons, set_comparison_aside, comparison_from. Facts `field` (shownBy, findings, norms, rows, questions, unanswered, cause, note, question, reason), `size`, `bound`, `reason` (withdrawn, newer_edition). `below_benchmark` in a comparison too.
**Not proved through a real import:** the wiring of an accepted finding (its table is walked in test/findings.test.ts). `importingOf` of tools/world-stances/reevaluating is real; tools/world-imported brings a case, in a world of its own.

**Tests:** findings.test.ts (plain); standing, figures, judging, comparing (workerd); all pass. Run one with `node --test test/<name>.test.ts`; four side by side are fine. support.ts: `stating` makes what a determination states, `determined` records one by the op (or in another's place), `looked` looks again, `seenBy` reads. Prepared cases are stood in for (`preparedOf(w).held`).

**Contract changes:** `FindingAsked`, accepted: `edition: number` (slice/filings passes it on; none must act). The comment of `determinationsExpungedUnderHold`. Part 3: `openComparisons` answers `ComparisonShown` (new), so that a row can read `below_benchmark` as its comment promises; no users.
**tools/world-stances changed:** `importingOf` added (see the unit's page); kept in the merge with w12, which now compiles.

**Notices** (none closed yet; the landing does, by number): done: `np71q4whx`, `njqy49t7d`, `nep6pe2ba`, `ndts44z8h` (1, 2), `na7x9y2ym`, `nm3wfs70r` (3); `nypm2pjmx` (`ActShown`, `NormShown`, `FigureRead`, `CureShown` done; the rest parts 4, 5); `nq9f05t57` and `nh8xqa8bv` part 4; `n307xd1gf` part 5; `nmv8bna9w` asks slice/escalation. For slice/success-records: `nvw7c5mk3`, `nxkdzv5js`.

**Decisions, with tradeoffs:** on the unit's page and in CLAUDE.md; besides, of parts 1 and 2: words stand in a document too; a note is searchable only while all its row names is open to all; positions are the clock; a cure is no edge; a call that doesn't see the event reads each norm as undetermined with a reason that names nothing (`untold`); actors shown are actor, decider, voted, signatory, implementer, but the office itself; an act dated with an open end is as undated; a cure shows under the last of each line that finds the breach, or the compliance.
**Gap for the account:** nothing judges that a row's `requires` is a piece of the norm's own text: the contract has no code for it (technical; recommended: it stays so).
**For Bob:** nothing. **Waits for, at the end:** claude/w12-project-stances and claude/w11-reevaluation on main.
