# six-determinations: after part 2 (standing)

Branch claude/six-determinations. Merged in, on 26 December: origin/main at 831, origin/claude/w12-project-stances and origin/claude/w11-reevaluation as they stood. Part 3 merges what came since.

**Read first:** the package's CLAUDE.md, "How it is built" (states, who answers what), then src/forms.ts (the forms that parts 2 and 3 to 5 share; now all implemented but none of yours).

**Built by part 1** (src): values, declare, tables, state, eyes, words, effects, spelling, kept, bundles, acts (`acting`, `onRecord`, `actOn`, `makeDetermination`, `makeConsequence`), feed (writing), pages, start.
**Built by part 2:** moves (what the feeds told, by thing: `mark`, `since`, `gather`, `keptAfter`), norms (`actDay`, `actDaySeen`, `normThen`, `normFallsBy`, `normRefused`, `turnsOn`), figures (`figureNow`, `figurePin`, `calculationRead`), findings (`judgeFinding`, `findingNow`, `pinAnew`, table `FALLS`), standing (`stoodNow`, `fallenNorms`, `noteFallen`, `standingOf`, `standingShown`, `breachReadUnder`, `lastFinding`, `harmReadUnder`, `breachStandsOf`), stirred (`stirredShown`, `flagShown`, `piecesShown`, `figuresMoved`, `seenOf`, `seenHolds`), cures (reading alone: `cureStands`, `cureShown`, `curesShown`), reading (`heldShown`, `wholeShown`, `rowShown`, `normsListed`, op `read_determination`), for-above.
**Bound in contract.ts by part 2:** readDetermination, determinationOf, determinationWhole, judgeFinding, findingStands, figureNow, breachStands. The contract has some 2,100 bytes left under 90,000.
**Still declared of parts 1 and 2's sections:** READINGS, rebuild, `determinations` (the list): part 5.

**Part 3 must know**
- `stoodNow(state, tx, stated, rests)` is called in the act's transaction: it marks how far the feeds went. For `reevaluate`: findings kept go through `pinAnew`, those newly named through `judgeFinding` (before) and `findingNow(pin)` (in the transaction); then `keepRests`, `keepStood`. For the figures of a part of the harm, `keepStood(tx, act, part, [{ what: "figure", name: figureName(from), pin: figurePin(state, from) }])`; `harmReadUnder` gives the parts.
- `seenHolds(state, kept, seen)` judges the stamp, never `===`.
- A norm is refused by `normRefused` (sight of the whole record). `determine` asks `normThen` under the caller's sight first, for `norm_unknown`, `portion_unknown`; if only the whole record's sight refuses it, the caller sees no reason: refuse with `norm_binding_undetermined`/`norm_not_in_force` all the same or let it read undetermined at once. Decide; the contract allows the second for findings alone.
- `rowShown(showing, row, binds)` serves comparisons too. `calculationRead(...).outOf === null` is `denominator_missing`.
- `comparisonShown` throws where a comparison drawn on has no row in `comparison_used`: write it in the same transaction.
- test/workers/support.ts `determined(...)` records one by src, since `determine` had no code: replace its body by the op, and keep the cases. Several cases have no rows: give each norm one.
- Not tried: whether the gate refuses a revision (`renewBundle` by a member) where an edge kept names a thing they can't see.
**Part 4 must know**
- A cure is read already; write `linkCure`, `endCure`, `cureOf` (`cureSeen` + `cureShown`). Nothing tests the reading of a cure or of harm under a line yet: yours. After `supersede` and `reevaluate`, tell `cure_moved` by `cureStands` before and after, over `curesLinkedBy` of the line.
- A part's `stirred`: `flagShown`, `piecesShown(showing, part, at of the act of stoodOf(part))`, `figureNow(...).moved`; the question of `followsBy` is yours (`conclusionNow`).
- A figure whose `from` is `null` was withheld: call `showing.leaveOut()`.
**Part 5 must know**
- The consumer: `gather(state, tx, feed, limit)` for each of `FEEDS`, then `keptAfter(state, n, limit)` from a place of its own (keep it in `kept`; a look gathers too, so `gather` alone doesn't show what the consumer has not looked at). `noteFallen(state, tx, kept)` in the transaction that notes a fall. The feeds of published editions, imports and held cases aren't in `moves`: `findingNow` needs none.
- `in_copy`: `about` the determination or part, `stands` 0 where the piece no longer stands in the newest copy; `piecesShown` takes the latest row of each piece, and tells it if it is later than the look.
- In a copy put back `moved` and the secret are gone, so `mark.copy` names another copy and `since` reads each feed on from the place the look kept. The record keeps such places readable only in an administrators' copy: see what `cascadesSetOff` does with a place of another copy, and mend it in the rebuild if it starts nowhere.
- `normsListed` for the list. Expunging, items, feeds, READINGS, app/plane, edge/words, slice/restore: as part 1 left them (CLAUDE.md, the task). Consumer also `renewBundle(state, tx, null, id)`. Expunging in `askHold` over the bundle, one transaction: `expunge` of `words` by { act, slot } and `harmed` by { consequence }, `actOn(..., "expunge", ...)` with reason in slot `reason`, `renewBundle(state, tx, ctx, bundle)`, `expungeHistory` of every version but the live one, `tellUnderHold`. A comparison: by { proposal }, hold over its project.
- edge/words: `clause` for the new op `read_determination`, and each code of the refusals; facts `field`, `size`, `bound`, `reason` with codes `withdrawn`, `newer_edition`.
**Not proved through a real import:** the wiring of an accepted finding (its table is walked in test/findings.test.ts). `importingOf` of tools/world-stances/reevaluating is real; tools/world-imported brings a case, in a world of its own.

**Tests:** findings.test.ts (plain), standing and figures (workerd), all pass. Run one with `node --test test/<name>.test.ts`. The world starts over tools/world-stances; prepared cases are stood in for (`preparedOf(w).held`).

**Contract changes:** `FindingAsked`, accepted: `edition: number`. Users: slice/filings passes it on; none must act. Of part 1: the comment of `determinationsExpungedUnderHold`.
**tools/world-stances changed:** `importingOf` added, the standing acts out (see the unit's page). slice/project-stances' own test world doesn't compile since 827 (`acts` of `ImportStart`, reevaluating.ts line 109): claude/w12-project-stances' to mend; tell the coordinator.

**Notices** (none closed yet; the landing does, by number): `np71q4whx`, `njqy49t7d`, `nep6pe2ba`, `ndts44z8h` (done: parts 1, 2), `nypm2pjmx` (`ActShown`, `NormShown`, `FigureRead`, `CureShown` done; the rest parts 3 to 5), `na7x9y2ym` part 3, `nm3wfs70r` part 3, `nq9f05t57` and `nh8xqa8bv` part 4 (a cure's `stands` is done), `n307xd1gf` part 5, `nmv8bna9w` asks slice/escalation. For slice/success-records: `nvw7c5mk3`, `nxkdzv5js`.

**Decisions, with tradeoffs:** on the unit's page and in CLAUDE.md; besides:
- Part 1's: words stand in a document too; a note is searchable only while all its row names is open to all; positions are the clock; a cure is no edge; one check on invariant 18.
- A call that doesn't see the event reads each norm as undetermined with a reason that names nothing (`untold`). Tradeoff: an odd reason, but no day leaks.
- Actors shown: actor, decider, voted, signatory, implementer, but the office itself.
- An act dated with an open end is as undated. Two versions in force on its two ends are undetermined.
- A cure shows under the last of each line that finds the breach, or the compliance.
**For Bob:** nothing. **Waits for, at the end:** claude/w12-project-stances and claude/w11-reevaluation on main.
