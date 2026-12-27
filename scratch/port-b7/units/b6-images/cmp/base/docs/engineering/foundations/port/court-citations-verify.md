# found/court-citations: blind verification

Verified against canon 4yvjhf and px0x2z (with its rules dnz3wt, z24sfy), `contract.ts`, the dependent contract
`packages/substrate/judgments/contract.ts` (its use of `CourtCitation`), and the standards groups 8d8r8x, t0er24,
sb2bzx and emxdxn. Probes were run as small scripts in the session scratchpad against `contract.ts`.

## Checks

- `pnpm turbo run typecheck test --filter=@civicsmith/found-court-citations... --force`: 2 tasks pass, 24 tests pass.
- `pnpm exec biome check packages/found/court-citations`: clean (17 files).
- `node generate/reporters.ts --check`: exit 0; the committed data is a byte-identical regeneration.
- Grep for old ids, `TODO`/`FIXME`/`XXX`, process text and SQL in contract, src, test and generate: none.

## Findings

### V1 (defect): different series of one reporter come back as the same citation

`src/citations.ts:35` and `:89`. `reportersOf` keeps only each entry's reporters-db group key (`x.reporter`), and the
citation's `reporter` is that key, so the edition is thrown away. Probe: `123 F. 456`, `123 F.2d 456` and `123 F.3d 456`
all read as `{volume: 123, reporter: "F.", page: 456}`. The same happens for A./A.2d/A.3d, So./So. 2d, P./P.2d,
Cal./Cal. 4th, and others. These are different cases. `substrate/judgments` matches on exactly (volume, reporter,
page) (`ReporterCitation`, contract.ts:128, and `CitationVerdict`), so a capture that states `123 F.2d 456` would
"verify" a text's `123 F. 456`. That breaks dnz3wt: a citation is verified only when a held capture states *that*
citation. The contract asks for "the reporter's standard abbreviation". For a series, the standard abbreviation is the
edition's (`F.2d`), and reporterFor already returns it. Fix: put the edition in the citation. That means either
`reporter` is the edition or the citation gets a field for it, and the contract's doc comment should say which.
Source broken: dnz3wt; the CourtCitation promise that the citation names its reporter.

### V2 (gap): a reporter written without periods is neither read nor listed

`src/citations.ts:35` (spaces folded, periods not) with `:16-18` (`looksLikeReporter` needs a period or all
capitals). Probe: `In 1 Cal 4th 2 here`, `1 So 2d 3`, `1 Wash 2d 3`, `1 Cal App 4th 2`, `1 Mass 2` return
`{citations: []}` with no `undetermined`. Yet `reporterFor` answers each of those spellings (Cal. 4th, So. 2d,
Wash. 2d, Cal. App. 4th, Mass.). So the two contract items disagree about the same spelling. A plain empty reading
also tells the caller there is nothing unread ("finding none says nothing … when a run was unrecognized" implies that
finding none with nothing unrecognized is complete). A citation is lost without any sign of it. Source broken: the
recognizeCourtCitations promise (contract.ts:79-84) read with reporterFor's (contract.ts:38-41).

### V3 (gap): short forms vanish without trace

`src/citations.ts:15-17`. `Roe, 410 U.S. at 115` and `see 410 U.S., at 115` return a plain empty reading, with no
unrecognized run. Short forms are common in court material. Judgments reports `unread` runs from this package's
`unrecognized`, so a short form is neither verified nor marked unread. Either list such runs as unrecognized, or have
the contract say that short forms and `Id.` are outside what is read. Source: contract.ts:79-84 (completeness of a
reading with no `undetermined`); z24sfy (every citation in output that does not resolve is labelled).

### V4 (defect, low): an unrecognized run that ends on the next citation's volume is dropped

`src/citations.ts:104-106`. Probe: `12 Zz. 5 U.S. 6` reads `5 U.S. 6` and returns no `undetermined`. The shape
`12 Zz. 5` overlaps the found citation only at `5`, and the overlap test throws it away. The contract and the file's
header comment (`src/citations.ts:2-3`, "never dropped") promise the run is listed. Source: CitationsUndetermined
`unrecognized` (contract.ts:58-59).

### V5 (defect, low): a pin page is lost when a capitalized word follows it

`src/citations.ts:12`. `(?!\s+\p{Lu})` rejects every pin followed by a capitalized word, not only one that starts a
next citation. Probe: `347 U.S. 483, 495 The Court held` and `1 U.S. 2, 3 And 4` give no pin. The guard could ask
whether a citation actually starts at that number (the volume scan already finds that). Source: CourtCitation `pin`
("the pin page when one follows", contract.ts:44-45).

### V6 (gap, low): a pin range is cut to its first page and the span stops inside it

`src/citations.ts:12`. `410 U.S. 113, 115-16` gives pin 115 and `end` before `-16`, so a caller replacing the span
leaves `-16` in the text. The contract does not say how a range is read. It should, or the span should cover the range.
Source: contract.ts:44-52 (pin, start/end).

### V7 (gap): the package holds no court data, though its canon entry says reporter and court data

`contract.ts:1-4`, `vendor/pins.json`. Canon 4yvjhf: "`found/court-citations`: reporter and court data … Vendored
reporter and court data." The old module vendored courts-db 0.10.27 next to reporters-db, with `courtsNamed`. The
merged contract and this package carry reporters-db only. The code matches the merged contract. This is about the
canon and the contract disagreeing: either the entry should drop "court data", or courts-db should come back as a
contract item. That decision is the coordinator's. Source: 4yvjhf.

### V8 (gap): tests miss the cases above

`test/citations.test.ts`. There is no test that two series of one reporter (F. and F.2d) give distinct citations,
which would have caught V1. There is none for a reporter written without periods (V2), none for short forms or the
contract's line on them (V3), none for a pin range (V6), and none for a pin followed by ordinary capitalized prose
(V5). The pin guard is tested only for the case it was written for (line 50). Source: sb2bzx 2nzkzj (a test proves a
contract promise); the promises at contract.ts:44-52 and 79-84.

### V9 (standard): one test checks a data file's format, not a promise

`test/data.test.ts:80-90`. The test "the pins name the vendored files' own digests and the wheel they came from"
checks the digests, which the generator already refuses on (tested at lines 64-78) and which `dataSources` re-checks
at lines 33-38. It also checks the wheel URL's and digest's text shape, which no contract item exposes. Source:
2nzkzj (a test proves something nothing else proves; not a package's private workings).

### V10 (standard, nit): a module-level global expression next to a comment that says such expressions are made per call

`src/citations.ts:15-17` against `:41-43`. `shape` is a module-level `/g` expression. It is safe only because
`matchAll` copies it. The comment at line 41 gives the reason the other two are built per call, and that reason
applies to `shape` as well. A later `shape.exec` or `shape.test` would carry `lastIndex` between requests. Build it per
call like the others, or say why it is safe. Source: kr2j97 (no mutable module-level state outlives a request).

## Not found

- No clock, randomness, network or storage. The lookups are built once when the module is evaluated and then
  deep-frozen. No promises.
- Non-string input and hostile text never throw (probed with 500 KB adversarial inputs; the worst took 182 ms).
- No old ids, old comments, `TODO`s or SQL. The licence text is carried whole, and the pins and digests match the
  vendored files.
