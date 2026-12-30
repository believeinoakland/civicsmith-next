# `slice/seal-format`: the verification

22 December 2026, on `b1748f3`. Judged against the canon entries, `contract.ts`, the contracts of `kernel/grammar` and `found/signatures`, and the four standards groups. The package's tests were not run; only new probes were. The verifier was to be blind but opened `seal-format-port.md`, which gives the builder's reasons, before finishing; no finding rests on it.

No case was found of two weeks giving one seal, of an opening agreeing with a seal it was not made under, or of an opening telling what stays closed.

Paths are from `packages/slice/seal-format/`.

## Findings

### V1 (gap): a token older than the week it seals is no fault, and nothing says so
`src/check.ts:26-38`, `:41-52`; `contract.ts:191-199` (`checkOpening`); `src/specification.ts:146-170`.
A list for a week cannot be made before the week ends, yet `checkOpening` never compares the instant with `weekSpan(week).until`, and neither its doc comment, which lists what it does not judge, nor the specification's steps mention it.
Evidence: the opening of `2026-W51` (ends 2026-12-21) under a token over its true statement stating `2020-01-01T00:00:00Z`, and under one stating `2026-12-16T00:00:00Z`, inside the week: `checkOpening` returns `[]` for both. No test shows either.
Breaks: `t3ek38` (the timestamp is on a summary of that week's work); the specification's own line 14 ("When a week has ended"); `checkOpening`'s list of what it does not judge. Either a fault code, or the limit stated in the contract and in the specification, with a step to compare them. Which one is a contract decision.

### V2 (gap): the specification leaves out forms that `readOpening` refuses by
`src/specification.ts:42-89`; `src/opening.ts:86-136`; `contract.ts:156-160`.
A program built from the published text accepts files this package refuses. The text says nothing of:
- the form of an id: `record` is only "the id of a thing", and `DOC-26-1`, `DOC-2026-1` and `doc-2026-0001-x` are each refused at `work[0].record`; nor that `case` begins `CASE-`;
- the two forms of `states`: only the one with milliseconds is shown, and `2026-12-22T07:35:28Z` is accepted;
- the greatest `edition`, `part` and `parts`: 2^53 is refused;
- the one spelling of base64: unused bits zero (`TR==` is refused).

Breaks: the contract ("states every field ... and each step by which anyone checks"); `wznj1g`, `tb4xce`. It is cheap now and not later: the text is never edited once published.

### V3 (gap): any id of any kind passes as the project's, a named one included
`src/opening.ts:91-97`, `:129`; `contract.ts:71-73`.
The contract says "the project's opaque id". `project.project` is read by `id()` with no prefix or form.
Evidence: `PROJ-2026-0001-secret-merger`, `DOC-2026-0001-secret-merger` and `CASE-2026-0001-a-b` are each read as a project. `kernel/authority/src/tables.ts:43` declares the kind as `PROJ`, opaque, without a slug. The only test of the field is an empty text (`test/opening.test.ts:143`).
Breaks: the contract's "opaque id"; `a7ncz0` (projects' ids are opaque). The form needs only `declareIdKind("PROJ", "opaque", null, false)` from the grammar.

### V4 (defect, small): a text that is not canonical JSON gets a path when it nests deep
`src/opening.ts:192-194`; `contract.ts:165-169`.
The canonical comparison is skipped when a value nests deeper than an opening, so whether a path is given depends on the depth.
Evidence: the valid text with a space put before `"edition"` and its value nested 50 deep gives `{code: "opening_malformed", at: "edition"}`; the same space with `"edition":0` gives no `at`.
Breaks: `OpeningMalformed` ("absent where the text as a whole is not: ... or not canonical JSON"). No test has a text both spaced and deep. Fix the code, or state the exception in the contract.

### V5 (defect, small): the path is not always that of the first field at fault
`src/opening.ts:193`, `:139-151`, `:71-72`; `contract.ts:165-169`.
`part` above `parts`, a repeated line and a repeated place are looked for only after every field's form, and a stray field only after its object's own.
Evidence: `part: 2, parts: 1` with a malformed `root` gives `at: "root"`, though `part` stands first; a third line repeating the first, with a malformed `root`, also gives `root`; so does a stray `aaa`.
Breaks: `OpeningMalformed` ("the path of the first field that is not as `Opening` has it", which counts those cases as such). Each test alters one field only, so none shows the order. Fix the order, or define "first" in the contract.

### V6 (gap, small): an opening within every stated limit can be over `OPENING_BYTES`
`src/format.ts:10`; `src/opening.ts:23-48`; `contract.ts:113-114`.
The contract says `OPENING_LINES` and the longest token stay within 512 KiB. An id's length is bounded by nothing, and `writeOpening` writes what `readOpening` then refuses.
Evidence: 100 lines and a token of 65,536 bytes, each record id made by the grammar's own `composeId` with six words of 500 letters, give 566,988 bytes, refused as `opening_malformed` with no path. The test of the largest opening (`test/opening.test.ts:50-59`) uses short ids.
Breaks: `OPENING_BYTES`'s promise. Real ids are far shorter, so saying that the sealer splits by bytes too is enough.

### V7 (standard): `writeOpening`'s contract item lacks the citation its code has
`contract.ts:151-152`; `src/opening.ts:21-23`.
The code cites `md8pv8` for writing named fields only. The contract item neither cites it nor promises that whatever else a value carries is left out, though a test proves it (`test/opening.test.ts:38-48`) and `slice/network` could rely on it.
Breaks: `xh1y8s` (an item that serves an entry carries that entry's citation, and its doc comment its promise).

## Probed, with nothing found

- Every week from `0000-W01` to `9999-W51` (521,774): each has one name, no two share one, spans meet, and of all names `0000-W00` to `9999-W99` exactly those are read.
- Each digest and salt in an opening, changed at its first and last character, and each of the 24 bits of the project's place: always a fault.
- Each byte of the real token changed: nothing throws. 792 of 927 changes give no fault, as they fall outside the imprint and the instant, and the contract leaves the signature to ordinary tools.
- The specification's `openssl base64 -d -A` on a 65,128-byte token, and `-attime` on both sides of the certificate's end: as the text says.
- Workers safety: no mutable module state, no promise, no clock, no randomness. No old id, old comment, TODO or SQL.
