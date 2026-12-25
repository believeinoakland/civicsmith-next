# `w4-norms-starts`: `substrate/norm-binding` is started, and tests start norms by one starter

## Met

Of "Owed by others" in [`w4-norms-contracts.md`](w4-norms-contracts.md):

- `substrate/norm-binding`: `NORM_BINDING_PACKAGE` and `NORM_BINDING_READINGS`, which name no table yet; `NormBindingStart`, without `work`; `startNormBinding`, which answers norms' handle as it was given; and `BindingFactId`, which is `FactId` of `substrate/norms`.
- `app/plane`: `startNormBinding` after `startNorms` and before the layers; the package in `PACKAGES` and `READINGS`; `registerCommitmentsReader` filled by `bindings`.
- `slice/restore`: its test's list of what is kept has the package.
- `tools/world-norms`, new: `startNormsFamily`, the one starter for tests. The contracts' page has it in `tools/world`, where it can't stand: that rests on `substrate/obligations`, `analysis` and `policies`, `slice/contradiction` and `slice/inquiry`, whose own tests need the starter, and Turborepo refuses the circle.
- `tools/world`: `src/substrate-policies.ts` starts norms by it, and has `bindingsOf` beside `normsOf`.
- `substrate/policies`: its tests' world starts norms by it, and its cases ask `binds` with `bindings`.
- The plan of the splits: `ORDER.md`, `README.md` and `norms.md` of `splits/`.

## Owes

**The next unit: the four users and the thirteen worlds that are left.** Each package is opened once, for its handle and its world together.

How a world takes the starter, as `substrate/policies` does:

1. `package.json`: `"@civicsmith/world-norms": "workspace:*"` among the `devDependencies`; then `pnpm install`. `@civicsmith/substrate-norm-binding` stays one where a test names an item of it, the type `NormBindings` included; where nothing does, it goes, with its reference in the tests' `tsconfig.json`.
2. `test/workers/tsconfig.json`: a reference to `../../../../../tools/world-norms`.
3. `turbo.json`: `"$TURBO_ROOT$/tools/world-norms/src/**"` among the `inputs` of every test task. The five of the substrate have no such file: copy that of `substrate/policies`. The eight slices have tests in parts, and each task `test:<part>` lists its own inputs, so each gets the line. `src/**` and not `**`, since the type check writes `dist/` beside it.
4. The world: `const { norms, bindings } = startNormsFamily({...})` in place of `value(startNorms({...}))`, at the same place, with the layers and `openNorms` after it as they stand. The first five fields make a hold by a package's declaration, and are asked once for each package; the rest is what the world gave norms before.
   - `case-drafts`, `contradiction`, `docket`, `import`, `inquiry`, `steps` have makers that fit as they are: `{ storeOf: bound, opsOf: holdOf, recordOf: meaning, dimensionOf, workOf, provenance, entities, time, jurisdiction, clock }`. Tried on `inquiry`: it compiles.
   - `following`, `registers`: the same, but `meaning` there takes no bundles, and there is no `workOf`: `recordOf: (of, bundles) => value(bindRecordPackage(record, scopes.meaning, of, bundles))`, `workOf: (of, kinds) => value(bindWorkPackage(work, of.name, kinds))`. `jurisdiction as never` stays.
   - `obligations`, `standards`, `analysis`, `judgments`, `law`: as in `policies`, `(of) => value(bindPackage(store, of))` and so on, over `stores.meaning`.
   - `law`, `standards`: their cases take norms' own hold on ops from `start.ops`, as those of `policies` did. A package's ops are bound once, so the world binds it first and hands it over: `opsOf: (of) => (of === NORMS_PACKAGE ? start.ops : value(bindOpsPackage(ops, of)))`. Of the old `NormsStart` keep only the fields that the cases read, in a type of the world's own.
   - No kind of work needs `as never`: `workOf` is given kinds that `bindWorkPackage` takes.
5. The world's lists: `...NORMS_FAMILY` in place of `NORMS_PACKAGE` in the `dependsOn` of the package that the cases call through (in `import` too), since at the landing half of the ops are binding's. Where the list is of names, `[..., ...NORMS_FAMILY].map(({ name }) => name)`. `NORMS_FAMILY_HOLDS` has the bundles and the kinds beside each declaration, for a world that makes its holds from lists; none does today.
6. `World` gets `bindings: NormBindings` where a case or a handle needs it. By today's uses: `judgments` (`binds` in `start.cases.ts`) and `standards` (`binds` in `incorporate.cases.ts`, `adoptionsOf` in `detail.cases.ts`) give `w.bindings` where they gave `w.norms`; `obligations` and `analysis` fill `registerCommitmentsReader` with `bindings`. An op asked through `call` takes no handle and stays as it is.
7. The imports that go: `startNorms`, `NORM_BUNDLE`, `NORMS_WORK_KIND`, and `NORMS_PACKAGE` where only the start named it.

The four users, as "Owed by others" of the contracts' page has it, in the same opening:

- `substrate/obligations`: `ObligationsStart.bindings`; `binds` in `src/fields.ts`.
- `substrate/standards`: `startStandards(ops, norms, bindings)`; `binds` and `adoptionsOf` in `src/reads.ts`; `BindingFactId` in the two answers of `editionAt`. Those who start it: `app/plane`, and the worlds of `slice/following` and `slice/registers`.
- `substrate/analysis`: `AnalysisStart.bindings`; `binds` in `src/compute.ts`.
- `slice/determinations`: a contract alone; its start gets `bindings`.
- `slice/following`: `portionsOf` in place of the op `readNorm`; no second handle.
- `app/plane`: `bindings`, which `compose.ts` has, to `startStandards`, `startObligations` and `startAnalysis`.
- `tools/world`: `bindings: bindingsOf(w)` in `src/substrate-obligations.ts` and `src/substrate-analysis.ts`.
- The first three name `substrate-norm-binding` in `dependsOn`, and have it as a dependency.

**Left to the landing of the two pieces:**

- `tools/world-norms`, inside alone, and no world: in `src/start.ts` the kind `NORMS_WORK_KIND` goes from `NORMS` to `BINDING`; `startNorms` loses `work`, and `startNormBinding` gets it. Every world's `workOf` is then asked by binding's declaration.
- `substrate/norm-binding`: its own handle, tables, ops and id kind `BINDING_FACT_ID`; `work` in `NormBindingStart`; the rest of `dependsOn`; readings of its tables; `bindingResting`, `withdrawBinding`, `bindingsChangedAfter`.
- `app/plane`: the kind of work from norms to binding; `bindingResting(bindings)` beside `normsResting`, with the package in `RESTING`.
- `edge/words`: the two new acts, and binding's words under its own package, as the contracts' page says. `RegistrationRefused` of binding is told apart already.
- `ui/subjects`: `withdraw_norm_binding` for the withdrawal of an adoption, an imposition or a benchmark declaration.
- `substrate/standards`: 396's one line in `test/workers/incorporate.cases.ts`.
- The notices on `substrate/norms`: `nq7rqpe67`, `nh928y9xq`, `nz7s7ft7h`, `nea4jgh47`, `nrk73m5m0`; and `nqx561bc3` on `substrate/norm-binding`, of which the slot for what stands beside a norm is left.

## Must act

- `substrate/norm-binding` * -> none: its declaration, its readings and its start are new, and `app/plane` starts it here; `NormBindings` is the type it was, and `BindingFactId` a second name for `FactId` of `substrate/norms`.
