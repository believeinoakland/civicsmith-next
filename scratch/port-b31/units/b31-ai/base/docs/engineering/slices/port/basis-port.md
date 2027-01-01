# `slice/basis`: the port

22 December 2026, branch `claude/slice-basis`. Every item of the contract is bound; the package is pure and imports only `kernel/grammar` and `found/passages`. Its 68 tests pass, it type-checks, and Biome is clean. `slice/case-document` type-checks against the changed contract.

## What was done

| File | Holds |
|---|---|
| `src/method-1.ts` | Version 1 of the grading method, whole. A later version is another file |
| `src/grading.ts` | The versions, `freezeStrength`, `againstBar` |
| `src/document.ts` | The front-matter fields, read with every fault and written |
| `src/targets.ts` | One table of the eight kinds and their fields, used by the reader, the writer and the digest |
| `src/versions.ts`, `origins.ts`, `falsifier.ts`, `values.ts` | The rest |

The provisional rule for a withheld source at D is one function, `fromWithheldSource`; Bob's answer changes it there. It must be settled before the first case is published, since the version is permanent from then on.

## Tests

The old modules hold 336 tests (`inquiry-grammar` 92, `basis-version-grammar` 50, `strength` 194), most over a store or a table of checks. I triaged them by title, and read much of those on the method, origins, testimony and versions; the counts below are estimates. None could be lifted, as every shape changed: the behaviour was written again through the contract.

- **Kept, by behaviour (about 75 old tests):** the pair and its grounds, cutting legs, hunches, depth and circles, another team's finding, derived kinds, anonymous testimony, origins, version form and derivation, the leg grammar, applied statements.
- **Dropped (about 260):** store reads, sight, caches, registration, the state machine, dispositions and division (`slice/inquiry`'s), member words, C-numbers, golden files, method text (`slice/case-document`'s), and arithmetic of the old versions 1 to 3.
- **Now in the new suite (68):** `grading` 28, `document` 21, `targets` 7, `versions` 6, `origins` 6. New against the old suite: the withheld source at each letter and at D, a finding's connection bound, each refusal code, the document round trip, and a wide and a 20,000-long chain. All the tests the contract round said the build owes for this package are there.

## Contract changes

`grep` over `packages/*/*/contract.ts` and `src`: only `slice/case-document` imports `slice/basis`, and it uses none of the items changed. No notice is needed.

| Item | Change | Reason |
|---|---|---|
| `SetReading` | an undetermined set's `legs` is now `undeterminedAt` | `AxisReading` adds its own `legs` of another type, so an undetermined axis could not be built |
| `BasisFaultCode` | `row_malformed` added | nothing could name a version with no author or date, a ground's bad statement, or a field that is no list |
| `BasisPlace` | says how an unnamed version or ground, and an orphaned leg, are placed | they had no place |
| `VersionDifference` | a changed role is no longer called a move | the same comment makes role part of what a leg is |
| `GroundLabelRefused`, `VersionNameRefused` | a space at either end is refused | two names would look alike |
| `gradeFinding`, step 3 | says what a circle is | the answer must not depend on which finding of a circle is read |

Notices taken: none was open on the package. No citation title was stale.

## Decisions, with tradeoffs

1. **Circles are found as such, not left to the depth bound.** Legs between findings that rest on each other are undetermined, from whichever one is read. Only findings a reading can come to are looked at, so the record and a case file agree. *Cost:* a little code; stricter than the old walk.
2. **`depth_reached` travels up** where the bound or a circle lies anywhere beneath; any other unknown beneath is `inherited`.
3. **A hunch, then a leg set aside, is said to be that on every axis**, even where it had no letter. *Cost:* the missing letter is not also said.
4. **A finding unrated beneath is inert even if the leg's own connection is unknown:** no answer to the unknown could make it count.
5. **On equal letters the first leg sets the answer**, across the needed legs and the grounds.
6. **The five old field names are kept with new rows.** An old row is then refused by name; under new names it would be passed over in silence. *Cost:* old documents need converting.
7. **A field no row has is refused**, and so is a blank text; neither is dropped or read as absent. *Cost:* an act must turn an empty box into `null`.
8. **Names and labels take letters of any alphabet**; the old ones took only A to Z. Two spellings that look alike are one name.
9. **An id is judged by its form and prefix.** A document's id may not carry the prefix of a kind a leg names otherwise. `ACTN`, `HYP`, `LEAD` and `THEME` are refused by name; only `THEME` is declared in this repository so far, so the owners of the other three must keep these prefixes or change the table in `src/targets.ts`.
10. **A derived connection's id is judged by form alone.** The formula is `kernel/dimension`'s, which this package may not import. *Cost:* `slice/inquiry` must check it (`verifyChain`).
11. **A leg on the question's own published finding is `leg_on_itself`.**
12. **A regrouping is judged by which shared legs stand together**, so renaming a ground, or adding or leaving out a leg, is none.

Refusals a member meets that the canon does not state: names of 64 and labels of 48 characters, from a short list of marks (from the contract), and a space at either end of one (added here).

## For others

- `slice/inquiry`: the check in decision 10; refuse a line break before writing; turn blanks into `null`; keep a hunch's author a member, which no fault here covers.

## Questions (technical; none for Bob beyond `qbvmsv`)

1. `0c3kz4` (front matter): `kernel/grammar` cannot write some one-line texts that mix both kinds of quotation mark with ` #`, such as `a # b 'c # d' "e # f" g`; `writeDocument` throws. A member's note could hold one. *Recommend:* an escape, or an item saying whether a text can be carried, in `kernel/grammar`. Meanwhile the write throws, and nothing is lost in silence.
2. `sxt8qr`: may a content leg's document have any prefix but `INFO`? The kind is not declared yet. *Recommend:* when its owner declares it, accept that prefix alone.

## Fixes

22 December 2026, from the blind verification (`basis-verify.md`). Eleven findings fixed, one of them (V10) in part, and one (V3) settled by a contract statement in place of a check. The package now has 71 tests, passing; it and `slice/case-document` type-check; Biome is clean.

| Finding | Outcome | Why |
|---|---|---|
| V1 | fixed | Circles are looked for in all that the finding read comes to rest on, at any depth. This replaces the limit in decision 1 above. Tested on circles of 3 to 30 findings |
| V2 | fixed | U+2028 and U+2029 count as line breaks: refused on reading and thrown on writing |
| V3 | contract statement; the check here rejected | `z4kz1j` puts the check where data enters. That is `readCaseDocument`, which already refuses `case_malformed`; `gradeFinding` now says it relies on that. A second check here would do the same work twice |
| V4 | fixed | Every kind of id declared in this repository, and `IMP`, is refused as a content leg's document. It stays a list of refusals until the document's kind is declared (question 2 above) |
| V5 | fixed | An action's, hypothesis's, lead's or theme's id is refused by name in every field that asks for an id |
| V6 | fixed | The reading keeps `source_withheld` where the letter must be borne out for that reason, and still names the path beneath |
| V7 | fixed | The axes, the order of the letters and the kinds that rest on a finding are version 1's own, in its own file |
| V8 | fixed | The grounds are paired as wholes (an assignment problem), so names and order make no difference. It agreed with a brute-force search on 20,000 random pairs of versions |
| V9 | fixed | A new code, `falsifier_malformed`, for a text over several lines or a field a falsifier has not |
| V10 | fixed in part | A second version under one name has its origin judged. Its legs and grounding cannot be: rows join a version by name, so they are the first one's, as `BasisPlace` now says |
| V11 | fixed | The type is now `LegSet` |
| V12 | fixed | The helper every refusal test uses asserts `basis_refused` |

### Contract changes

Only `slice/case-document` imports this package. Of the items below it uses `ChainFacts` alone, whose type is unchanged.

| Item | Change | Reason |
|---|---|---|
| `FalsifierMalformed`, `readFalsifier` | a new code, `falsifier_malformed` | V9; no contract uses either |
| `ChainFacts` | holds every finding the one read comes to rest on, at any depth | V1 |
| `gradeFinding` | a circle of any length; facts from outside are checked where they enter | V1, V3 |
| `writeQuestionBasis` | names U+2028 and U+2029 | V2 |
| `LegNever`, `BasisPlace` | say what V5 and V10 settled | V5, V10 |

### For others

- `kernel/grammar`: its writer accepts U+2028 and U+2029, which its reader drops with the whole line (`src/front-matter.ts`, `writeScalar` and `writeInlineList`). It needs a notice.
- `slice/inquiry`: give `gradeFinding` the whole chain, past `DEPTH_BOUND` too.
- `slice/case-document`: `readCaseDocument` must refuse a grading fact that is missing or not of its type; its build owes a test of that.
