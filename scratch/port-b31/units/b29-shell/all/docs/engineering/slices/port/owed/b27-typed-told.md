# `b27-typed-told`: a case, its checker and a letter tell a figure typed into a calculation that isn't in the passage cited

Builds the part of notice `n8myk6ymt` that lies above `substrate/analysis`, and mends what was left of `nmnshfj79`. Older cases lack the new fields and are read as they were.

## Must act

- `slice/case-facts` `CalculationInput`, `AnyCalculation`, `RecipeCalculation`, `WorkbookCalculation`, `CaseCalculation`, `FigureTold` -> none: `slice/case-checks`, `slice/case-document` and `tool/case-checker`, which state and read the two new fields, have them here; to any other they may be absent.
- `slice/case-facts` `*` -> none: of every other item the comment alone, in fewer words with no duty changed.
- `slice/case-words` `*` -> none: three labels more and one reworded, which `slice/case-document` alone writes.
- `slice/case-document` `caseEvidence` -> none: what it holds of a marked calculation moved to `membersWords`, which `slice/case-judging` goes by as it stands.
