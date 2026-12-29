# The template of a package, and its tests' world

For a builder (`docs/engineering/substrate/workflows/BUILDERS.md`, rule 3). What every package does alike is here, so that no neighbour's code is opened to copy it. `ci` holds it true: its type check runs whenever a contract beneath it changes.

- **The template** is this folder: a whole small slice, notes on documents. Read all of it once, about 14,000 tokens with this page: `contract.ts`, `src/`, `test/`. Copy its form and no rule of its product. The canon and your contract say what your package does.
- **The world** is `tools/world`: starters of the real packages, one module each, and what tests make by hand. Read this page and `test/workers/world.ts`; open a starter only when it fails you.

## Where to look

- layout, `package.json`, `tsconfig.json`, `turbo.json`: the files here; in a slice the references are three folders up, not two
- a contract bound to `src/`: `typeof C.x`, `Impl` names, comments as promises, a rule shared by items: `contract.ts`
- the package's declaration, `dependsOn`, id kinds, a parser, the form of each op: look, act, irreversible act, `asksPassword`, admitted classes, what a model is told: `src/declare.ts`
- tables, export classes, a bundle column for purges, a derived table, migrations: `src/tables.ts`
- the start function, registrations, providing ops, a slot another package fills, a feed for others: `src/start.ts`
- the handle and its state, transactions, a position kept, sight, a member's session, capability and position, sealed page positions: `src/state.ts`
- reads, paging, acts, refusals, a provider's write inside one transaction (`askRun`), expunging and the hold: `src/acts.ts`
- a consumer: wake, due, a feed read by position, done before marked, what a hold stops tried again a day later: `src/consumer.ts`
- a kind of item, its producer: `src/items.ts`
- `READINGS`, the rebuild after a copy is put back, the resting reader: `src/readings.ts`

## Rules the code can't show

- **Every op's parser runs twice over:** at the door, and in the handler for another package's call.
- **An act judges inside its transaction,** after anything it waited for, since all may have changed. A transaction's work awaits nothing. Never open one inside another: `joinTransaction`, or give a provider your `tx`. A provider in another scope can't join: write your own row first, call it after, and have a consumer finish what was cut off.
- **What the caller may not see answers as what isn't there:** the same code, no count, no shorter page, no other time taken. An item, a refusal's `items` and a feed's reader are held to it too.
- **Ops admit a class; the package judges the rest:** that there is a session and nobody is away, contribute, the position in a project. An act that adds to the record after a member left, or for a member away, is refused.
- **Rungs:** `reversible`; `reasoned`, which takes the member's reason; `terminal`; `attested`, a signature, interface alone; `irreversible`, publishing's. What can never be undone states `neverUndone` and `asksPassword`, `false` too. A set act states its mode in `applies` and answers item by item. An op with a `target` kind gives `provideOp` a standing check, and one with `dryRun: true` a dry run: `null` there otherwise.
- **After an act that makes work for your consumer,** `await arm(start.scheduler)`, outside the transaction.
- **A change to a merged table is a new migration step.** A table states an export class always: `never` for secrets, drafts and positions; `administrators_only` for security and for what ties a run to a hidden project. A reading is needed for every table that travels; one that names a file, text or history says so there.
- **Not in the template:** proposals by the assistant (`canon outline kernel/work`: `declareWorkKind`, `parseProposed`, `newProposalId`, `askForWork`, `judgeUptake`), bundles, checks and edges (`kernel/record`: `declareBundleType`, `promote`, `cascade`), files (`kernel/store`: `putFile`), a dimension (`kernel/dimension`), the inbox (`intake/inbox`: `bindInboxKind`), signing (`found/signatures`). Ask a research worker how to meet the need.

## Resting on a document

A slice that keeps something about a document, or drawn from one, owes all of these:

1. **Sight at each reading:** `heldAndVisible`, never a copy of the answer. A document may be limited later.
2. **Limiting:** a resting reader, registered with `intake/withholding`, which names what of yours others would still see (`src/readings.ts`). The composition root lists your package in its `resting`.
3. **Expunging:** a consumer on its `documentsGone`, which removes your words and derived rows on the same ground and by the same member (`src/consumer.ts`). What a litigation hold stops waits apart for its next try, at an instant to come: a wake of now that nothing ends has the alarm fire without end (`gcrkad`).
4. **Use:** cite or read a passage by `kernel/passages`' `readPassage`, which refuses one held out of use; and only through `intake/file-safety` read a file.
5. **Purge:** the document is the row's bundle column.
6. **A newer copy** never changes what you keep; say that there is one.

## Tests

`package.json`: `@civicsmith/world`, `@civicsmith/workers-test` and every package the starters you use import, as `devDependencies`. A missing one is named when the tests are bundled (`Could not resolve`); this package's own list is enough for everything. `test/workers/tsconfig.json` extends `tools/world/tsconfig.using.json`, and refers to the same packages. Then `pnpm install`.

`test/workers/world.ts` is all the world a slice writes: its own starter. **Name every starter you need before the first call;** afterwards one throws. Then, with `w` the world:

- call an op at the door: `w.done("ann", op, args)`; `w.refused(…)` for the code; `w.ask(…)` for the outcome
- call as another: a member's name; `aiIn(TIPS)`, `{ ai: "bo", over: { kind: "question", item } }`; `{ away: "ann" }`; `{ unsigned: "ann" }`; `SCHEDULER`; `STRANGER`
- leave a password out, or give a wrong one: `w.refused("ann", op, args, { password: null })`; members' own are given by themselves
- have a context, for an item that takes one: `await w.as("ann")`
- change members, projects, a hold: `w.here.members`, `.projects`, `.hold`, `.demandKinds`, at any moment
- run what is due; let time pass: `w.settle()`; `w.pass(3 * DAY)`
- read a package's items; purge: `w.items("ann", X_PACKAGE)`; `w.purge(document)`
- see that words are gone: `w.keeps(X_PACKAGE, "the words")` is empty
- see what was asked of members or the assistant: `w.requests`

Ann administers, and owns the projects `TIPS`, `DUES` and `MINE`; bo joined `TIPS`, cy `DUES`; `MINE` is hidden; dee joined none. Pass others in `world(state, env, { members, projects })`.

The clock is `keepTime` of `tools/clock`: time stands still but for the platform's timers, each of which ends once nothing is left to do. `world.ts` passes `DAY`, `START` and the like on.

From `@civicsmith/world/…`, the starter, then the helpers:

- `intake-capture`: `capturingOf`, `gatheringOf`, `reviewingOf`, `withholdingOf`, one handle for each of the packages that share capture's work: `bring` a file; `capture` an address, and again for its newer copy; `limit`; `arrivedAt`
- `intake-fetch`, `intake-file-safety`: `fetchingOf`, `safetyOf`: `pagesOf`, what addresses answer; `mandatesOf`, what the acts of each kind direct; `threatsOf`, what the scanner finds
- `intake-acquisition`: `textKeepingOf`, `interpretingOf`, `acquiringOf`, the handles of `intake/text`, `intake/interpretation` and `intake/acquisition`
- `slice-content`: `contentsOf`: `passage`, marked to be cited; `paragraph`, a place
- `intake-sources`: `sourcesOf`, `inboxOf`, the handles of `intake/sources` and `intake/inbox`: `givenBySomeone`, `knocks`
- `substrate-entities`: `entitiesOf`: `entity`
- `slice-inquiry`: `inquiriesOf`, `questionReadingOf`, `citingOf`, the handles of `slice/inquiry`, `slice/question-reading` and `slice/citing`; `openerOf`, a package's hold on the questions it opens: `opened`, `cited`, `accepted`; `concluded`, all of these at once; `draws`
- `slice-contradiction`: `contradictionsOf`, `contradictionActsOf`, the handles of `slice/contradiction` and `slice/contradiction-acts`: `conflict`
- `slice-publication`, `editions`: `publicationOf`, `publicDocketOf`, the handles of `slice/publication` and `slice/public-docket`: `published`, a case edition signed; `placed`, a docket entry, with the document it brings; `carried`, a file for one
- `substrate-analysis`: `analysisOf`, `datasetsOf`
- `keys`: `keyOf`, `sign`, `revoke`, `newKey`
- the others, by package name: `tiesOf`, `timeOf`, `calendarOf`, `moneyOf`, `normsOf` …

Stood in for, not started: authority (its readers are `w.authority`, over `w.here`), sign-in, projects, the layers of law, the network, the scanner, readers of PDF and of scans, find's index, and the run a call of the assistant's is in. A test that needs `slice/find` itself begins its world with `finds: true`, and one that needs `slice/standing-acts` with `standsBehind: true`; each starts it by hand.

**A world that isn't made of these starters** starts capture by `startCaptureFamily` of `tools/world-capture`, the one starter of `intake/captured-files`, `capture`, `gathering`, `review` and `withholding`, on which `tools/world` rests too. It gives what is true in it by name, and takes the four handles, and `keeping`, the captured files, which `intake/file-safety` is given. Its package has `@civicsmith/world-capture` as a `devDependency`, `$TURBO_ROOT$/tools/world-capture/src/**` among the `inputs` of its test tasks, and `tools/world-capture` among the references of its tests' `tsconfig.json`.

**A world that isn't made of these starters** starts norms by `startNormsFamily` of `tools/world-norms`, the one starter of `substrate/norms` and `substrate/norm-binding`, on which `tools/world` rests too. It gives what is true in it by name, takes `norms` and `bindings`, registers its layers and calls `openNorms`. Its package has `@civicsmith/world-norms` as a `devDependency`, `$TURBO_ROOT$/tools/world-norms/src/**` among the `inputs` of its test tasks, and `tools/world-norms` among the references of its tests' `tsconfig.json`.

**A world that isn't made of these starters** starts six more families likewise, each by the one starter on which `tools/world` rests too, in a package of its own with the same three lines (`devDependency`, `inputs`, reference):

- `startAcquisitionFamily` of `tools/world-acquisition`: `intake/text`, `intake/interpretation` and `intake/acquisition`, over what `startCaptureFamily` answered; gives `text`, `interpreting` and `acquiring`.
- `startSourcesFamily` of `tools/world-sources`: `intake/inbox` and `intake/sources`, over what `startCaptureFamily` answered; gives `inbox` and `sources`.
- `startAnalysisFamily` of `tools/world-analysis`: `substrate/office-acts`, `substrate/datasets` and `substrate/analysis`, with the test of hypotheses registered; gives `datasets` and `analysis`.
- `startPublishedFamily` of `tools/world-published`: `slice/public-docket` and `slice/publication`; gives `docket` and `publication`. How a test publishes with them is in `@civicsmith/world-published/publishers`: `soundCase`, `publishCase`, `nextEntry`, `placeEntry`, and each step alone.
- `startQuestionFamily` of `tools/world-questions`: `slice/question-keeping`, `slice/inquiry`, `slice/question-reading` and `slice/citing`, in that order; gives `inquiries`, `reading` and `citing`, the four readers to register, and `openerOf`.
- `startContradictionFamily` of `tools/world-contradiction`: `slice/contradiction` and `slice/contradiction-acts`, with their readers registered; gives `contradictions` and `acts`.

**Whoever rests on the acts by which the system fetches on its own** starts them by `startStandingActsFamily` of `tools/world-standing-acts`, by the same three lines: `slice/standing-acts` and `slice/operations`, over what `startCaptureFamily` and `startAcquisitionFamily` answered; gives `acts` and `operating`. `tools/world` starts none of them; a world made of its starters is given `standsBehind: true` and `forgetters: STANDING_ACTS_FAMILY_FORGETTERS` for it.

**Whoever rests on what members follow** starts it by `startFollowingFamily` of `tools/world-following`, likewise: `slice/follow-readings`, `slice/following` and `slice/watches`, over what the three starters before it answered; gives `readings`, `following` and `watches`. `tools/world` starts none of them.

**Whoever rests on a project's stances** takes `stancesOf` and `joiningOf` of `@civicsmith/world-stances`, starters like those of `tools/world` and over the same world, which start `slice/project-stances` with all it rests on; `aboveOf` stands in for what the packages above it say (how far a case opened a project, whether one is open). A test that starts `slice/projects`, which says itself whether one is open, calls `leaveLife` first. `reevaluatingOf` of `@civicsmith/world-stances/reevaluating` is `slice/reevaluation`, and `concludedFor` of `@civicsmith/world-stances/cases` a conclusion ready made. By the same three lines.

**Whoever composes, prepares or signs a case** takes `caseDraftsOf`, `reviewCopiesOf` and `renditionsOf` of `@civicsmith/world-drafts`, likewise over the world of `tools/world`, which is given `forgetters: DRAFTS_FORGETTERS`; `draftOn` is a draft ready made. By the same three lines.

**Whoever rests on a determination** takes `determinationsOf` of `@civicsmith/world-determinations`, over the same world; `preparedOf` stands in for the prepared cases. `@civicsmith/world-determinations/cases` is the one way to one: `ruleOf` is a rule in force for an office, in the words of a published list of questions, and `judged` a determination that comes to the outcome a test names. No test above `slice/determinations` calls its acts of determining itself. By the same three lines.

**Whoever rests on what an action rests on** takes `determinationsOf`, `successesOf`, `guidesOf` and the starters beneath them from `@civicsmith/world-actions`, over the same world; `preparedOf` stands in for the prepared cases. `oneOfEach` of `@civicsmith/world-actions/cases` is an office, a document, an answered question, a norm, an event and a live determination ready made, `succeeded` a success record. It starts none of the packages of actions. By the same three lines.

**The pieces of the docket** alone have a whole world of their own to begin over: `startBeneathDocket` of `tools/world-docket` starts everything beneath `slice/docket` by the starters above, and none of the pieces; `published` of `@civicsmith/world-docket/cases` is a case ready made.

**The four packages of an imported case** likewise begin over `startBeneathImport` of `tools/world-imported`, which starts none of them; `Publisher` there is another team's copy as this one meets it, and `caseOf` with `pack` its case.

**A world that isn't made of these starters** takes its clock from `@civicsmith/clock` too, by the same three lines, and never keeps a copy: `keepTime(START)`, and `timeless(env.FILES)` for its bucket.

**A new starter:** once a slice is merged, its `test/workers/world.ts` becomes `tools/world/src/<tier>-<name>.ts` for those above it. It imports what the package may depend on, and never what is above it.

**What reruns.** A change to a starter reruns no slice's tests, only this package's: it is a shared tool's code (`tools/build-cache/README.md`). A provider's change reruns the tests of whoever's own files use the changed item. The type check of each user meets a starter that no longer fits. So take an item you assert on from its contract by name.

## `CLAUDE.md` of a package

What it is in a line; `## Keys this package implements` with the two `canon:keys` markers, filled by `canon package-keys <folder>`; `## The contract`, its items by use and the rules a change must keep; `## How it is built`, what the code can't say; `## Dependencies`, each with why.
