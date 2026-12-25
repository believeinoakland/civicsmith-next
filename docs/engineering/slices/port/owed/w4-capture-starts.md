# w4-capture-starts: `intake/gathering`, `review` and `withholding` are started, and tests start capture by one starter

Each of the three has its declaration, its start and its handle, which is `intake/capture`'s own until the code moves; the rest of their contracts is passed on as before. A world starts all four by `startCaptureFamily` of `tools/world-capture`.

## Met

From `w4-capture-contracts.md`, "Owed by others":

- `app/plane`: starts capture, gathering, review and withholding, in that order; has them in its list of packages; and gives each of its own calls the right handle, `src/above.ts` and the slots among them. What the packages above take stays `capturing` until their own unit.
- `slice/standing`: takes `withholding` in place of `capturing`, and its world the starter.
- `tools/template`: takes `withholding` in place of `capturing`.
- `tools/world`: `gatheringOf`, `reviewingOf` and `withholdingOf` beside `capturingOf`, all made of the starter; its helpers and other starters take the right one.

## Owes

**How a package and its world take the handles,** for the 15 left: `intake/acquisition`, `file-safety`, `sources`, and `slice/case-drafts`, `content`, `contradiction`, `docket`, `find`, `following`, `import`, `inquiry`, `operations`, `registers`, `restore`, `steps`. `slice/standing` shows each step.

1. *The start.* `gathering: Gathering`, `reviewing: Reviewing`, `withholding: WithholdingActs`, each only where one of its functions is called, and `capturing` only where one of `intake/capture`'s own is. The types come from the package whose handle it is. The four are one type until the landing, so the compiler finds no wrong one: look at every call of each function imported from the three, slots and what is handed on among them.
2. *The declaration.* `dependsOn` names the package whose handle is taken. An op passed on is still `intake/capture`'s own to `kernel/ops`, which refuses a call to the op of a package not named: so whoever calls an op of the three keeps `intake-capture` too. `slice/standing` calls none, and names `intake-withholding` alone.
3. *A refusal that names a package.* Where the start says who refused a registration (`packageCode`), the slots of the three are named by their own package: `@civicsmith/intake-withholding` for `registerDocumentForgetter`. A test that expects the name is brought into step.
4. *`package.json`.* `@civicsmith/world-capture` joins `devDependencies`. `@civicsmith/intake-capture` moves there, with its reference from the package's `tsconfig.json` to its tests', if only the tests still use it. Then `pnpm install`.
5. *`turbo.json`*, made where there is none: `"$TURBO_ROOT$/tools/world-capture/src/**"` in the `inputs` of `test` and of each `test:<part>`, beside what stands there (`"$TURBO_EXTENDS$"` first for `test`). With `src/`: Turborepo counts files that Git ignores where an input names their folder, so `tools/world-capture/**` would count what a type check writes in `dist/`, and no pass would be shared. Never `tools/world/**`, unless the package's tests use `tools/world`.
6. *The tests' `tsconfig.json`* of the folder that holds the world: `{ "path": "../../../../../tools/world-capture" }` among the references. Nothing else: it is a project of its own.
7. *The world.* `startCaptureFamily({...})` in place of `startCapture({...})`, without `value(...)` around it, since a refusal throws. `holds: (of) => ({ store, ops, scheduler })`, `recordOf: (of, types) =>`, `itemsOf: (of, kinds) =>`, `derivedOf: (of) =>`, each by the world's own helpers; `captured` for `files`; `largeArchives: null`; the rest by the names and values it has. Take from what it gives back `capturing`, `gathering`, `reviewing`, `withholding` as needed, `rawFiles` for `startFileSafety`'s `raw`, `waitingFiles` for `startSources`' `waiting`, `registerFileUse(reader)` where file safety isn't started (`intake/sources`, `slice/restore`). `registerNewerDocumentsReader(record, newerDocuments(reviewing))` stays the world's; so does `registerConfidentialReader(…, heldInConfidence(withholding))`.
8. *A store, a hold or a record's hold is bound once.* A world that uses capture's own beside its start, as those that limit a document by the record alone (`captureStore`, `captureRecord`), binds the two first and gives them for `CAPTURE_PACKAGE`: `of === CAPTURE_PACKAGE ? captureStore : bound(of)`. That stays right at the landing, since documents are written to the record by `intake/capture`.
9. *The lists.* `...CAPTURE_FAMILY` where `CAPTURE_PACKAGE` stood in a list of declarations, as in what the tests' package above depends on. `slice/restore`: `...CAPTURE_FAMILY_READINGS` for `CAPTURE_READINGS`, and `...captureFamilyRebuilds(family)` for `captureRebuild(capturing)`, `family` being all that the starter gave back.
10. *Imports that go:* `startCapture`, `CAPTURE_ITEMS`, `rawFiles`, `waitingFiles`, `registerFileUse`, and `CAPTURE_PACKAGE` and `INFORMATION` where nothing else uses them.

**Left to the landing of capture's code, by name:**

- `intake/gathering`, `intake/review`, `intake/withholding`: each handle becomes a brand of its own; each start answers the refusals its paper gives; and each takes `fileHold` and `captureHold`, which come with `intake/captured-files` and the new `intake/capture`. `startGathering` takes `items` and `largeArchives`, `startWithholding` takes `items`: the catalog binds the kinds of `CAPTURE_ITEMS` to `intake/capture` until `GATHERING_ITEMS` and `WITHHOLDING_ITEMS` stand. The readings and rebuilds of gathering and review, and the readings of withholding, come with their tables. Each declaration then names what its code depends on (`w4-capture-contracts.md`, "Owes").
- `intake/capture`: `CaptureStart` loses what the three take, which until then is given to both alike.
- `tools/world-capture`: starts `intake/captured-files` first and has it in `CAPTURE_FAMILY`; `CAPTURE_FAMILY_READINGS` and `captureFamilyRebuilds` grow; `rawFiles` and `registerFileUse` go by the files' handle; `largeArchives` becomes `LargeArchives | null`, and every world gives `null` already; `owners` is asked of a world still, though no piece takes it: it goes then or with the next change of the worlds.
- `app/plane`: the same in `src/compose.ts` and `src/own.ts`: `forgetters`, `restingPackages`, `redactor`, `linksTo`, `systemOf` and `systemKnown` go from `startCapture`.
- `intake/file-safety`: `keeping: FileKeeping` in its start, for `registerFileUse`, once `intake/captured-files` gives that handle. Every world that starts file safety by hand, and `app/plane`, then gives it: `tools/world-capture` gives it back among the handles.

## Must act

- `slice/standing` `StandingStart`, `startStanding` -> none: only the composition root and its own tests' world start it, and both are in step.
- `intake/gathering` * -> none: `Gathering` is the same type; what is new is taken by those that need it.
- `intake/review` * -> none: `Reviewing` is the same type; what is new is taken by those that need it.
- `intake/withholding` * -> none: `WithholdingActs` is the same type; what is new is taken by those that need it.
