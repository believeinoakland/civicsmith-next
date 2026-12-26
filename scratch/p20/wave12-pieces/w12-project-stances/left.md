# w12-project-stances: after part 2 (a project and its questions), for part 3

Branch claude/w12-project-stances, pushed. Merged in: origin/main at d2db87ee5 (818, 820, 821 in) and origin/claude/w11-reevaluation at a167cdd6f, which isn't on main. Type-check of the package and both test projects is clean.

## WAITS: `causesOn` of slice/reevaluation is only declared on its branch
- src/look-again.ts imports it, so esbuild refuses the whole bundle: NO case under test/workers builds until it is bound (bar, gate, words, stances, look-again). stance-table and shapes run in plain Node.
- With a stand-in bound, all passed: `git apply` of `causesOn-standin.patch` (this folder; it touches packages/slice/reevaluation alone). NEVER commit it: `git checkout packages/slice/reevaluation; rm packages/slice/reevaluation/src/shim.ts`. First look whether the real one is there: `git fetch`, merge origin/claude/w11-reevaluation, then run the 5 files once more.
- `reevaluationChangedAfter` (project-stances-moved, yours) is declared alone there too.

## Built in part 2 (src/)
- `reader.ts` `Reader(state, eyes)`: one reading for one call: `stances()` (order drawn), `bar()`, `question(named)` (told, or by `withheld`|`source`), `chain(question, version)`, `tellsOf(target)`. `versionsTaken(stances)` is what `stancesTaken` answers.
- `reads.ts`: the three looks, `readingOf`; `stanceOpened(state, ctx, project, question)` + `stanceWhole(opened)` = `stanceOf` whole.
- `shown.ts`: `listed`, `listedWith`, `entryShown(reader, stance, act)` (for `thinkingOf` too). `strength.ts`: `readingUnder(reader, question, stance|null)`. `versions.ts`: `standingOf`, null once expunged.
- `look-again.ts`: `lookAgainAt(reader, stance, question)`; causes settled by name; the item's codes and instances come from its answer.
- `drawings.ts`: `drawingNow(state, project, stance)` gives a whole `DrawingChanged` with its number, `isUntold`, `keepTold(tx, bundle, change)`. Tried by hand: 6, then 8 after the version was expunged there, 10, 12; inquiry took each. No case shows it: the consumer's case should.
- `acts.ts`: the seven acts. Each calls `arm(scheduler)` after its commit, so your consumers wake. `bringStances` can use writeAct with "drawn_on" and "stood_on".
- `stance-table.ts`: `isEntry`, `isSamePlace`, `refusedFrom` typed by act; `set` to `left` now clears `stands`.
- test/workers/reevaluating.ts starts slice/reevaluation with docket, import-keeping, import, steps, standing-acts over tools/world, by hand. Standing acts are given a fetch of their own (`ungated`), since tools/world's fetch has its gate filled. tools/world-stances needs the same. support.ts: `question`, `resting`, `asideForAll`, `concludedOn`, `concluding`, `inForce`, `last`.
- When your consumer tells drawings, `asideForAll` works only on a question no project draws on (`drawn_on` refusal).

## Built in part 1
- `state.ts` head: which place answers each fact, what goes through states. `documents.ts`: `writeAct` is the only writer, `actsAfter(project, n, limit)` for the feed, `barKept`, `stancesHeld`, `stanceRead`, `stanceOn`. `gate.ts`: `actingIn` for acts, `eyesOf` for reads. `pages.ts`, `words.ts` (`textsOf`, `written`), `flags.ts`, `bar.ts` (`barActs`, `barFrom`), `declare.ts`, `start.ts`. `tables.ts`: ACT, TOLD, NEEDS_LOOK (no code yet), KEPT; all `never`.
- `aboveOf(w)` of the world holds what the packages above say: opened, tells, closed.

## Left for part 3
- PROJECT_STANCES_READINGS, projectStancesRebuild (ACT from the files: each has `n`, `question`, `act`; KEPT "last"), PROJECT_STANCES_ITEMS (world.ts gives `items([])`), the three consumers, stanceWords, stancesEmpty, stancesChangedSince, bringStances, importReader, findingsUnderLens, stanceOf, stancesTaken, barOf, thinkingOf, projectChangedAfter, projectsExpungedUnderHold (acts `expunged` whose `hold` isn't clear).
- `did` of ProjectChanged: bar->bar_declared, set->stance_set, applied->statement_applied, the rest alike.
- The gate over a list of all ops; tools/world-stances; app/plane; edge/words (new facts: `act`, `leg`, `field` with falsifier, comment, note, reason); slice/restore's list; CLAUDE.md's text once whole; wave11-pieces-5b's `signing` in the world.
- The walk of STANCE is written (stances.cases.ts).

## To know
- A context of the scheduler's class isn't let ask the look ops, so `lookAgainAt` under it has `at` null for a question set aside or a version moved, and another name for it: keep no name from there.
- A refusal inside `state.transact` must be returned to undo it. `heldAndVisible` reaches nothing by a hold not opened on a project: `state.record(project)`.
- `canon item kernel/record <item>` prints 60,000 tokens: ask kernel/record-declared and kernel/record-forms, or use it.sh here.

## Contract: part 2 bound 11 items, changed none. Part 1: `ProjectStancesStart`, `openToAll`; Must act none.
## Notices, all on slice/projects, closed by the pull request's number: np0pkbn1t (its part), ntmdza55t, nw6w06rjn (both whole now), nn956x4st (its share: readings in part 3); a glance: n4hr82v4d, nabg7kym7, nk35bb00p, nqdsbg4f1, nxkr7k89v, n5h8atqx1.
## Raised: a flaw on slice/inquiry `Question` (8r795h): nothing says that a package concludes a question itself, so `conclude` can't refuse `concluded_elsewhere`. One line in `concludeRun` once it is there.
## Decisions and tradeoffs: the unit's page, "Decided". Questions for Bob: none.
