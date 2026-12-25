Documents alone. The contracts of the three pieces into which `slice/case-document` is split (wave 2; harvest map §6 items 525, 528, 529, 531 to 533; `ORDER.md`), written before any code moves:

- `slice/case-facts`: what a case takes from the record, and its calculations.
- `slice/case-document`: the document, its page and its format.
- `slice/case-judging`: the checks, and the case file.

They stand in `docs/engineering/slices/splits/contracts/`. What each piece owes and is owed stands in `docs/engineering/slices/port/owed/w2-case-contracts.md`, which the builders of the pieces read first.

## How it was checked

- A script compared the papers with today's contract: each of its 182 items stands in exactly one paper, 176 unchanged and 6 changed.
- The three papers were type-checked together against the real contracts beneath them. Only comments changed after that.
- A second reader read them against today's contract. Four of its five findings are mended, and it withdrew the fifth.
- No test applies and none was run. `main` was merged in without conflict.

Sizes, as a paper and as the contract bound to its code (the binding is generated, with file names guessed for new items):

| Piece | Paper, bytes | Bound, bytes |
|---|---|---|
| `slice/case-facts` | 73,808 | 74,968 |
| `slice/case-document` | 73,496 | 74,837 |
| `slice/case-judging` | 60,659 | 61,534 |

## Contract changes, and who must act

No contract on `main` changes, so nobody must act now. `canon merged --dry-run` says the merge raises no contract notice. When the code lands, these change:

- `RegisterFile` (case-facts): `origin.address` may be `null`, for an address since removed from the record. `edge/words`, `slice/case-preparation` and `tool/case-checker` have work then; the owed page says what.
- `FixedWordKey` (case-document): gains `register.address_removed`.
- `RecordCheck` (case-judging): the comment of `extract_misstated` holds a removed address to the record too.
- `ByDay` and `AnyCalculation` (case-facts): exported, as `OWED.md` asks.
- `CASE_LIMITS` (case-document): its comment alone; asks nothing of its users.
- New, each needed by the piece above. In case-facts: `isFindingKey`, `officeTexts`, `rowQuoted`, `lackingVouchers`, `DATA_NESTING`, `isFigure`, `calculationMalformedAt`. In case-document: `caseFormatOf`, `pastCaseLimits`, `fellShort`, `cureStands`, `CaseLists`, `listsOf`, `capturesOf`, `MomentPath`.

## Technical decisions (text for a harvest map §6 item)

**How the contracts of the three pieces of `slice/case-document` are cut.** 24 December 2026, decided by the session under Bob's delegation (items 208 and 243); none of it Bob's words.
(1) Seven promises that the drawing doesn't name go to `slice/case-facts`, since the page and the checks both ask them. The keys of the levels, `withheldDigests` and `materialsOf` are not promised, since one piece alone uses each or can derive it.
(2) `MomentPath`, every place where a case tells a moment, is promised by `slice/case-document`, so that a new place doesn't compile until both the page and the checks have judged it. *Tradeoff:* about 1,000 bytes in a fuller contract.
(3) The depth of data is `DATA_NESTING` of `slice/case-facts`, which can't import upward; `CASE_LIMITS` takes it from there.
(4) Small helpers that know nothing of a case are copied. *Tradeoff:* up to three copies of `shape.ts`.
(5) An address that was removed from the record is stated as `null`, and the page says so. `extract_misstated` refuses `null` where the record still tells an address, and an address where it tells none. *Reading:* the format stays `civicsmith-case/1`, which is open until the first case is signed.
(6) A check added, removed or changed is a new `CHECKS_VERSION`, and a changed path, manifest or part a new `CASE_FORMAT`, unless the version is still open.

## Left open

- `slice/case-facts` and `slice/case-document` stand 32 and 163 bytes under the 75,000 that one checker reads. Anything added while their code moves asks for a second checker.
- `slice/registers` still promises `FileOrigin.address` as a `string`. Until it may be `null`, no case can state a removed address. The papers don't wait for it.
- The words for a removed address are proposed in the owed page. Whoever lands them may choose others until a case is signed.
- To fold in the canon as the code lands: the last sentence of `ds2vj8` and of `2cpmkk`, the scope of `f2amss`, and which piece implements which entry.

## Known faults

None. No question was raised for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeaP173JYcjbhbhiCz
