# Integration: `slice/basis`, the implementation

22 December 2026, branch `claude/slices-a`. `claude/slice-basis` (`5113f22`) merged without a conflict; `tsconfig.json` and `pnpm-lock.yaml` needed no change. The branch starts from pull request 134; `main` has since moved (pull requests 135 and 136 among others) and is not merged in. A trial merge at `3b98c5e` shows no conflict.

## How it was checked

- The whole tree type-checks (44 tasks). Biome is clean on `kernel/grammar` and `slice/basis`.
- `kernel/grammar`'s tests were run, since it was changed here: 61 pass. No package was changed by two branches. `slice/basis`'s tests were not run again: its branch reports 71 passing, though the change below is in a package it uses. `ci` runs those, and the tests of every other package that uses `kernel/grammar`.

## Changed here

- `kernel/grammar`: `writeDocument` throws on a text holding U+2028 or U+2029, as on any line break. Before, it wrote the line and `readDocument` lost it (V2 in `basis-verify.md`). The contract's comment now names the two characters, so its users get a notice when this merges.

## Technical questions decided

1. **Text that mixes both quotation marks with ` #`** (`0c3kz4`): `kernel/grammar` gets an item that says whether a text can be carried, and `slice/inquiry` refuses such a note before it writes. An escape was the other choice. *Tradeoff:* a member must reword a rare note, against changing a format whose quoted text is literal. It waits for `slice/inquiry`; until then the write throws and nothing is lost in silence.
2. **A content leg's document prefix** (`sxt8qr`): once the document's owner declares its kind, `slice/basis` accepts that prefix alone. Until then it keeps its list of refusals.

Neither is recorded in harvest map §6 yet.

## Left for other packages

| Package | Change |
|---|---|
| `slice/case-document` | `readCaseDocument` refuses a grading fact that is missing or not of its type, with a test of it (V3) |
| `slice/inquiry` | Checks a derived connection's id with `verifyChain`; refuses a line break before writing; turns an empty box into `null`; keeps a hunch's author a member; gives `gradeFinding` the whole chain, past `DEPTH_BOUND` too |
| Owners of the action, hypothesis and lead ids | Keep the prefixes `ACTN`, `HYP` and `LEAD`, or change the table in `slice/basis/src/targets.ts` |

One question is for Bob: `FOR-BOB-slices-a.md`.
