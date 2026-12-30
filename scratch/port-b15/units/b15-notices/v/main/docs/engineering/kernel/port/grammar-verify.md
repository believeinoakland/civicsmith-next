# kernel/grammar: blind verification

Verified against the canon entries the package implements and those its contract cites (s4hrd8, bvdff6, nhj8th, 067m39, 0c3kz4, 9d70sm with fk120b, ytmtxf, mdr5yf, y3v11t, 04ms2j, a7ncz0, mcxve1, 8hnf6q, vp9bes), `contract.ts`, the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn, and the old `record-grammar` module (mode RESHAPE).

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-grammar` passes (57 tests); `pnpm biome check packages/kernel/grammar` is clean.

Probed and found sound: SHA-256 against `node:crypto` on every length 0 to 699 with random chunk splits and snapshots taken up at random, lone surrogates, a 105 MiB stream; canonical JSON key order by code unit, lone-surrogate keys, `-0`; instants at leap days (2024, 2100, 2400, 0000), invalid dates, 20,000 random instants against `Date`, `NaN` and year 10000 throwing; slugs of 1 and 7 words (read accepted, new refused); legacy sequential cores on opaque kinds; `__proto__`, `constructor`, `hasOwnProperty` as keys in fields, maps and elements; aliased and buried core fields; 80,000 random strings written in every place and read back. Nothing brought that the contract excludes (no machine identity, grades, labels, type lists, old ids, old comments or `TODO`). Citations carry the canon's current titles.

## Findings

### V1 (defect) Inline lists inside a map or a list element, which old documents carry, are read as text

- Where: `packages/kernel/grammar/src/front-matter.ts:195`, `:210`, `:213`, `:215` (map and element values go through `parseScalar`, which has no inline list); `contract.ts:345` (`FrontMatterMap` holds scalars only); `test/front-matter.test.ts:169` asserts the narrowing.
- What: the old parser read `[a, b]` as a list wherever a value stood: in a map (`  coordinates: [scope, time_or_occasion]`) and in a list element (`    citations: []`). Old modules wrote exactly these lines into bundles' front matter (`inquiry/contradiction.mjs` `resolutionLines`, `inquiry/index.mjs` `  into: [...]`, `intent/doc.mjs` `  required_stages: [...]`, findings' `    citations: []`). The new reader returns the strings `"[scope, time_or_occasion]"` and `"[]"`, with no finding.
- Evidence: `readDocument("---\nresolution:\n  kind: \"dissolved\"\n  coordinates: [scope, time_or_occasion]\nfindings:\n  - id: X\n    citations: []\n---\n")` gives `{"resolution":{"kind":"dissolved","coordinates":"[scope, time_or_occasion]"},"findings":[{"id":"X","citations":"[]"}]}` and no findings.
- Breaks: the RESHAPE mode (keep behaviour); a7ncz0 and y3v11t's direction that what is already written is read as written; 0c3kz4 (the per-type extension is front matter). The contract's value shape is narrower than the record already written, so the contract is wrong: it needs a contract notice widening `FrontMatterMap`'s values (and so `FrontMatterValue`) to a scalar or an inline list of scalars, with reading and writing to match, rather than a silent change in `src/`.

### V2 (defect) A body with CRLF line endings does not read back as written

- Where: `src/front-matter.ts:121` and `:229` (lines split on `\r?\n`, the body rejoined with `\n`); `src/front-matter.ts:306` (`writeDocument` writes the body unchanged); promise at `contract.ts:417-427`.
- What: `writeDocument` promises "`readDocument` reads the text back to the same fields and body", and `readDocument` promises "the body after the closing fence". A body holding `\r\n` comes back with `\n`, so the body read is not the bytes of the document and the round trip fails. `sectionOf` handles `\r\n` (`src/headings.ts:273`), which a body from `readDocument` can never hold.
- Evidence: `readDocument(writeDocument(core, "a\r\nb")).body === "a\nb"`.
- Breaks: the `writeDocument` and `readDocument` promises in `contract.ts`. Either the body is cut from the original text after the closing fence's line ending (keeping its bytes), or `writeDocument` refuses a body with `\r` as a defect and the contract says so. No test covers a CRLF body through `writeDocument`.

### V3 (defect) `-0` is written as `0`, so it does not read back the same

- Where: `src/front-matter.ts:252` (`String(-0)` is `"0"`, and `readsBack` compares with `===`, under which `0 === -0`).
- What: a field holding `-0` is written `0` and read back as `0`. `readDocument` reads `-0` as `-0` (`parseInt("-0")`), so writing `-0` would round-trip.
- Evidence: `deepStrictEqual(readDocument(writeDocument({...core, x: -0}, "")).fields, {...core, x: -0})` fails; the same in a map.
- Breaks: the `writeDocument` round-trip promise (`contract.ts:420-421`). Fix: compare with `Object.is` in `readsBack` and write `-0` for negative zero, or throw for it as a value the layout cannot carry. Untested.

### V4 (gap) A core field's key under a map is taken as a map member, with no finding, though the contract says it is read as top-level

- Where: `src/front-matter.ts:207-213`; the promise at `contract.ts:365-367` (`KeyBuried`: "A core field's key, or a known alias's, is indented under another field; it is read as top-level") and `:412-417`.
- What: `produced_by:\n  mode: m\n  title: t` puts `title` inside `produced_by` and reports nothing for it; `references:\n  title: t` turns `references` into a map. Only `core_field_missing` for `title` follows (not repairable), and if `title` also appears at the first column the buried one is silent. This matches the old parser, and a core name inside a list element (`id`, `type`) must stay legitimate; but the contract's wording promises more than the code does. `test/front-matter.test.ts:221` asserts the code's behaviour.
- Evidence: `readDocument("---\nproduced_by:\n  mode: m\n  title: t\n---\n")` gives `{"produced_by":{"mode":"m","title":"t"}}` and no finding but `core_field_missing`.
- Breaks: the `KeyBuried` doc comment in `contract.ts` against nhj8th. Either the contract's wording is narrowed to "where the grammar has no place for it" (a contract notice, since users read it), or a core or alias key directly under a map field is reported as `key_buried`.

### V5 (gap) A buried core field with no value is recovered as an empty string, and its items go to the preceding list

- Where: `src/front-matter.ts:216-219`.
- What: `a:\n  - x\n   references:\n  - y` gives `{a: ["x", "y"], references: ""}`: the buried field's list item is absorbed into `a`, the exact failure nhj8th names, and `references` is recovered with a value of the wrong shape. The contract promises the field "is recovered for the checks that follow".
- Evidence: the input above; findings are `key_buried` only.
- Breaks: the `readDocument` promise (`contract.ts:412-417`) and nhj8th. A buried key with no value could open a block under its canonical name, as a first-column key does. Untested.

### V6 (gap) Canonical JSON writes invalid JSON for an array hole or an `undefined` member, which the old module guarded

- Where: `src/json.ts:240-245`.
- What: `canonicalJson([1, , 3])` gives `[1,,3]` and `canonicalJson({a: undefined})` gives `{"a":undefined}`. The old `json.mjs` wrote `null` in an array and left the member out of an object, "so the answer is always JSON". The compiler stops a typed caller from passing either (with `exactOptionalPropertyTypes`), so this is reached only through a cast; but the contract promises canonical text of a JSON value, and the text is what a digest is taken over.
- Breaks: RESHAPE (behaviour dropped) and the `canonicalJson` promise (`contract.ts:66-70`). Low severity.

### V7 (gap) An annotation id already written with an impossible date stamp is now refused

- Where: `src/ids.ts:122`.
- What: the old `ANN_ID_RE` read any `\d{8}T\d{6}Z`; `parseAnnotationId` now refuses a stamp that names no real moment (`20260230T120000Z`). y3v11t and a7ncz0 say an id already written is never refused for how it was written. Such ids are unlikely, since they were minted from a clock, but the narrowing is a choice the porter should state or drop. `test/ids.test.ts:198-199` asserts it.
- Breaks: y3v11t (low severity).

### V8 (gap) Tests do not cover V2, V3 or V5

- Where: `test/front-matter.test.ts`.
- What: the round-trip test (`:382-421`) has no body with `\r\n` and no `-0`; no test feeds a buried core field that has no value. Each is a contract promise (sb2bzx 2nzkzj: a test proves a promise its contract makes).
