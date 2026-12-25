# `fb-clock`: one clock for the tests of every package

`tools/clock` (`@civicsmith/clock`) is the clock that `intake/file-safety` had: it ends a timer only once nothing is left to do.

## Met

- `tools/world`, `intake/fetch`, `intake/attestations`, `intake/member-sign-ins`, `slice/find`, `slice/standing`, `slice/steps`: `nfbztdag1`, their part. Their copy is gone.

## Owed by others

`nfbztdag1` stays open until the last copy is gone. Nothing is blocked. To take the clock: `test/workers/time.ts` goes, imports come from `@civicsmith/clock`, which joins the `devDependencies`, the references of `test/workers/tsconfig.json` (`tools/clock`) and the `inputs` of every test task in `turbo.json` (`"$TURBO_ROOT$/tools/clock/src/**"`). `slice/find` shows each.

- `intake/capture` (its next unit after the family's landing): `test/workers/time.ts` goes, imports from `@civicsmith/clock`.
- `intake/sources` (wave 5): `test/workers/time.ts` goes, imports from `@civicsmith/clock`.
- `intake/file-safety` (wave 6, `claude/w6-family`): `test/workers/time.ts` goes, imports from `@civicsmith/clock`. It is the same clock.
- `intake/acquisition` (wave 6): `test/workers/time.ts` goes, imports from `@civicsmith/clock`.
- `slice/content` (wave 7): `test/workers/time.ts` goes, imports from `@civicsmith/clock`, which has no `really`: `travelling.cases.ts` waits 300 real milliseconds by it, and needs a wait on the clock in its place.
- `slice/operations` (wave 7): `test/workers/time.ts` goes, imports from `@civicsmith/clock`.
- `slice/following` (wave 8): `test/workers/time.ts` goes, imports from `@civicsmith/clock`.
- `slice/inquiry` (wave 8): `test/workers/time.ts` goes, imports from `@civicsmith/clock`, which has no `really`: `turn` of `moving.cases.ts` is `really(0)`, and becomes a `setTimeout` of 0 on the clock.
- `slice/registers`, `slice/import`, `slice/case-drafts`, `slice/contradiction` (wave 9): `test/workers/time.ts` goes, imports from `@civicsmith/clock`.
- `slice/docket` (wave 10): `test/workers/time.ts` goes, imports from `@civicsmith/clock`, which has no `really`: `turn` of `support.ts` is `really(0)`, and becomes a `setTimeout` of 0 on the clock.
