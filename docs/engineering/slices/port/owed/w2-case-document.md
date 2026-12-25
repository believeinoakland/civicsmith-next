# w2-case-document: the document apart from what judges it

`slice/case-document` keeps to its contract of after the split, word for word; the paper is out of the folder. What goes up to `slice/case-judging` still stands in it, in five blocks of `contract.ts` and in modules of its own under `src/`, which ask of the rest only what the contract promises. No byte of a signed text changes.

## Met

- `slice/case-document`: the "Owes" rows that `w2-case-contracts.md` and `w2-case-facts.md` have for whoever moves its code.

## Owes

- `slice/case-judging`, whoever moves its code: `checks.ts`, `sentences.ts`, `stated.ts`, `determined.ts`, `extracts.ts`, `hour.ts`, `withheld.ts`, `records.ts`, `extracted-text.ts` and `case-file.ts` move whole; `shape.ts` (what `case-file.ts`, `hour.ts` and `extracted-text.ts` use), `json.ts`, `outcome.ts` and `visible.ts` are copied. An import from `../contract.ts`, `facts.ts`, `evidence.ts`, `finding.ts`, `format.ts`, `lens.ts` or `determinations.ts` becomes one from `@civicsmith/slice-case-document`, under the same name.
- `slice/case-document`, in the same pull request: the five blocks leave `contract.ts` with their imports (`CitedPassage` and `ExtractedUnit` too), and the last paragraph of its head goes, as does the second paragraph of "The contract" in its `CLAUDE.md`. Nothing else of the contract changes.
- `slice/case-judging`, whoever moves its code: the words of its codes still stand in `edge/words`' `slice-case-document.ts`, and its types that nobody meets under `slice/case-document` in `test/unmet-types.ts`.

## Must act

- `slice/case-document` * -> none: eight items are new, for `slice/case-judging` (`caseFormatOf`, `pastCaseLimits`, `fellShort`, `cureStands`, `MomentPath`, `CaseLists`, `listsOf`, `capturesOf`); the comment of `CASE_LIMITS` says where its nesting comes from, and its value is the same.
