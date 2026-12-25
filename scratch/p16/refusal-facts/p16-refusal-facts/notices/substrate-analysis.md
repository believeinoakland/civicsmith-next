What goes wrong: the contract promises that a refusal names or carries a detail (which text, which field, what limit), and an op's caller doesn't get it: the code gives it under a name that `kernel/ops` drops, or doesn't give it. The refusals: `TextMalformed`, `VocabularyUnknown`, `PortRefused`, `TableOver`, `SchemaRefused`, `BindingRolesRefused`, `InputUnknown`, `RecipeRefused`, `ThresholdRefused`, `RecomputeDiffers`, `ExportRefused`, `DrawRefused`, `WorkbookOver`.

What it breaks: ktanx7: "A refusal names what is wrong and why, in the member's own terms." The member reads that something is malformed, and not what.

How sure: seen in the code, not run.

Who mends it and when: this package's own next job. A refusal has a place for such details once the pull request of claude/p16-refusal-facts is in (it closes nhn74j751 on `kernel/ops`): `facts` of `RefusedWhy` (`RefusalFact`), and `outside` for what a passage lies outside. The names that have words and how to choose between a code and a value: docs/engineering/slices/port/owed/p16-refusal-facts.md, "Owed by others". One notice for the package: it stands on TextMalformed and covers every refusal named above.
