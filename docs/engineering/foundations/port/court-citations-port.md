# `found/court-citations`: port report

21 December 2026 (harvest map §6 items 271 and 280). LIFT of the old `court-citations`, with the old `id-spaces`' `recogniseCitations` moved here as `recognizeCourtCitations`, written to the merged contract.

## What was done

- `src/reporters.ts`: `dataSources`, `reporterFor` (as written, else with white space and periods folded; never narrowed).
- `src/citations.ts`: `recognizeCourtCitations`, the old recognizer's volume–reporter–page reading (most words first, pin page only after a comma and never the next volume), with its no-data shape for unrecognized runs; refusal codes `unrecognized` and `ambiguous` as the contract types them.
- `src/held.ts`: the lookups, built from the generated data when the module is evaluated and frozen. No cache across calls (`kr2j97`; open question `q7x7ndywz`).
- `vendor/`: reporters-db 3.2.66's `reporters.json` and `LICENSE`, byte-identical to the wheel's, pinned in `vendor/pins.json` (SHA-256 of each file and of the wheel).
- `generate/reporters.ts`: generates the committed `src/reporters-data.ts` (each entry's abbreviation, editions and variants; the source with its licence text whole); refuses a file not at its pin; `--check` for freshness.
- Package `turbo.json` (inputs add `generate/**` and `vendor/**`), `biome.json` (vendored JSON and the generated file not formatted), `generate/tsconfig.json` (Node types kept out of the pure package), `CLAUDE.md` prose.

## Tests: 24 (data 6, reporters 7, citations 11)

Old tests: 18 in `court-citations/test`, 4 in `bio-plane/test/m/id-spaces` for `recogniseCitations`. All 22 shown passing on the old code (`node --test`, 18/18 and 4/4).

- Kept and ported (8): R1 variants (through `reporterFor`), R3 sources, R4 refusal of an unpinned file, R6 freshness, R7 `reporterFor` folding and nulls, R10 spelling never verification; id-spaces R27 every held spelling and the Brown/Roe example, R28's unrecognized runs and plain prose, R29 long text, junk text, and purity (no clock, network, randomness).
- Dropped (14 whole or in part): R2, R4 translation, R5, R7 `courtsNamed`, R9 (courts-db, `COURTS`, the regular-expression translation: not in the contract); R11 ×3 (lazy parse on first read: a module-level cache, dropped under `kr2j97`); R8's build determinism (covered by freshness); id-spaces tests' passed-data cases (the `reporters` argument is dropped by the contract) and their English `why` matches (codes now).
- Added: ambiguous and unrecognized together with `why` in order; as-written answer not widened by folding; a spelling with varied white space; pins match the vendored files; a missing file refused (`file_absent`); non-string input from untyped code.

## Contract changes

None. Signatures and doc comments unchanged; `export declare` became bindings.

## Notices taken

None open (`canon notices found/court-citations`: no open notices).

## Decisions (technical, the canon leaves open)

1. Data generated at build time and committed, not generated at run time: the contract needs no build step, and the generated file is reviewable. Tradeoff: 118 KB committed, kept fresh by a test.
2. Only reporters-db's `reporters.json` and `LICENSE` are vendored: courts-db and `regexes.json` serve nothing the contract offers. Tradeoff: courts and patterns come back as files and an additive contract item when judgments needs a court named.
3. The lookups are built at module evaluation and frozen, instead of the old lazy parse: no mutable module state. Tradeoff: a few milliseconds at import in every isolate that imports the package.
4. The recognizer looks a spelling up as written, then with white space folded only (as the old recognizer did), not with periods folded as `reporterFor` does: "5 A 10" must not read as Atlantic Reporter. Tradeoff: a spelling differing from every held one by a period alone is not read (the data itself holds many period-less variants, such as "F 3d" and "F Supp").
5. Ambiguity is by distinct reporter: a spelling standing for several editions of one reporter is read as that reporter (the citation names the reporter, not the edition).
6. `undetermined.why` lists `unrecognized` before `ambiguous`; both lists are always present when `undetermined` is.
7. Non-string input (from untyped callers) gives `{ citations: [] }` and `null`, never a throw.

## Questions

None raised. `q7x7ndywz` (may a foundation memoize) stays open; this package needs no memo.
