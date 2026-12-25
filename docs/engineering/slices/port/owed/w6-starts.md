# w6-starts: `intake/text` and `intake/interpretation` are started, and tests start acquisition's family by one starter

Each of the two has its declaration, its readings, which name no table yet, its start and its handle, which is `intake/acquisition`'s own until the code lands; the rest of their contracts is passed on as before. A world starts all three by `startAcquisitionFamily` of `tools/world-acquisition`.

## Met

From `w6-acquisition-contracts.md`, "Owed by others" and the first job under "In what order":

- `app/plane`: starts `intake/text` and `intake/interpretation` after acquisition, has them in its lists of packages and of readings, and gives `registerTextReader` and `registerRegisterFiles` `text`, and `registerPurposeWords` `interpreting`. What the packages above take stays `acquiring` until their own unit.
- `tools/world`: `textKeepingOf` and `interpretingOf` beside `acquiringOf`, all made of the starter; its helpers take the right one. The first isn't `textOf`, which is an op of acquisition.
- `tools/template`: its README names the home of the three.

## Owes

**What a start of the paper takes, and is left out today:** of `InterpretationStart`, `work`: `kernel/work` binds a kind to the package whose op receives it, and that is `intake/acquisition` until the code lands. Everything else of `TextStart` and `InterpretationStart` is given, and besides it `acquiring`, by which both answer. Neither start gives back a hold yet (`landing`, `kinds`), so each answers the handle alone.

**The next units: who takes what.** A package that takes a handle is opened once, for its start and its world together.

| Package | in its start | for |
|---|---|---|
| `slice/find` | `text`, `interpreting`, and `acquiring` still | `text`: `registerTextIndex`, `unitsHeld`, `unitsNamed`, `passageText`; `interpreting`: `contentRead`, `kindsTold`; `acquiring`: `textStatesOf` |
| `slice/content` | `text`, and `acquiring` still | `text`: `citedFacts`, `passageParts`, `registerReadingListener`; `acquiring`: `textStatesOf` |
| `slice/contradiction` | `text`, `interpreting`, no `acquiring` | `passageText`; `kindsTold` |
| `slice/operations` | `text`, `interpreting`, no `acquiring` | `readingsAfter`; `kindsTold` |
| `slice/following` | `text`, no `acquiring` | `readingsAfter` |
| `slice/inquiry` | `text`, `interpreting`, no `acquiring` | `citedFacts`, `readingsAfter`; `interpretCited` |
| `slice/registers`, `docket`, `import`, `case-drafts`, `steps`, `standing` | nothing | their worlds alone take the starter |
| `slice/restore` | nothing | its world starts no acquisition yet; its list of what is kept changes with the landing |

The fields are `text: TextKeeping` of `intake/text` and `interpreting: Interpreting` of `intake/interpretation`. The three are one type until the landing, so the compiler finds no wrong one: look at every call of each function, and at what is handed on. `app/plane` has `text` and `interpreting` in `src/compose.ts`; the object `intake` there, spread into `slice/operations` and others, holds `acquiring`, which goes from it once none of them takes it. In `tools/world`, `slice-content.ts`, `slice-contradiction.ts` and `slice-inquiry.ts` give `acquiring: acquiringOf(w)` to the starts of the first units, and then `textKeepingOf(w)` and `interpretingOf(w)`.

*The declaration.* `dependsOn` names the package whose handle is taken. An op passed on is still `intake/acquisition`'s own to `kernel/ops`, which refuses a call to the op of a package not named: so whoever calls an op of the two, as `compareCaptures`, keeps `intake-acquisition` too.

*A refusal that names a package* (`packageCode`): `registerTextIndex` in `slice/find` and `registerReadingListener` in `slice/content` are named `@civicsmith/intake-text`, and a test that expects the name is brought into step.

**How a world takes the starter.** `tools/world/src/intake-acquisition.ts` shows it.

1. *`package.json`:* `"@civicsmith/world-acquisition": "workspace:*"` among the `devDependencies`; then `pnpm install`. A package that only the old start named goes, with its reference in the tests' `tsconfig.json`.
2. *`turbo.json`:* `"$TURBO_ROOT$/tools/world-acquisition/src/**"` among the `inputs` of `test` and of every `test:<part>`, beside what stands there. `src/**` and not `**`, since the type check writes `dist/` beside it. A package without the file copies that of `substrate/policies`.
3. *The tests' `tsconfig.json`* of the folder that holds the world: `{ "path": "../../../../../tools/world-acquisition" }` among the references.
4. *The start:* `const { text, interpreting, acquiring } = startAcquisitionFamily({...})` in place of the object `AcquisitionStart` and `startAcquisition`, without `value(...)`, since a refusal throws. Of what it gives back, take what is used.
   - The four makers, each asked at most once a package: `holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) })`; `recordOf: corpus`; `workOf: (of, kinds) => value(bindWorkPackage(work, of.name, [...kinds] as never))`; `itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds]))`.
   - `capture`: all that `startCaptureFamily` answered, or its `capturing`, `reviewing` and `withholding`. So a world takes the starter of capture first, or with it.
   - `safety`, `looks`, `pdf`, `ocr`, `build`, `view`, `contribute`, `position`, `clock` and `randomness` by the names and values the world has.
   - A store, a hold or a record's hold is bound once: one that a world binds itself first is handed over for its package.
5. *The slots stay the world's,* each with the handle of the package whose item it is: `text` for `textReader`, `registerTextIndex`, `registerReadingListener` and `registerRegisterFiles`; `interpreting` for `registerPurposeWords`. The starter registers none, since some worlds leave the index or the listener out on purpose.
6. *The lists.* `...ACQUISITION_FAMILY` where `ACQUISITION_PACKAGE` stands in a list of declarations, mapped to names where the list is of names, as in what the tests' package above depends on. `...ACQUISITION_FAMILY_FORGETTERS`, which are names, where it stands among the `forgetters` given to capture, and never `ACQUISITION_FAMILY` there: a package named that never says how it forgets lets no document be expunged. `ACQUISITION_FAMILY_HOLDS` has the bundles and the kinds of work and of items beside each declaration, for a world that makes its holds from lists. `...ACQUISITION_FAMILY_READINGS` and `...acquisitionFamilyRebuilds(family)` for a world that makes an export or puts one back; `family` is all that the starter gave back.
7. *Imports that go:* `startAcquisition`, `AcquisitionStart`, `ACQUISITION_ITEMS`, `READING_WORK`, and `ACQUISITION_PACKAGE` where nothing else uses it.

**Left to the landing, by name:**

- `tools/world-acquisition`, its inside alone, and no world: `startText` first, which gives `landing` beside `text`; then `startInterpretation`, with `work` and `view`, which gives `kinds`; then `startAcquisition` with `text`, `landing` and `kinds`, without `work` and `view`. `acquiring` goes from what the first two are given. `READING_WORK` moves from `ACQUISITION` to `INTERPRETATION` in the lists. `ACQUISITION_FAMILY_FORGETTERS` becomes interpretation, acquisition and text, in this order, and `acquisitionFamilyRebuilds` those of text, interpretation and acquisition, in this order. What a world gives stays as it is.
- `app/plane`: the same in `src/compose.ts`, where the three starts turn round and `workOf` names `INTERPRETATION_PACKAGE`; `forgetters` gets `INTERPRETATION_PACKAGE` and `TEXT_PACKAGE`, the first before and the second after `ACQUISITION_PACKAGE`; and `rebuildsOf` of `src/own.ts` gets `textRebuild` and `interpretationRebuild` before `acquisitionRebuild`, with the two handles.
- `intake/text`, `intake/interpretation`: each handle becomes a brand of its own; each start answers what its paper gives, with its refusals; the declarations name their tables, `PART` and what their code depends on, and the readings those tables; `textRebuild` and `interpretationRebuild` come.
- `edge/words`: the refusals of the two starts, which today refuse nothing.
- `slice/restore`: in its test's list of what is kept, the two packages' declarations with their readings.
- The notices on `intake/text`, `intake/interpretation` and `intake/acquisition`, all of them: this unit changed no promise that they speak of.

## Must act

- `intake/text` * -> none: its declaration, readings and start are new, and `app/plane` starts it here; `TextKeeping` is the type it was.
- `intake/interpretation` * -> none: its declaration, readings and start are new, and `app/plane` starts it here; `Interpreting` is the type it was.
