The contracts of the pieces that `substrate/analysis` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 5; harvest map §6 items 525, 528, 529 and 532). Documents alone: nothing under `packages/` changes.

## What it does

- **Three pieces, one more than drawn**, made from the contract as pull request 396 has it, with what `main` changed since:
  - `substrate/datasets`: declared tables, the money read from them, frozen sets, draws, visits and estimates;
  - `substrate/analysis`: calculations, a member's spreadsheets, their recompute, staleness and proposals;
  - `substrate/patterns`: the machine's shipped patterns. The drawing named it as the next cut; without it, analysis would be 80 KB and need two checkers.
- **New in the contracts:**
  - datasets: `tableWhole`, `setWhole`, `drawWhole`, `countedOf`, `supersessionsOf`, `supersessionSeen`, `takeUpTable`, `datasetsOutside`, `datasetsResting`, and the ops `tablesHeld`, `readDraw` and `drawsFrom`;
  - patterns: `patternNoticedBy`;
  - datasets and analysis: types for what their acts take from outside (`TableGiven`, `CalculationGiven` and their like).
- **What is owed**, by whom, and how the code is to be moved: `docs/engineering/slices/port/owed/w5-analysis-contracts.md`.

Sizes in bytes, measured as the papers stand, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `substrate-datasets.ts` | 54,501 | 56,121 |
| `substrate-analysis.ts` | 68,973 | 71,098 |
| `substrate-patterns.ts` | 12,937 | 13,547 |

## How it was checked

By script, each of the source's 178 items stands in exactly one paper, but for the two that each start needs (`RegistrationRefused` in all three, `registerHypothesisTest` in two). A blind check read the papers against the source and the canon. Of its nine findings seven were mended in the papers or on the page, one was rejected with its reason (no workbook is held, since nothing is installed), and one is a flaw of `kernel/ops`, raised as a notice. After `main` was merged in, with no conflict, the three papers were type-checked against main's contracts and the other papers: no error of their own. Two errors show in other packages: an unused name in `found/jurisdictions`, which the check's own settings report, and that `substrate/obligations` still gives `binds` the old handle, which changes when `substrate/norm-binding` lands. The code was read, and not run. No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. What each user changes once the pieces land is in the page, under "Owed by others".

## Technical decisions, as the text of a harvest map §6 item

> **`substrate/analysis` is divided in three: `substrate/datasets`, `substrate/analysis` and `substrate/patterns`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) The machine's patterns are a package of their own. *Tradeoff:* one start and one canon entry more. (2) Accepting a spreadsheet works it out again, keeps what was found with the acceptance and shows it, and is never refused for it. *Reading* of `2r71bh` over `dd3db8`, whose refusal stays for recipes; asked of Bob as `qkfafhpsp`. (3) A draw is answered again only to a call that sees it, and its key holds a random id. *Tradeoff:* the same sample can stand as two draws. (4) A draw with any hidden visit is unseen everywhere. *Reading* of `77a2gt`. (5) A row's sheet number is part of a table's canonical bytes. *Tradeoff:* the same cells at other rows are another table. (6) A sample is drawn from a declared table's rows too. (7) `00123`, or more than 15 digits, is an identifier and no "number kept as text". (8) `Recompute.differing` lists the first 20 cells that differ. *Tradeoff:* the rest are found by working it out again. (9) `takeUpTable` takes no hold and asks everything again after its last wait. (10) The three land in one pull request, with `app/plane` and `edge/words`, after two jobs for the tests' worlds. *Tradeoff:* a larger landing.

## Questions for Bob

`qkfafhpsp`, on `2r71bh`: raised in the viewer, decided meanwhile as (2) above. If he disagrees, `acceptCalculation` gets a refusal back before its code is written.

## Left open

- `substrate/datasets` doesn't land before `hrrzmc` and `mhz15q` are folded, since `recordDraw` cites them for a table's rows, which they don't yet say. The words for them, and for the canon's other entries, are in the page, for the architecture role.
- `ORDER.md`, `splits/README.md` and `splits/analysis.md` don't have the third piece yet. What changes in each is in the page, for the coordinator.
- Before the code lands, a new tool `tools/world-analysis` and the six tests' worlds that start analysis by hand take the second handle, in the two jobs the page describes.
- `kernel/store` refuses a row over 2,098,176 bytes, and a large set or workbook can pass that as it is kept today. The page tells the units that move the code to keep such values in runs. Seen in the code, not run.

## Known faults

None in the papers. These are of the code on `main`, which this pull request doesn't change. Those of this family are mended in the papers' words, and each stays until the code of the pieces lands:

- `n89fb96g0`: a spreadsheet is accepted without being worked out again.
- `n6a7ev269`, `nsj5sx3s1`: a recompute says that a stored text `7` agrees with the number 7; and a number kept as text is never found, though `LintKind` lists it.
- `ndr821k2t`: a stale calculation is refused to a case, so a publisher can't state it and say that it is stale.
- `n72b7t8zg`: a sample can't be drawn from a declared table's rows, nothing reads a recorded draw, and nothing lists the tables or the draws from a set.
- Without a notice, in the page under "Met": a repeated `recordDraw` tells of a draw with a hidden visit, and a calculation shows one; a table declared from other rows of a sheet gets the first one's row numbers; and the grade of a set is said to be its capture's.

One isn't of this family: `nhn74j751`, on `kernel/ops`. `RefusedWhy` passes on no size, bound, role, field or differing result, which the refusals of datasets and analysis promise in their detail. It must be mended before the code of datasets and analysis lands; until then those words of the papers hold for a caller of the package, and not for one who comes through an op.

## Notices

None is closed by this pull request. The code of the pieces closes the six open on `substrate/analysis`: the five above, and `ncn421v2n`, a change of `j69h1r` (item 556) that asks nothing more of analysis, since none of its tables is a source's.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
