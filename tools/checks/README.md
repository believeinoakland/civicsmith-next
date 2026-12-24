# Checks

Checks of the whole checkout that `ci` runs in seconds, each saying what to do when it refuses.

## Built files

A committed built file is exactly what its source builds (canon `zfq92v`). `built-files.json` lists every one of them:

- **With a digest:** what it is built from, the command that builds it, and one digest over the built files and their source. `node tools/checks/src/built-files.ts` compares it and builds nothing.
- **With `provedBy`:** a test of its own package proves it, by building it again or by holding a file made elsewhere to its stated digest.

A file made from what Node itself holds names `.node-version` among its sources, and is rebuilt only by that version.

A wasm module, a trained model, or a source, style or data file whose header says that it is generated, that isn't on the list, is refused too; a test's fixtures aren't looked at.

After changing a source:

```
node tools/checks/src/built-files.ts rebuild sheet-engine
```

It runs the build and records the digest only if the build succeeds. `sheet-engine` needs the toolchain that `packages/fleet/sheet-worker/src/engine/build.mjs` names, and takes some minutes. The digest shows that nothing changed since a rebuild; it can't show that somebody wrote a digest without building.

## The lint's own rules

`biome.json` turns them on for product code, and `test/lint.test.ts` proves each:

- **`tools/lint/handles.grit`:** no cast to a handle's type (canon `rzqj80`). Its list of handles is held to the kernel's contracts by the test, which says when a name is missing.
- **`tools/lint/expected-errors.grit`:** no `@ts-expect-error`; Biome's own rules refuse `any` and `@ts-ignore`. A pattern isn't shown a file's first comments, so `@ts-nocheck` there goes unseen.
- **A package's own `biome.json`** may leave out only its test fixtures, `vendor/` and listed built files, and turns nothing off.

An exception stands above its line, with its reason: `// biome-ignore lint/plugin: <the reason>`. Without one it is refused.

## Compacted workers

Not run by `ci`. `node tools/checks/src/compacted.ts` says, from the transcripts on the machine they ran on, whether this session or a worker of it was compacted, and how large each grew; `self`, or a worker's mark, asks for that one alone. `units.js` asks it after every worker (`docs/engineering/substrate/workflows/README.md`).
