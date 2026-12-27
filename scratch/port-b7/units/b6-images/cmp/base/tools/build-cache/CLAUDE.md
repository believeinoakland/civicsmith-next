# tools/build-cache

What it does, how it is used and what a pass rests on: `README.md`. It carries out canon `6arkxn`.

## Dependencies

- **`@cloudflare/workers-types`** (types alone, nothing at run time): `src/worker.ts` and `src/artifacts.ts` are a Cloudflare Worker over an R2 bucket, and the compiler checks them against Cloudflare's own types. The same version as `tools/workers-test`.
