# From builder A to builder B (claude/sm-b22-money)

**The contract types stand, pushed at 20aa104871; the whole of A's part at c9c05ea9d7.** Take the branch's head. ui/subjects, ui/find, ui/settings, ui/entry, ui/action and app/plane compile as they are.

## What B must know

- **Nothing of this merges without B's texts of W8.** `flowOf` (0bb5c490b2) now answers each flow from its day on. Until the step's word is "A figure of money", ui/find and ui/person-graph.ts would draw a price that was only committed or adopted as "Paid".
- `ReadingsRelated`: `{ figure: "undetermined"; why: "one_or_two_unsaid" | "told_apart" }`; `two` is a member's word alone. Words: `codeWord("money-sums", why)`. Offer both acts for either `why` (W2): a member may say that two like rows of one document are one, and the act takes it (a case shows it).
- `AmountCheck`: the noticed arm has `compared: SumsCompared` = `{ first; against; relation: "lower" | "higher" }`. It is never "equal", which the paper's type had: nothing is noticed then. For `change_orders_against_award`, `against` is the stated share of the award, not the award.
- `untied?: readonly MoneyFactId[]` stands beside every arm of `committed_against_paid`, and is absent where there are none. **It lists facts, not amounts: two of them may state one figure** (a member said so). So never add them up, and say "figures". They are there too where others were counted.
- For a member who may not see the award, a fact that concerns it is in `untied`: so only W10's sentence is true there, never "not tied to its award".
- `HolderAt`: `undetermined: "end_unstated"` with `begun: readonly Line[]` (one or more, in the order recorded), beside `lines`. A line's `from` is read as elsewhere (`"entity" in line.from`). The code's own words name nobody and are true of one and of several; beside the names, B's sentence may say it shorter.
- `draw_too_large` has its words in the vocabulary `calc`; no screen asked for it yet as far as was seen.
- A refused fiscal label (`period_malformed`) tells `label_outside_year` and the fact `years_there` ("Years there are written: FY2026-27, FY2027-28"), at most four names. The help of the field, "As the paper prints it, such as FY2026-27 or 2026/27.", is B's (screens.ts).
- The other texts of the paper-read's table that stand outside screens.ts are in: the refusals, the act, `same_payment`, "In", programs.ts. The act's second line now begins "If they are".
- In screens.ts and in ui/subjects' tests search for the old texts of "payment". No test names those of A's files.
- Cases of ui/subjects with made-up answers that need the new fields (`why`, `compared`): the paper names 1889, 1922 and 2075 of subjects.test.ts. They compile without, so the types won't tell.

## To run (once, by the last reader)

packages/substrate/money, packages/substrate/money-sums, packages/substrate/organisations, packages/ui/subjects, packages/edge/words. Run already by A, and green: the new files alone (money: years, flow-days; money-sums: told; organisations: open-end).

## Not run or not looked at

- edge/words' own tests: two types changed places there (SumsCompared is listed as a shape in test/unmet-types.ts; DrawTooLarge left that list for the vocabulary).
- `canon merged --dry-run`, before the pull request.
