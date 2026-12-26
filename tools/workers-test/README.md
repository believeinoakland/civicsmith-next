# Workers test runtime

Runs a package's test cases inside workerd, the Workers runtime, through Miniflare (harvest map §6 item 262). A package that runs in Workers tests here; a pure package tests in plain Node.

## Using it

1. Add `"@civicsmith/workers-test": "workspace:*"` and `"@cloudflare/workers-types"` (the version this package pins) to the package's devDependencies.
2. Write the cases under `test/workers/`, with their own `tsconfig.json` whose `types` are `["@cloudflare/workers-types", "node"]` (see `test/workers/tsconfig.json` here), and add `test/workers` to the package's `typecheck` script (`tsc -b test test/workers`):

   ```ts
   import assert from "node:assert/strict";
   import { casesObject } from "@civicsmith/workers-test/cases";

   export const Cases = casesObject({
     "binds a package": (state, env) => {
       // state.storage.sql is this object's own SQLite; env.CASES is the namespace of the objects cases run in,
       // env.FILES a bucket
       assert.equal(1, 1);
     },
   });
   ```

3. Run them from a `node:test` file under `test/`:

   ```ts
   import { workersSuite } from "@civicsmith/workers-test";

   workersSuite(new URL("./workers/store.cases.ts", import.meta.url));
   ```

Each case runs in a fresh object, so no case sees another's storage. A case fails by throwing; the error, with `node:assert`'s diff and the files and lines it was thrown through, is reported on its subtest. The cases are bundled with esbuild, so they import the package's contract and its workspace dependencies as the package itself does.

## What ops tell a model

`@civicsmith/workers-test/shapes` holds the argument shapes a package's ops publish for the assistant to those ops' own parsers. A package with an op that admits the assistant has one `test/shapes.test.ts`, in plain Node:

```ts
import * as ops from "@civicsmith/kernel-ops";
import { shapesSuite } from "@civicsmith/workers-test/shapes";
import * as contract from "../contract.ts";

shapesSuite(ops, contract.TIME_PACKAGE, contract, { zone: "America/Los_Angeles" });
```

Every form a shape allows (each word, each alternative, null, an empty list, each bound) is sent through the door, and the parser must take it. A shape says of a text only what it is, so where the parser holds a text to a form, give a sample by the field's name, or by `op_name.field`; any other text is an id. It does not find a parser that takes more than its shape states.

## A copy put back

`@civicsmith/workers-test/copies` tries what a package rebuilds of its own once a team's copy is put back (`OwnerRebuild`): `takeCopy` takes all a case's store keeps, `putBack` writes it into a new one over the emptied object, `rebuilt` does the rebuild to its end, and `differing` names every table that holds other rows than it did, those that never leave included.

## What a case costs

Each case starts in an empty object, so a case that binds the store's packages first makes their hundreds of tables, inside `kernel/store`. To find what a slow case spends its time on, profile it before changing it: the cause is seldom in the case.

The platform ends one storage operation at 30 seconds. A case that never yields to a timer is one operation, however many acts it does: `await` a `setTimeout` of 0 between them, as requests in production are apart.

## Limits

- Only a case's pass or failure crosses back to Node; assert inside the case.
- One runtime starts per cases file (about 0.3 s). Where the runtime itself resets a case's object, that case fails by what the runtime said, and the cases after it run in a runtime of their own: what the modules still held of the lost one would not end.
- A case is given two bindings: `CASES`, the namespace of the objects cases run in, through which a case may obtain other objects and call their `names()`; and `FILES`, an R2 bucket kept in memory, which every case of one file shares, so a case writes under keys of its own. Other bindings are not offered yet; add them here when a package needs them.
- An import of a `.wasm` file gives the module the runtime compiled, as a Worker's upload does. An import of any other file as bytes needs its extension named: `workersSuite(url, { data: [".traineddata"] })`; it then gives an `ArrayBuffer`. Declare the import's type in the package (`declare module "*.wasm"`).
- A package whose contract still declares items it has no code for can't be bundled with a use of them. `workersSuite(url, { instead: { "@civicsmith/slice-action": new URL("./workers/action.ts", import.meta.url) } })` puts a module in its place until it has.
- An object may set its alarm. `casesObject` takes, as its second argument, what the object does when its alarm fires (a `Case`, given the same state and bindings); with none, the alarm fires and does nothing.
