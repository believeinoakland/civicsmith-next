# w12-project-stances: after part 1 (the ground), for part 2

Branch claude/w12-project-stances, from origin/main at 1e5bfc2cf (818 in). Not merged in yet: claude/w11-reevaluation, claude/w9-import-lens (part 2 does it first). Type-check of the package, test and test/workers is clean; test files bar, gate, words, stance-table, shapes pass.

## Built (packages/slice/project-stances/src)
- `state.ts`: its head has the tables of the whole package: which place answers each fact, and what goes through states. `State` (given, slots, `record(project)`, `store(project)`, `rows`, `transact`, `kept`), `Joining` (hold of slice/projects), `runIn`, `keep`.
- `tables.ts`: ACT (order and place of each act; derivedFrom kernel-record, so the rebuild must name it), TOLD (number last told of a drawing), NEEDS_LOOK (since when), KEPT (project, name, value). All `never`. TOLD and NEEDS_LOOK have no code yet.
- `documents.ts`: `ActBody` has every act's file form for all parts (settled = names of causes shown; NO word of a version or member in those names). `writeAct(state, tx, ctx, project, target, body, {to, over})` is the only writer. `barKept`, `stancesHeld`, `stanceRead`, `stanceOn`, `actKept`, `placeOf`, `actsAfter(project, n, limit)` (the feed reads this). PROJECT_STANCES_TYPES.
- `stance-table.ts`: STANCE (table as data), `refusedFrom(act, state)`, TRANSITIONS, `stanceFrom` (the fold, gives state, last, drawn, stoodBy, stands, concluded, everConcluded, aside, applied), `isSameVersion`, `versionTold`.
- `gate.ts`: GATE, `gate`, `actingIn(state, ctx, project, "owner"|"member")` for acts (before and inside the transaction), `eyesOf` for reads (`eyes.tells(act or thing)`), tellsOfSource, registerOpened, registerLife, lifeOf.
- `seen.ts` thingsSeen, openToAll. `pages.ts` PROJECTS_PAGE_MAX, `placeRead`, `pageAfter(state, project, list, "rising"|"falling", page)`.
- `words.ts`: TEXT_MAX, `written(eyes, act, words)`, `textsOf`, `askStanceWords`, `expungeStanceWords` (also clears a version's name once `versionStanding` refuses it).
- `flags.ts`: stanceFlags, lookAtStanceFlag; for part 2 `flagHeld`, `flagStands`, `questionSeen`, `clearFlag(hold, tx, ctx, wrote)`.
- `bar.ts` (`barActs`, `barFrom(eyes, last act)` for barOf and importReader), `stances-now.ts`, `declare.ts` (`act`, `look`, PARSE, PAGE, PROJECT: add ops there), `start.ts` (add ops, consumers, producer; it registers the edge `draws_on`, the files' references and `drawingsWillBeTold`).
- Bound beyond my sections, as the task named them: stanceFlags, lookAtStanceFlag, askStanceWords, expungeStanceWords.

## Left of part 1, for part 2
- `readingOf` (its section is mine, its machinery the reading of a question): still declared.
- Cases that need the acts on a stance: flags (seen, untold, withheld question left out, look clears, `moved`, concluded refused), stancesNow, an expunging that clears a version's name, words named by something purged, and the walk of STANCE. I tried most of them by hand through `writeAct` and they held: scratch.cases.ts here is that trial (not for the repository).
- test/workers/world.ts gives `reevaluating: {}` and `items([])`: give the real ones (PROJECT_STANCES_ITEMS once bound). `aboveOf(w)` holds what the packages above say: opened, tells, closed.

## Left for part 3
- PROJECT_STANCES_READINGS, projectStancesRebuild (ACT made again from the files, each has `n`, `question`, `act`; KEPT "last" too), PROJECT_STANCES_ITEMS, consumers, stanceWords, stancesEmpty, stancesChangedSince, bringStances, thinkingOf, feeds. `projectsExpungedUnderHold`: acts `expunged` whose file has `hold` other than clear, position = n; no table is needed.
- `did` of ProjectChanged from ActKept: bar->bar_declared, set->stance_set, applied->statement_applied, the rest alike.
- The gate over a list of all ops; tools/world-stances; app/plane; edge/words; slice/restore's list.

## To know
- tools/world CAN be used: it doesn't rest on this package, so there is no circle; the package's own starter is by hand. tools/world-stances can stand over tools/world's `starter` likewise.
- `heldAndVisible` through a hold not opened on a project reaches no bundle: always `state.record(project)`, or `sharedRecord` in seen.ts.
- An administrator's sight in tools/world does not hold discoverable projects: a test makes such a context by hand (gate.cases.ts).
- A refusal inside `state.transact` must be returned to undo it. Facts: `{name:"act",value}`, `{name:"field",code}`, `size`, `bound`.
- `canon item kernel/record <item>` prints 60,000 tokens of re-exports: ask kernel/record-declared and kernel/record-forms for types, or use it.sh here.

## Contract changes (docs/engineering/slices/port/owed/w12-project-stances.md, "Must act": none)
- `ProjectStancesStart`: `whole` also reads this package's own documents. `openToAll`: false for a row held as for one gone.

## Notices (all on slice/projects; close by the pull request's number when it lands)
- Built or prepared here: np0pkbn1t (its part), ntmdza55t (part 2 finishes), nw6w06rjn (part 2 finishes), nn956x4st (its share: all tables `never`; readings in part 3).
- Glance: n4hr82v4d, nabg7kym7, nk35bb00p, nqdsbg4f1, nxkr7k89v, n5h8atqx1. None open on 9hk1d7.

## Decisions and tradeoffs: the unit's page, "Decided". Gap reported there: stanceFlags and stanceWords have no `sourceWithheld`.
## Questions for Bob: none.
