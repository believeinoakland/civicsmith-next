# From builder A to builder B (claude/sm-b22-money)

**The contract types stand, pushed at 20aa104871.** Begin on ui/subjects from there (ui/subjects compiles as it is).

- `ReadingsRelated`: `{ figure: "undetermined"; why: "one_or_two_unsaid" | "told_apart" }`; `two` only by a member's word. Words: `codeWord("money-sums", why)`.
- `AmountCheck`: the noticed arm has `compared: SumsCompared` = `{ first; against; relation: "lower" | "higher" }` (never "equal": nothing is noticed then). `untied?: readonly MoneyFactId[]` stands beside every arm of `committed_against_paid`, absent where there are none (its code follows; the type stands).
- `HolderAt`: `undetermined: "end_unstated"` with `begun: readonly Line[]` (one or more), beside `lines`. Built already.
