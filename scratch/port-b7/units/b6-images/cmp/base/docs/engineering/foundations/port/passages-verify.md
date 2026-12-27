# found/passages: blind verification

Verified against the canon entries the package implements (fptxxv and its nine: fgppdq, ca9j12, 0cqtb8, 3sz03j,
w2kx0b, 3nfd2b, xhmky6, azfgsa, a49v27), the entries cited in `contract.ts` and `src/` (twyb3n, t6wzfm, wz9xm7, 1p1nf9,
7fk8vj, 5fyehr, fq1zhh, g89895, xcb82e, sqnf2v, z0gcss, 7vq4xv, 6dcx6m), `contract.ts`, the contracts of
`found/jurisdictions` and `found/civil-time`, both real profiles (`oakland-alameda`, `test-port-ellery`), and the
standards groups 8d8r8x, t0er24, sb2bzx and emxdxn. Branch `claude/found-passages` at 2fb0889.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-passages` passes (44 tasks, including
`substrate/contracts`); `pnpm exec biome check packages/found/passages` is clean (17 files); `canon notices` lists none
open. `canon stale --local` could not run here (tools/canon needs `npm ci`). The probes are in
/tmp/claude-0/s/888444826576/scratchpad/passages (p1.ts to p4.ts, run with `node --no-warnings`; p3.ts adds an
`instrument_key` to a copy of the Oakland profile, since that profile states none).

Severities: **defect** means behaviour breaks a canon entry or a contract promise. **gap** means something is
untested, weakly guarded, or the contract itself is inconsistent. **standard** means a departure from the coding,
commenting, test or words-as-codes standards.

Workers safety: nothing found. There is no module-level mutable state (the `Judge` and `Refused` instances are made
per call; the module regexes have no `g` or `y` flag; profile patterns are compiled fresh on each call), nothing is
async, and nothing reads a clock or randomness. Nothing found from the old code either: no old ids, no `TODO`, no SQL.

## Findings

### V1 (defect): the instrument's number is taken from anywhere in the citation, not from what the source matched
- Where: `packages/found/passages/src/instrument.ts:54` (`pattern(sections, true)?.exec(citation)`).
- What: when the matched source names a code with a section-number pattern, that pattern runs over the whole
  citation text, not over the matched citation. A citation that mentions any other number of that shape takes the
  other number as this instrument's.
- Evidence (p3.ts, test profile): `instrumentKey(ellery, "PEBL § 12 as amended by MCBC 2024-7")` gives
  `/eli/xx-port-ellery/selectboard/2024-7`; `"PEBL § 12, see 2019-4"` gives `/selectboard/2019-4`. Both should be
  `/selectboard/12`. The old code did the same. No test covers it.
- Breaks: 0cqtb8 (the instrument's own number as the citation states it); contract `instrumentKey` (contract.ts:451).

### V2 (defect): the key leaves out the series, so different instruments from one issuer share a key
- Where: `packages/found/passages/src/instrument.ts:85` (the key is `/eli/<jurisdiction>/<source.key>/<number>`), and
  the contract shape in `contract.ts:415`.
- What: several series in one profile share an issuer `key`. The series' own `key` (`bp`, `ar`, `dgo`, `so`, `tb`)
  is profile data, but it is not part of the key, so two works with the same number get one key.
- Evidence (p3.ts, Oakland copy): `"BP 5145.3"` (a Board Policy) and an `"AR 5145.3"` (an Administrative Regulation)
  would both be `/eli/us-ca-oakland/ousd/5145.3`, and `BP 5145.3` and `AR 5145` both come under `/ousd/`. Under
  `/opd/` there are three series (DGO, Special Order, Training Bulletin), and nothing keeps their numbers apart. By
  3nfd2b, two works that share a key would read as versions of one instrument. Untested.
- Breaks: w2kx0b (one work), 3nfd2b. The contract's three-segment shape is what forces this, so the fix needs a
  question to architecture (rdrym3 holds a policy by "its series with issuer and number").

### V3 (defect): a code-and-section reference makes keys outside the key's shape, and different from the citation route
- Where: `packages/found/passages/src/instrument.ts:117-121`.
- What: the section is used after removing spaces and lower-casing, and nothing else. It is not checked against the
  code's section pattern, and portion markers are not dropped. So one instrument gets a different key depending on
  how it is referenced, and a `/` makes a key with four segments.
- Evidence (p3.ts): `{ code: "pebl", section: "12/3" }` gives `/eli/xx-port-ellery/selectboard/12/3`;
  `{ code: "pebl", section: "§ 12 (a)" }` gives `/selectboard/§12(a)`. The citation `"PEBL § 12(a)"` gives
  `/selectboard/12`. Untested: the only code_section tests use clean sections.
- Breaks: contract `InstrumentKey` (contract.ts:415: `/eli/<jurisdiction>/<issuer>/<number>`, the number "as the
  citation states it"; anything after the series number names a portion, contract.ts:453); 3nfd2b.

### V4 (gap): a series number is not put in the profile's normal form, so one instrument gets several keys
- Where: `packages/found/passages/src/instrument.ts:46-49`.
- What: the profiles give a series a `normal` form (for example unpadding a group, or joining groups with `-`), but
  the key uses the raw `number` group with only spaces removed.
- Evidence (p3.ts): `"HSO 3/04"` gives `.../harbour-master/3-04` but `"HSO 03/04"` gives `.../03-04`; `"TB III-O"`
  gives `.../opd/iii-o` but `"TB III O"` gives `.../opd/iiio`; `"DGO K-3.1"` and `"DGO K-03.1"` give two keys. The
  versions of one instrument then do not share a key.
- Breaks: 3nfd2b in effect. 0cqtb8's "as the citation states it" may be read either way, so raise a question to
  architecture on whether the key takes the profile's normal form.

### V5 (defect): the contract's types allow extents that the grammar refuses, and such an extent is then unreadable
- Where: `contract.ts:147-156` (`EnvelopeExtent.part: string | null`, `name`, `n: number | null`), `contract.ts:132-138`
  (`ImageExtent` with `part` and `page` both optional); `src/extent.ts:339` (part is required), `:344` (`n` is
  required), `:323-328` (exactly one of part or page).
- What: a value that is a well-typed `Extent` can fail `readExtent`. After that, `extentRelation` calls it
  `unreadable`, `extentCovers` (even from the whole document) is false, and `checkExtentBounds` refuses it as
  `extent_outside` on `kind`. The contract's own doc for the envelope says a core property has no anchor and leaves the
  part nullable.
- Evidence (p4.ts): `{ kind: "envelope", item: "core-property", part: null, at: null, name: "title", n: null }` gives
  `readExtent` → `part`/`missing`; `extentRelation(e, e)` → `"unreadable"`; `extentCovers(document, e)` → false;
  `checkExtentBounds` → `extent_outside` on `kind`. An `ImageExtent` with both `part` and `page` relates to itself as
  `"unreadable"`.
- Breaks: contract `canonicalExtent`/`extentRelation` (one grammar for every typed extent, azfgsa); z4kz1j (the type
  should be the checked shape). Either narrow the types or accept these values.

### V6 (gap): an extent the grammar cannot read is refused by the bounds check as "outside its document"
- Where: `src/bounds.ts:63-66`, `:212`, `:221-223`.
- What: `ExtentBounds` has no code for an unreadable extent, so the implementation returns `extent_outside` with
  `field: "kind"`. That code means outside the document, with a figure (5fyehr). The catch-all also turns any defect
  inside `place` into this refusal, which hides it.
- Evidence (p4.ts): `{ kind: "document", ref: "" }` gives `extent_outside`, `field: "kind"`, `value: "document"`. So
  does the envelope in V5, and so does any thrown error.
- Breaks: 5fyehr (the wrong refusal); 19f91f (an exception means a defect and is not to be turned into a refusal);
  xh1y8s (the contract should list the refusal, for example `ExtentUnreadable`, in `ExtentBounds`).

### V7 (defect): bounds that are never checked are reported as `inside`, not as undetermined
- Where: `src/bounds.ts:185-186` (a part outside the body: only its part is checked, never its element);
  `:122-129`, `:166-169`, `:170-178`, `:148-165` (a `run` on a page, paragraph, shape or range is never checked).
- What: the record holds no list of a part's elements and no count of a unit's runs. The check still answers
  `{ within: "inside" }`, where it should state the level and `not_held`, as it does for a table's cell
  (`table_grid`) and an envelope item (`envelope_items`).
- Evidence (p4.ts): `{ kind: "doc-part", part: "p", element: "nonexistent" }` with `parts: ["p"]` gives `inside`;
  `{ kind: "doc-para", para: 0, run: 9999 }` with `paragraphs: 1` gives `inside`. The test at
  `test/bounds.test.ts:62` asserts `inside` for a part outside the body.
- Breaks: g89895 (a bound that cannot be checked is admitted and says so in one fixed shape); xcb82e.

### V8 (defect): a page missing from `pageImages` is read as painting no image, so an absent fact counts as zero
- Where: `src/bounds.ts:142-146` (`facts.pageImages.get(index) ?? []`).
- What: if the map is held but has no entry for the page, the image is refused with `extent_no_image_painted`. A
  missing entry in `pageBoxes` (`:125-126`) and in `shapes` (`:174-175`) reads as undetermined. `DocumentFacts`
  (contract.ts:294-308) does not say a missing key means none.
- Evidence (p4.ts): `{ kind: "image", page: 1 }` with `pageImages` holding only page 0 gives
  `extent_no_image_painted`, page 1. A slide missing from `shapes` gives `shape_list`/`not_held`, and a page missing
  from `pageBoxes` gives `page_box`/`not_held`.
- Breaks: xcb82e (a count the record does not hold is never read as zero); g89895. At the least, the contract must
  state the rule for missing keys.

### V9 (defect): an envelope item's anchor is not judged against the kind of document
- Where: `src/bounds.ts:81-92` (`misfit` judges only the top-level kind), `:187-191`.
- What: an anchor that is a slide's shape in a word-processing document, or a paragraph in a presentation, is checked
  against counts as if it fitted the document. It is never refused as `extent_wrong_container`, although the code
  itself treats the anchor as an address (test name at `test/bounds.test.ts:210`).
- Evidence (p2.ts): a comment anchored at `{ kind: "slide-shape", slide: 1 }` with `container: "word-processing"`
  gives `undetermined`/`slide_count`. A speaker note anchored at a `doc-para` in a presentation with `paragraphs: 0`
  is refused as `extent_outside` `at.para` with figure 0, not as the wrong kind. Untested.
- Breaks: contract `ExtentWrongContainer` (contract.ts:345-354); t6wzfm by analogy (an address the document's bytes
  do not hold).

### V10 (gap): the contract promises "two extents that mean one passage give one form", but one cell and a one-cell range give two
- Where: `contract.ts:245-250`; `src/extent.ts:131-134`.
- What: `extentRelation` calls a sheet cell `B3` and a range `B3` the `same`, but their canonical forms differ, so the
  same passage gets two content addresses. The byte-for-byte promise about the old form may require this. If it does,
  the contract's wording is what has to change.
- Evidence (p4.ts): `{"cell":"B3","kind":"sheet-cell","sheet":"S"}` and
  `{"kind":"sheet-range","range":"B3:B3","sheet":"S"}`; p1.ts: `extentRelation` gives `"same"`.
- Breaks: contract `canonicalExtent` (contract.ts:245-249), which contradicts itself.

### V11 (gap): a passage that two held passages cover together is not "within" the held text
- Where: `src/relation.ts:113-115`.
- What: `passageWithin` asks whether one held passage covers the passage. A quote that runs across two adjacent held
  passages is refused, although it is part of the held text.
- Evidence (p4.ts): held text `S!A1:A5` and `S!A6:A10`; the passage `S!A3:A8` gives false. `checkPortion` then
  refuses it with `portion_not_in_text`.
- Breaks: fgppdq (the passage must be part of the norm's held text) in this case. At least the contract's doc
  ("lies within one of them") should say that this is the rule chosen.

### V12 (gap): tests are missing or weak where the defects above are
- Where: `test/instrument.test.ts`, `test/bounds.test.ts`, `test/grammar.test.ts`, `test/portion.test.ts`.
- What: no test covers:
  - a citation with a second number (V1);
  - a series key shared between sources (V2);
  - a code-and-section reference with markers or a separator, or a source that has no key (V3; the only failing
    code-and-section case is an unknown code);
  - a padded or spaced series number (V4);
  - typed extents that do not read (V5);
  - an anchor of the wrong kind (V9);
  - a page missing from `pageImages` (V8);
  - a part's element or a run index against its document (V7).

  `test/instrument.test.ts:170` builds the version's period as `{ from: null, to: null }` through
  `as unknown as Version["period"]`, which is not a `Validity` (`{ valid: { from, to } }`), so the cast hides a wrong
  shape. `test/portion.test.ts:21` asserts `portionPathMax === 200`, which the type `200` already proves.
- Breaks: 2nzkzj (a test proves what nothing else proves; the compiler proves the constant); gjgwft (fixtures complete
  at module level); z4kz1j (no casts around shapes from another contract).

### V13 (standard): comments, a test name and CLAUDE.md carry history and process
- Where: `contract.ts:248` ("byte for byte the old canonical form"); `test/grammar.test.ts:196` (test name "the old
  canonical form"); `CLAUDE.md:3` ("canonical forms the old code wrote"); `CLAUDE.md:26` ("harvest map §6 item 85").
- What: the reason for the fixed form is technical (imported content addresses must not move) and can be stated that
  way. "The old code" and a harvest-map item number are history and process.
- Breaks: 253mer.

### V14 (standard): a comment restates the canon entry cited right below it
- Where: `src/bounds.ts:158-159`.
- What: "The grid the format can hold bounds a cell, never the range the capture used: an empty cell exists." is
  7fk8vj's text, placed directly above the citation of 7fk8vj.
- Breaks: 7e3qd3.

### V15 (standard): refusals inside the grammar travel as thrown exceptions
- Where: `src/extent.ts:197-207`, `:212-245`, `:383-390`.
- What: a field's refusal is thrown as `Refused` and caught in `readExtent`. It never leaves the module, but the
  standard says a refusal is a code and never an exception, and that an exception means a defect. The same
  `try`/`catch` also turns real defects into `extent_unreadable`.
- Breaks: 19f91f (in spirit).

## substrate/contracts

`src/passages.ts` now imports `readExtent`, `passageWithin`, `parsePortionPath` and `instrumentKey` from
`found/passages`. It keeps `documentId` and `unpublishedAtSource`, which reads `standard_sources` itself to find the
source by the name `instrumentKey` returns. Its CLAUDE.md line is updated. Its tests pass in the filtered run. Contract
items contracts needed that passages lacks: none required. Two notes:
- `heldWithin` casts its `CitedPassage` to `Passage` through `unknown` (`packages/substrate/contracts/src/passages.ts:39-41`).
- `unpublishedAtSource` reads a source's `kind` and `publication` again by name. An `InstrumentKeyNotComposed` that
  carried the matched source's entry, or the publication fact, would remove that second lookup.
