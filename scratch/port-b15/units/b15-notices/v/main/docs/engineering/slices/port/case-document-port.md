# `slice/case-document`: the port

22 December 2026, branch `claude/slice-case-document`. Every item of the contract is bound; the package is pure and imports only what its `CLAUDE.md` names. Its 89 tests pass, it type-checks, and Biome is clean. No other package was changed or tested.

## What was done

| File (`src/`) | Holds |
|---|---|
| `words.ts`, `method-text.ts` | The format's fixed words and the grading method's words, one table per version |
| `content.ts`, `visible.ts` | What a case says, section by section, composed once as plain blocks |
| `page.ts`, `edition.ts` | The two forms written from those blocks: the signed text and the HTML page |
| `shape.ts`, `document-shape.ts`, `format.ts` | The facts' form, tied to the types, so a new field does not compile until it is read; the bounds |
| `facts.ts`, `evidence.ts`, `finding.ts` | `chainFacts`, `caseEvidence`, `writeFinding` |
| `stated.ts`, `sentences.ts` | What a sentence states; the check of it |
| `checks.ts` | One function per document check, and the record checks' names |
| `case-file.ts`, `extracted-text.ts`, `digests.ts` | Paths, parts, manifest; passages; the two digests |

The provisional rule for a withheld source at D is in the arithmetic of `slice/basis` alone. Its words are one constant, `WITHHELD_AT_THE_LOWEST` in `method-text.ts`. Both must be settled before the first case is published.

The edition was printed to PDF in Chrome: the identifying notice stands on all 16 pages. Other browsers were not tried.

## Tests

The old modules hold about 320 tests (`case-grammar` 189, `case-checker` 104, `case-catalogue` 18, and those on the method's words and on sentence checks). I triaged them by title and read the account checker's in full; the counts are estimates. Every shape changed, so none was lifted.

- **Kept, by behaviour (about 95):** the sentence check's arms, tampered manifests, paths, part digests, copies in place of originals, the edition's order and self-containment, withheld sources, the lens, the timeline's lanes, passages, undetermined values.
- **Dropped (about 225):** older formats, per-block readers and writers, PROV-O, outcomes, approvals, bias-marked sentences, golden files, member words, the built program, archives and signatures (`tool/case-checker`'s).
- **Now in the suite (89):** `document` 14, `sentences` 14, `checks` 28, `case-file` 12, `edition` 14, `evidence` 7. They cover every refusal code, every document check with a sound twin, and the tests the contract round said the build owes this package.

## Contract changes

No other package imports this one (`grep` over contracts and `src`), so no notice is needed. Planned users are named.

| Item | Change | Reason | Planned users |
|---|---|---|---|
| `FixedLabel`, `FixedWordKey` | about 160 `label.*` words added | the page is promised in the format's fixed words, and most of the words it needs had no key | whoever shows a case |
| `DocumentCheck` | `reference_unlisted` added | nothing judged a contradiction, a person's basis or a timeline item that names something absent | `slice/case-preparation`, `tool/case-checker` |
| `chainFacts` | a standard, occurrence, connection or calculation taken from a withheld source's document is lowered too, and takes its voucher's credit | otherwise such a leg would earn a named source's grade, against `0ntazy` | the same two, `slice/import` |
| `ChainFinding.key` | lower-case words and hyphens, 64 characters | it is a folder in the case file; a free text could leave it | `slice/case-preparation` |
| `CaseMalformed`, `CaseTooLarge`, `writeCaseDocument` | say that a repeated key is malformed, what the detail is, and where the format and facts stand | unstated | `tool/case-checker` |
| `material_unlisted`, `lens_inconsistent` | also a capture listed as another document's, and statements printed with no set adopted | both were passed over | the same |
| `SentenceFactNotCited`, `SentenceContradicted` | say what cannot be told | the promise had no limit and cannot be kept without one | `slice/case-drafts`, filings |

Notices taken: none was open. No citation title was stale.

## Decisions, with tradeoffs

1. **Bounds:** 8 MB for a text, 20,000 files, 32 levels. A Worker has 128 MB, and reading holds the text, its facts and the page written again. *Cost:* a larger case cannot be published.
2. **The first line names the format and the last holds the facts.** Each further line of a case's own text begins with `|`, so no text can imitate a heading. Characters that hide or reverse text are written out.
3. **A field no case has is refused**, never passed over. *Cost:* any added field is a new format.
4. **`writeFinding` is canonical JSON alone.** *Cost:* the signing screen must show the finding in words.
5. **Figures are compared by amount and kind:** `$4.2 million` is `4,200,000 dollars` and not `4.2`; no rounding is accepted. *Cost:* a sentence that rounds must be reworded.
6. **Amounts written in words are checked; small counts in words are not** ("two officials"), nor is a lone capitalized word that opens a sentence. *Cost:* a few unsupported facts pass.
7. **A denial is told where the sentence uses the claim's own words**, in any tense. The old check told fewer. *Cost:* a denial in other words passes.
8. **Two legs share a person's word only where the name is a credited member's or is listed among the case's people**, since a name alone does not say whether it is an office.
9. **The bar is held to the strength the facts give**, not to the one stated.
10. **Each finding is shown once** and legs name it, so the page does not grow with the ways through a chain.
11. **White space alone is not held against a passage**, but it may not begin inside a word.

## For others

- **Refusals a member meets that the canon does not state** (for `SUMMARY.md`): the bounds in 1; a figure rounded from its source; and any sentence that cites a leg cutting against a finding and says it "shows", "supports" or "confirms", without saying that it cuts against (old behaviour).
- `slice/basis`: `gradeFinding` walks the whole chain each time. A hostile case of 4,000 findings in a line takes about 8 seconds to read; an honest one is instant. *Recommend:* an item that grades every finding of a chain in one walk.
- `tool/case-checker` makes the edition again and compares it; `checkManifest` does not judge its digest.

## Questions (technical; none new for Bob)

1. `vby91z`: a document may be listed that no finding rests on, and would then be published. *Recommend:* a check for it, once it is settled whether a timeline source alone is reason enough. Nothing stops it now.
2. `0ntazy`, `qbvmsv`: does the lower letter reach a leg on a standard, a connection or a calculation taken from a withheld source's document? *Recommend:* yes; built so.

## Fixes

22 December 2026, from the blind verification (`case-document-verify.md`). Each finding was checked against the canon and the contract, and each fixed one has a test. 27 findings: 27 fixed, V23 in part. Where this section and those above differ, this one holds: the suites and the two questions above are superseded (`vby91z` is answered by V18, and the hostile chain by V13).

| Finding | Outcome | Why |
|---|---|---|
| V1 | fixed | every character not seen is written out, from a list fixed in the code, since a later Unicode would change the page |
| V2 | fixed | `material_not_presentable` faults a fetched document or an account that travels as a copy |
| V3 | fixed | the same check faults a document carried whole and quoted with no text; the tests' sound case now states one |
| V4 | fixed | `original_carried` and `checkManifest` treat a fingerprint as they do a copy |
| V5 | fixed | `reference_unlisted` faults an input held back for a document not listed, carried whole, or not the input's own |
| V6 | fixed | a passage shows the place its address names, in words, with the free label beside it |
| V7 | fixed | what a first edition states of a change is shown; no check refuses it, since the canon does not |
| V8 | fixed | "Nobody but its writer" is not said where the publisher's readings were counted |
| V9 | fixed | an edition's number is read as that and bears out no amount, share or count |
| V10 | fixed | a time of day is read as a time, so `10:30` and `10:30 a.m.` meet and neither is a count |
| V11 | fixed | a leg on a finding of the case holds that finding's claim |
| V12 | fixed | each cited text and claim is read once and searched by its words; a 1 MB claim under 2,000 sentences is checked in under a second |
| V13 | fixed | `slice/basis` has `gradeChain`, which grades a whole chain in one reading |
| V14 | fixed | `material_unlisted` faults a standard, occurrence or connection held in no document |
| V15 | fixed | such a leg has no letter where a document that holds it is not listed |
| V16 | fixed | `custody_incomplete` faults a blank name, reason, basis, citation or act; `reference_unlisted` a person with no name |
| V17 | fixed | a person named for an act, position, tie or interest must cite something |
| V18 | fixed | new check `evidence_unreached`, by `vby91z` and `md8pv8` |
| V19 | fixed | the words say that D is a capture grade lowered |
| V20 | fixed | rules 2, 3 and 6 say what counts with several members or documents |
| V21 | fixed | the portion of a standard is shown, and the completeness test no longer skips it |
| V22 | fixed | someone listed with no tie is said to be; the time of a tie disclosed is shown too, which had been left out |
| V23 | fixed in part | `writeFinding` takes the format. Rejected for `caseFilePath`, `MANIFEST_PATH` and `partDigest`: none states a format, so none is wrong with one format, and a manifest is found before its format is known. A format that moves a path adds the parameter, and the compiler then finds each user |
| V24 | fixed | a part that holds no file is `part_differs` |
| V25 | fixed | `label.set_by` removed |
| V26 | fixed | the three comments are whole again |
| V27 | fixed | each rule of the method's words is tested against `slice/basis`, and so are fingerprinted inputs and an extent whose label and place differ |

### Contract changes

No contract uses any of these: `slice/case-document` has no user yet, and only it uses `slice/basis`' grading.

| Item | Change | Finding |
|---|---|---|
| `slice/basis` `gradeChain` | new; gives for each finding what `gradeFinding` gives | V13 |
| `writeFinding` | takes the format | V23 |
| `DocumentCheck` | `evidence_unreached` added; `material_unlisted`, `material_not_presentable`, `original_carried`, `custody_incomplete` and `reference_unlisted` say more | V2 to V5, V14, V16 to V18 |
| `ManifestFaultCode` | `part_differs` and `original_listed` say more | V4, V24 |
| `Evidence`, `SentenceFactNotCited`, `SentenceContradicted` | a leg's claim; a lone number is a value with no unit; times of day; what bears an amount out | V9 to V11 |
| `FixedLabel`, `FixedWordKey` | `label.place_*`, `label.portion` and `ties.none_listed` added, `label.set_by` removed | V6, V21, V22, V25 |
| `chainFacts`, `caseEvidence`, `writeCaseDocument`, `EditionSection`, `writeCompleteEdition`, `PassageTextNotCarried` | words only | V1, V3, V6, V7, V15, V20, V26 |

The version of the checks stays `civicsmith-checks/1`, since no case has been published under it.

### Tradeoffs, and what is left

- **Joiners and emoji selectors are written out too**, since either can hide a mark. *Cost:* a name in a script that needs a joiner, such as Persian, shows its number in the page.
- **A document only the timeline uses is refused** (V18). *Cost:* a publisher rests a finding on it or gives the item the team's own record.
- **An amount still passes on the same number with no unit beside it**, and a cell that holds one number alone answers as a share. Both are now stated in the contract. *Cost:* `$2` passes on "2 subjects".
- **A few costs still grow faster than the case**, such as one sentence of a megabyte that cites thousands of findings. None was timed.
