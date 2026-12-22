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
       // state.storage.sql is this object's own SQLite; env.CASES is the namespace of the objects cases run in
       assert.equal(1, 1);
     },
   });
   ```

3. Run them from a `node:test` file under `test/`:

   ```ts
   import { workersSuite } from "@civicsmith/workers-test";

   workersSuite(new URL("./workers/store.cases.ts", import.meta.url));
   ```

Each case runs in a fresh object, so no case sees another's storage. A case fails by throwing; the error, with `node:assert`'s diff, is reported on its subtest. The cases are bundled with esbuild, so they import the package's contract and its workspace dependencies as the package itself does.

## Limits

- Only a case's pass or failure crosses back to Node; assert inside the case.
- One runtime starts per cases file (about 0.3 s).
- A case is given two bindings: `CASES`, the namespace of the objects cases run in, through which a case may obtain other objects and call their `names()`; and `BUCKET`, an R2 bucket one cases file's cases share, so a case keeps its objects under keys of its own. Other bindings are not offered yet; add them here when a package needs them.
- An import of a `.wasm` file gives the module the runtime compiled, as a Worker's upload does. An import of any other file as bytes needs its extension named: `workersSuite(url, { data: [".traineddata"] })`; it then gives an `ArrayBuffer`. Declare the import's type in the package (`declare module "*.wasm"`).
- An object may set its alarm. `casesObject` takes, as its second argument, what the object does when its alarm fires (a `Case`, given the same state and bindings); with none, the alarm fires and does nothing.
