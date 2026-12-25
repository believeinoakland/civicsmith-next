Documents alone. The contracts of the three pieces into which `kernel/record` is split (wave 2; harvest map §6 items 525, 528, 529, 531 to 533; `ORDER.md`), written before any code moves:

- `kernel/record-declared`: what packages tell the record as it starts. No table, and no handle on the store.
- `kernel/record`: all the tables, every write, and every read of a bundle.
- `kernel/passages`: whether a passage is held, seen and citable, and what rests on documents about to be limited.

They stand in `docs/engineering/slices/splits/contracts/`. What each piece owes stands in `docs/engineering/slices/port/owed/w2-record-contracts.md`, which the builders of the pieces read first. The drawing (`splits/record.md`) and the splits' README are mended to match.

## How it was checked

- The papers are made by script from today's contract: each of its 270 items stands in exactly one paper, its text unchanged but for the comments listed below.
- The three were type-checked together, with a file that uses today's items and the new ones.
- A second reader read them against today's contract. All eight of its findings were real and are mended. No second reader has read the mended papers.
- No test applies and none was run. `main` was merged in without conflict.

| Piece | Paper, bytes | Bound to its code, bytes | Checkers |
|---|---|---|---|
| `kernel/record-declared` | 62,177 | 64,090 | one |
| `kernel/record` | 86,078 | 88,864 | two |
| `kernel/passages` | 18,435 | 18,963 | one |

## Contract changes, and who must act

No contract on `main` changes, so nobody must act now. `canon merged --dry-run` says that the merge raises no contract notice. When the code lands:

- No signature of today changes. `kernel/record` and `kernel/passages` pass on what users import from them, so no user has an import to move. `app/plane` gets the new package in its lists, if they name each one.
- Comments alone, which ask nothing of users: `createRecord`, `wholeRestriction`, `purgedBundle`, `deleteBundle`, `registerPassageReader`, `registerNewerDocumentsReader`, `RecordKernel`, `PassageRef`, `PassageReader`, `NewerDocumentsReader`, `readPassage`. They now say what the code does today.
- New in `kernel/record-declared`, for the two pieces above it and not passed on: `RecordPlace`, `recordPlace`, `startingAt`, `keepAt`, `keptAt`, `openDeclarations`, `declarePackage`, `HoldDeclared`, `holdDeclared`, `projectorScopes`, `rowKinds`, `DeclaredType`, `DeclaredCheck`, `Declared`, `declaredIn`.
- New in `kernel/record`, for `kernel/passages`: `VersionRead`, `VersionReader`, `VersionReaderTaken`, `openVersionReader`, `seenOutside`, `citedOutside`.

## Technical decisions (text for a harvest map §6 item)

**How the contracts of the three pieces of `kernel/record` are cut.** 24 December 2026, decided by the session under Bob's delegation (items 208 and 243); none of it Bob's words.
(1) What a package is given as the record starts stands in the record kernel, at a place (`RecordPlace`) only that package holds; nothing is kept at module level (`kr2j97`). `kernel/record` keeps its store handles so, and gives its place to nobody. *Tradeoff:* a mechanism more in `kernel/record-declared`.
(2) What is declared is answered to the record kernel, never to a hold, and asking ends the startup. One exception: a hold is told the registered row kinds (`rowKinds`), without owners or resolvers. *Tradeoff:* that it is for `kernel/passages` alone is said, not enforced.
(3) Who sees and who cites from outside a restriction is judged in `kernel/record` (`seenOutside`, `citedOutside`), so the rule has one holder. *Tradeoff:* with the reader of versions, about 4,400 bytes in the fullest piece.
(4) The reader of a version's files and texts is given once, as the passage reader is registered, and refused to a second.
(5) The 25 refusal words of a write, and `onProject`, go down to `kernel/record-declared`. *Tradeoff:* a write and its refusals stand in two contracts; otherwise the record passes 90 KB.
(6) `readPassage` counts as a read served even when refused, so it ends the startup, as today.

## Left open

- `kernel/record` stands 1,136 bytes under 90,000 once bound. What is added there is first weighed against what may go down to `kernel/record-declared`.
- `slice/projects` and `slice/understanding`, as they are built: a purged thing's limit reads as `null`, and must be kept as a third word, purged, while that can still be told. The owed page says how.
- For the canon, as the code lands: an entry for `kernel/record-declared`, and the wording of `3va2xz` and `5x2y68`. The words are in the owed page.
- `RecordPlace` goes into both lists of `tools/lint/handles.grit`, with the code.

## Known faults

None in the papers. The unit met one flaw in the code of `main` and raised it as a notice (item 531); documents alone don't mend it:

- `n67v3w6ae`, `slice/inquiry` `BasisShown`: in a copy put back, a leg that names a purged document is shown to a member (`arfayn`). For the contract job of inquiry, wave 8.

No question was raised for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeaP173JYcjbhbhiCz
