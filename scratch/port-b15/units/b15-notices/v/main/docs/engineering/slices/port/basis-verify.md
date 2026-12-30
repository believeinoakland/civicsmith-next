# `slice/basis`: blind verification

22 December 2026, on `ce7e5de`. Judged against the canon entries the package cites, `contract.ts`, the contracts of `kernel/grammar` and `found/passages`, and the four standards groups. The package's own tests were not run; every result below is from new probes. Paths are under `packages/slice/basis`.

## Findings

### V1 — defect — `src/method-1.ts:108-120` (used at `:251`)
A circle of findings is missed where it does not close within six findings of the one read, so a leg on it is graded where step 3 says it is undetermined "whichever of them is read". The grade can also be stronger than the finding beneath it.
- Evidence: a ring `r0 -> r1 -> ... -> r0`, where `r1` holds the ring leg in ground `x` and a connection B in ground `y`; `above` rests on `r0`. Connection letters:
  - rings of 2, 3 and 5: `r0` and `above` both undetermined;
  - ring of 6: `r0` undetermined, but `above` reads **B**;
  - rings of 7 and 8: `r0` and `above` both read **B**.
- Breaks: `gradeFinding` step 3 in `contract.ts:713-716`; `656z9m` (never stronger than what lies beneath). No test has a circle longer than two findings.
- The method is permanent once a case is published, so this must be settled before then: find circles over all the facts given, or state the limit in the contract. The first makes an answer depend on whether findings past the bound are given.

### V2 — defect — `src/values.ts:32` (used by `asText` and `src/document.ts:449`)
A text holding U+2028 or U+2029 is accepted and written, and is lost without a word when the document is read. `hasLineBreak` knows only `\r` and `\n`, but the grammar's line patterns (`(.*)`) do not match those two characters, so the whole line is dropped.
- Evidence: a version whose claim is `never<U+2028>voted`, and a ground's statement `a<U+2028>b`, written with `writeQuestionBasis` and `writeDocument`, then read with `readDocument` and `readQuestionBasis`: accepted with `claim: null` and `statement: null`. A leg's `note` goes the same way. The version's composition digest changes with it. In a required field (`applied_1_statement`) the whole basis is refused on the next read.
- Breaks: `contract.ts:372-374` ("reads them back to the same value"; a line break "is a defect and throws"); `tkrc1g`. The grammar shares the cause: its writer should refuse what its reader cannot read (`kernel/grammar/src/front-matter.ts:48-50`), a notice for that package.

### V3 — gap — `src/method-1.ts:50-58`, `:65-69`, `:202`, `:284`; `src/grading.ts:31-41`
Malformed or missing facts are answered with a grade, or throw. TypeScript stops this inside the record, but a stranger's facts come from a file.
- Evidence (one finding, capture axis unless said):
  - one bound with letter `"E"`: graded `E`; with letter `undefined`: graded, with no letter;
  - two bounds, one `"E"`: throws `TypeError`; `independentOf` missing: throws `TypeError`;
  - `sourceWithheld` missing: A, as from a named source;
  - a testimony leg with `credit` missing or not a known level: D, uncorroborated;
  - a leg at C with no `role`, beside one at A: left out in silence, and the answer is A;
  - `kind: "action"`: graded A.
- Breaks: `contract.ts:729` ("Any leg may be missing a fact and none is guessed ... Never throws"); `z4kz1j` if no caller checks first. Either check here, or say in the contract that the facts are checked by the caller, and have `slice/case-document` owe it.

### V4 — gap — `src/targets.ts:37-38`
A content leg takes an id of almost any kind as its document: the check is a list of five prefixes refused (plus the four never-a-leg ones), not of what a document is.
- Evidence: `readLegTarget({kind: "content", document: id, address})` accepts `ENT-2026-0001`, `EVT-2026-0001`, `PROJ-2026-0001` and `IMP-2026-0001`. A money fact (`MNY-2026-a1b2c3d4e5f6a7b8`) is accepted too.
- Breaks: `sxt8qr` ("Nothing else"); `contract.ts:59` (an id is judged by its grammar and its prefix). The prefixes this repository already declares (`ENT`, `REL`, `EVT`, `PAR`, `MNY`, `MSR`, `CTR`, `PROJ`, `LIN`, `NRF` and others) could be refused now, or the owner of the document's id asked for its prefix.

### V5 — gap — `src/targets.ts:45`, `:52-53`, `:95`
What may never be a leg is refused by name only in a content leg's `document`. Elsewhere it is accepted, or refused without its name.
- Evidence: a derived connection with `from` a `HYP-`, `LEAD-`, `THEME-` or `ACTN-` id is accepted, and so is `imported` with one. `{kind: "inquiry", inquiry: "HYP-2026-0001"}` is `leg_malformed` with `never: null`.
- Breaks: `7rr71v` (a chain through a hypothesis is a lead, never a leg); `2swc10` (no leg on a theme); `gy0ky6` (each refused by name).

### V6 — gap — `src/method-1.ts:77-79`
On a leg on a finding from a withheld source, whose own connection is D and the finding's is D, the leg counts only where it is borne out because the source is withheld, yet its reading does not say so.
- Evidence: own connection D, `sourceWithheld`, independent evidence beside it, finding beneath at D: `counted D, loweredBy: []`. No test covers it.
- Breaks: step 2, `contract.ts:708` ("D stands, marked as lowered"); `qbvmsv`.

### V7 — gap — `src/method-1.ts:5`, `:19-20`
Version 1 is to be permanent, but its answers depend on code outside its file that later work will change: `onFinding` (`src/targets.ts`, the leg reader's), `AXES`, and `gradeRank`. A kind added to `onFinding`, or an axis to `AXES`, would change what version 1 answers. `CLAUDE.md` says each version has a file of its own.
- Breaks: `contract.ts:493-494` ("every version ... recomputes as it did"); `zsn27p`. Keep the kinds and axes the version reads in its own file. No comment at `onFinding` or `AXES` warns that a permanent method reads them.

### V8 — gap — `src/versions.ts:62-85`, `:111-124`
A ground that is only renamed is refused as a regrouping where one passage stands in two grounds and the legs' order also changed: the second pass pairs equal passages by place, not by the ground that fits.
- Evidence: origin `T@x, T@y, U@y`; derived version `T@q, U@q, T@p` (the same sets, `y` now `q` and `x` now `p`): `regroup_unattributed`. In the origin's order it is accepted.
- Breaks: `RegroupUnattributed`, `contract.ts:292-295` (only a version that groups its origin's legs differently).

### V9 — gap — `src/falsifier.ts:21-22`
A falsifier the member did state, over two lines, is refused as `falsifier_unaccounted`, whose meaning is "neither stated nor said to be absent".
- Evidence: `readFalsifier({stated: "if A\nor B"})` gives `falsifier_unaccounted`. No test covers it.
- Breaks: `contract.ts:172-174` (the code's own meaning); `dj84ef`. The contract does not say that a falsifier is one line. Fields a falsifier does not have are also dropped in silence (`{stated: "x", acceptedBy: "ana"}` is accepted as `{stated: "x"}`), which the basis's own rows never do.

### V10 — gap — `src/document.ts:365-372`, `:397-418`
Faults of a second version under a name already used are not all found: its origin and its grouping are never judged, and its legs are judged as the first one's.
- Evidence: versions `a` and `a` (the second derived from `gone`): only `version_name_refused`; `version_origin_refused` is not said.
- Breaks: `BasisRefused`, `contract.ts:336` ("the detail is every fault found, never only the first"). Nothing unsound is accepted.

### V11 — standard — `src/method-1.ts:162`
`type Set = readonly LegReading[]` hides the built-in `Set` type in a file that also makes `new Set<string>()` (`:126`). It compiles, but misleads a reader of the file a stranger relies on. A name such as `LegSet` says it.
- Breaks: no rule by its letter; a readability point under the coding standard (`8d8r8x`).

### V12 — gap — `test/support.ts:81-84`
The refusal code a caller switches on, `basis_refused`, is asserted by no test: the helper returns only the faults, and every refusal test goes through it. A changed code would pass.
- Breaks: `readQuestionBasis`'s promise, `BasisRefused` in `contract.ts:336-337`; `2nzkzj` (a contract promise is what a test proves).

## Probed and found sound

- 40,000 random chains without circles: no answer changed when the legs of every finding were put in another order, and no leg on a finding read stronger than that finding.
- An unknown version, and names such as `__proto__`, are refused.
- No state is kept between calls; there is no clock, randomness or promise.
- Every citation's title is current; the comments hold no old ids, `TODO` or SQL.
- Every fault code has a test.
- The withheld source at D is in one function, `fromWithheldSource`.
