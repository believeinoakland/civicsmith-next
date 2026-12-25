# `w5-starts`: the pieces of wave 5 are declared and started, and tests start their families by one starter each

## Met

Of "Owed by others", and of the first job under "Owes", in [`w5-publication-contracts.md`](w5-publication-contracts.md), [`w5-analysis-contracts.md`](w5-analysis-contracts.md) and [`w5-sources-contracts.md`](w5-sources-contracts.md):

- `slice/public-docket`: `PUBLIC_DOCKET_PACKAGE` and `PUBLIC_DOCKET_READINGS`, which name no table yet; `startPublicDocket`, which is given publication's handle and answers it; and `PublicDocket` by its own name.
- `intake/inbox`: `INBOX_PACKAGE`, `InboxStart`, `startInbox`, which is given sources' handle and answers it; and `Inbox` by its own name.
- `substrate/datasets`: `DATASETS_PACKAGE`, `DATASETS_READINGS` and `Datasets` by its own name; no start.
- `substrate/patterns`, new: it passes on 11 items of `substrate/analysis`, with `PATTERNS_PACKAGE`, `PATTERNS_READINGS` and `Patterns`; no start.
- `app/plane`: starts the public docket after publication and the inbox after sources, holds both handles (`publicDocket`, `inbox`), and gives `waitingFile` the inbox's; the four are in `PACKAGES`, and the readings of three in `READINGS`. Its `names.test.ts` takes a package that has a declaration, readings and a handle beside items passed on for one with nothing to start.
- `tools/world-published`, `tools/world-analysis`, `tools/world-sources`, new: `startPublishedFamily`, `startAnalysisFamily`, `startSourcesFamily`. The first has the tests' publishers beside it, in `src/publishers.ts`.
- `tools/world`: starts the three families by them; `publicDocketOf`, `datasetsOf` and `inboxOf` beside what it had; `src/editions.ts` and `src/keys.ts` go through the publishers, and `placed` takes the document an entry brings.
- The plan of the splits: `ORDER.md`, `README.md`, `publication.md`, `analysis.md` and `sources.md` of `splits/`.

What a start of the papers takes that is left out here, since it can't be given truly today:

- `slice/public-docket`: `captures` and `containers`. Nothing asks which bytes a document is of until the docket's code is here, and nobody makes the second reader.
- `intake/inbox`: `waiting`, `forgetWaiting` and `secretKey`, each promised to `intake/sources` alone, whose code uses them; and `items`, since the catalog binds a kind to one package, and `intake/sources` produces `SOURCES_ITEMS`. So `startInbox` doesn't answer `secret_key_malformed` yet. `INBOX_READINGS` comes with the tables, as `SOURCES_READINGS` does.
- `substrate/datasets`, `substrate/patterns`: their starts, whole. All their tables and ops are one with those of `substrate/analysis`.

## Owes

**The next two units: the users of the three families, in one chain** (`splits/ORDER.md`, wave 5). Each package is opened once, for its handles and its world together. By the lists of the three contracts' pages:

| Package | takes in its start | its world starts by |
|---|---|---|
| `slice/docket` | `docket: PublicDocket`, `inbox: Inbox` | all three |
| `slice/case-drafts` | `inbox: Inbox` | all three; its publishers |
| `slice/contradiction`, `import`, `steps` | nothing | all three |
| `slice/inquiry` | nothing | all three; its publishers |
| `slice/public-read` | `docket: PublicDocket` | `startPublishedFamily`; its publishers |
| `slice/network` | nothing | `startPublishedFamily`; its publishers |
| `slice/restore` | nothing | `startPublishedFamily`; its list of what is kept |

`app/plane` gives `docket: publicDocket` to `startDocket` and `startPublicRead`, and `inbox` to `startDocket` and `startCaseDrafts`; `ui/published` takes `DocketEntry`, `EntryBody` and `PublishedEntry` from `slice/public-docket`, in `src/docket.ts`. `dependsOn` of a package that takes a handle names the package whose handle it is, beside the old one, whose op it still is to `kernel/ops`.

*How a world takes a starter.* `tools/world` shows each: `src/slice-publication.ts`, `src/substrate-analysis.ts`, `src/intake-sources.ts`.

1. `package.json`: `"@civicsmith/world-published"`, `"@civicsmith/world-analysis"` and `"@civicsmith/world-sources"`, each `"workspace:*"`, among the `devDependencies`, only those the world calls; then `pnpm install`. The pieces' own packages join them where a test names an item or a handle's type. A package that only the old start named goes, with its reference in the tests' `tsconfig.json`.
2. `test/workers/tsconfig.json`: a reference to `../../../../../tools/world-published`, `world-analysis`, `world-sources`.
3. `turbo.json`: `"$TURBO_ROOT$/tools/world-published/src/**"` and so on among the `inputs` of `test` and of every `test:<part>`, beside what stands there. `src/**` and not `**`, since the type check writes `dist/` beside it. `slice/network`, `public-read` and `restore` have no such file: copy that of `substrate/policies`.
4. The holds. All three ask by a package's declaration, and each maker once a package. The six large worlds have makers that fit: `holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) })` for all three; `recordOf: corpus` for sources, `meaning` for analysis, and `(of, types) => value(bindRecordPackage(record, scopes.published, of, types))` for publication; `dimensionOf`; `workOf`; and `itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds]))`. A store, a hold or a record's hold is bound once: one that the world binds itself first is handed over for its package, as `w4-norms-starts.md` and `w4-capture-starts.md` say.
5. *Published:* `const { docket, publication } = startPublishedFamily({ holds, recordOf, files: publishedFiles, clock, team, displayName, projects })`, without `value(...)`, since a refusal throws. In `slice/docket` the name `docket` is that of its own handle: take it as `publicDocket`.
6. *Analysis:* `const { datasets, analysis } = startAnalysisFamily({...})`, with everything else the world gave `startAnalysis`, by the same names. The line `registerAnalysisHypothesisTest(analysis, never)` goes, since the starter registers it. The world of `substrate/analysis` itself isn't changed: it starts what it tests by hand, with the landing.
7. *Sources:* `const { inbox, sources } = startSourcesFamily({ capture, ... })`, `capture` being what `startCaptureFamily` answered, or its `capturing`, `gathering`, `withholding` and `waitingFiles`. So a world takes the starter of capture first, or with it. `waiting` and `items` go; `forgetWaiting`, `provenance`, `secretKey` and the rest stay by their names.
8. The lists of `dependsOn`: `...PUBLISHED_FAMILY`, `...ANALYSIS_FAMILY` and `...SOURCES_FAMILY` in place of the one package each, mapped to names where the list is of names. `..._FAMILY_HOLDS` has the bundles and the kinds beside each declaration, for a world that makes its holds from lists. Where `PUBLICATION_PACKAGE` stands among what rests on documents, it stays alone: the docket registers no such reader.
9. `slice/restore`: `...PUBLISHED_FAMILY_READINGS` for `PUBLICATION_READINGS`, and `...publishedFamilyRebuilds(family)` for `publicationRebuild(publication)`, `family` being all that the starter gave back; in `KEPT`, which starts nothing, `[DATASETS_PACKAGE, DATASETS_READINGS]` and `[PATTERNS_PACKAGE, PATTERNS_READINGS]` beside those of analysis. `SOURCES_FAMILY_READINGS` is empty until the landing, and that world binds no sources.
10. *The publishers,* `@civicsmith/world-published/publishers`, for `test/workers/editions.ts` of `case-drafts`, `inquiry` and `network` and for `support.ts` of `public-read`. They take `Publishing`, which is what the starter gave back with the `clock` and the `team`, and `Signer`, which is the owner's `ctx`, `member` and `key`:
    - `newKey`, `sign`, `digestOf` for the keys; `held` and `bytesOf` for the files, in place of the map `FILES`.
    - `soundCase(w, of, { project, question, papers: papers.map(paperOf) }, over)` is the case that three of the four make; `public-read` keeps `caseOf`, whose case is its own.
    - `publishCase`, or `clearingEdition` and `carry` for a test that looks at a step. `public-read` gives its own instant as `signedAt`, to the millisecond.
    - `nextEntry`, then `placeEntry(w, signer, entry, { brings })`, or `clearingEntry`. `sealing(parts)` gives the body of an order that seals, and what it brings.
    - `brings` is the id of the document whose copy the body states, carried or not, so a response and an order bring one; it is `null` for a withdrawal, a deletion and a taking back. Nothing reads it before the landing, where a wrong one throws: say it right.
    - `slice/docket` and `slice/import` keep their own publishers, whose cases differ; they give `clearEntry` and the seven beside it the docket's handle, and publication the rest.
11. The tests that delete an edition, and `slice/import`'s list of kinds: `w5-publication-contracts.md`, "Owes", second job.

**Left to each landing, inside its starter alone, and no world:**

- *Publication* (`slice/public-docket`, `slice/publication`), in `tools/world-published`: `startPublishedFamily` starts the docket first, with `captures` and `containers`, and gives publication `docket` and `begun`. What the publishers were given says of which bytes a document is, by its material or by `brings`; no archive is known, and no question's beginning. `publishedFamilyRebuilds` gets `publicDocketRebuild`. In the publishers, `clearingEntry` hands its facts on, `EntryFacts` becomes the contract's, and `carry` stays by publication. A test that states a document by a sealed fingerprint needs `captures` of its own from the record: those of `slice/docket` do (`asCoveredCopy`), and that package is in the landing.
- *Publication,* `app/plane`: the docket started before publication, with `captures: digests` and `containers`; `publicDocketRebuild`; and what the contracts' page names besides.
- *Analysis* (`substrate/datasets`, `analysis`, `patterns`), in `tools/world-analysis`: `startDatasets` before `startAnalysis`, which gets `datasets`; the test of hypotheses registered with both. `entities`, `organisations` and `contribute` are asked of a world still, though neither takes them then: they go with the next change of the worlds. `substrate/patterns` is started by its own tests' world and by `app/plane`.
- *Analysis,* `substrate/datasets`, `substrate/patterns`: `DatasetsStart`, `startDatasets`, `PatternsStart`, `startPatterns`; `PatternResult.found` and `patternNoticedBy`. `slice/understanding` takes `Patterns` and that package's items; nobody else names one.
- *Sources* (`intake/inbox`, `intake/sources`), in `tools/world-sources`: `startInbox` first, with `waiting`, `forgetWaiting`, `secretKey` and the hold on `SOURCES_ITEMS`; `startSources` with `inbox`, `withholding`, the hold on `WITHDRAWAL_ITEMS` and `localDay`, which is UTC's here. `SOURCES_ITEMS` moves from `SOURCES` to `INBOX` in the lists, and `SOURCES_FAMILY_READINGS` gets the two. `provenance` is asked of a world still, though neither takes it then. A world that binds no kind `answer` has it from `intake/sources`, which the starter starts.
- *Sources,* `app/plane`: the two starts turned round, and `sourceReader` to people's slot as today.
- `edge/words`: the refusals of the pieces' own starts, as each gets one: today `startInbox` answers `intake/capture`'s `RegistrationRefused`.
- The notices on the seven packages of the three families, all of them, as the three contracts' pages name them: this unit changed no promise that they speak of.

## Must act

- `slice/public-docket` * -> none: its declaration, its readings and its start are new, and `app/plane` starts it here; `PublicDocket` is the type it was.
- `intake/inbox` * -> none: its declaration and its start are new, and `app/plane` starts it here; `Inbox` is the type it was.
- `substrate/datasets` * -> none: its declaration and its readings are new, and `app/plane` lists them here; `Datasets` is the type it was.
- `substrate/patterns` * -> none: the package is new, and nobody else takes an item of it.
