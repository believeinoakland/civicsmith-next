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

Both are recorded in harvest map §6 item 318.

## Left for other packages

| Package | Change |
|---|---|
| `slice/case-document` | `readCaseDocument` refuses a grading fact that is missing or not of its type, with a test of it (V3) |
| `slice/inquiry` | Checks a derived connection's id with `verifyChain`; refuses a line break before writing; turns an empty box into `null`; keeps a hunch's author a member; gives `gradeFinding` the whole chain, past `DEPTH_BOUND` too |
| Owners of the action, hypothesis and lead ids | Keep the prefixes `ACTN`, `HYP` and `LEAD`, or change the table in `slice/basis/src/targets.ts` |

One question is for Bob: `FOR-BOB-slices-a.md`.

# Integration: `slice/case-document`, the implementation

22 December 2026, branch `claude/slices-a`. `claude/slice-case-document` (`3fd478c`) merged without a conflict, then `origin/main` (pull request 143). Only `packages/slice/case-document/contract.ts` conflicted, in three comments. Both sides are kept: the build's words on repeated keys and on one format, and `main`'s promises on the form of a field's path, what each signature is over, and what a part is. The code already gives paths in that form (`findings[0].claim`), and its tests hold it to that. `tsconfig.json` and `pnpm-lock.yaml` needed no change after `pnpm install`.

## How it was checked

- The whole tree type-checks (58 tasks), `tool/case-checker` against the changed contract among them. Biome is clean on the three packages changed.
- `slice/basis`'s tests were run, since both branches changed it: 72 pass. `slice/case-document`'s were not run here, as only comments of it changed; `ci` runs them.

## Closed from the first table above

`readCaseDocument` refuses a grading fact that is missing or not of its type, with a test (V3 of `basis-verify.md`). `slice/basis` has `gradeChain`, which `slice/case-document` asked for.

## Technical questions decided

3. **A document no finding rests on** (`vby91z`): refused by the check `evidence_unreached`, a timeline's source included. *Tradeoff:* a publisher must rest a finding on it, or give the timeline item the team's own record.
4. **A leg on a standard, a connection or a calculation taken from a withheld source's document** (`0ntazy`, `qbvmsv`): it is lowered like any other. *Tradeoff:* more legs are lowered, against a way for such a source to earn a named one's grade.

Like the first two, these are recorded in harvest map §6 item 318.

## Left open: `slice/case-document`, before `slice/case-preparation` and `tool/case-checker` are built

The twelve changes in `docs/engineering/slices/contracts/integration-contracts-pub.md` ("Left open: `slice/case-document` before its code") are still to be made. The code was written before that list reached `main`. They change the document's types and `tool/case-checker`'s contract with them, so they are a contract round of their own and were not made here. They must be done before the first case is published, since the format is permanent from then on. Items 1 to 4 block the checker's build.

## Left for other packages

| Package | Change |
|---|---|
| `slice/inquiry` | As in the first table above |
| `slice/case-signing` | Shows a finding in words when it is signed: `writeFinding` gives data, not a page |
| `slice/case-preparation` | Gives each finding a key of lower-case words and hyphens, at most 64 characters |
| `tool/case-checker` | Makes the edition again and compares it: `checkManifest` does not judge its digest |

Refusals a member meets that the canon does not state, to be placed with the others: a case document over 8 MB, over 20,000 files or nested past 32 levels; a sentence whose figure is rounded from its source; a sentence that cites a leg cutting against a finding as if it supported it; a document that only the timeline uses.

No new question is for Bob. The one in `FOR-BOB-slices-a.md` stands.
