# Integration: the contracts of `slice/basis` and `slice/case-document`

22 December 2026, branch `claude/slices-contracts-a`. One branch, so nothing was joined; `origin/main` (pull requests 127 to 132) merged without a conflict.

## How it was checked

- The whole tree type-checks with `main` merged in (44 tasks). Biome is clean on the files the branch changes.
- Both packages' key lists were generated again from their canon entries (`ztxtaw`, `f2amss`): no change. No citation in the touched packages has an out-of-date title.
- No test was run here. `ci` runs those of `found/passages`, `kernel/grammar`, `kernel/dimension` and every package that depends on them.

## Changes other packages must make

None was both small and settled, so none was made here.

| Package | Change | Why it waits |
|---|---|---|
| `substrate/analysis` | `gradeFactsOf` also answers the weaker party letter of its inputs (survey D T4) | It needs a contract change, and a way to learn the parties' letters of a money input. To be made before `slice/inquiry` resolves its legs |
| The store of machine drafts | A draft placed in any field keeps that it began as a machine draft, and whether it was edited (`711200`) | `slice/case-preparation` computes `machineDrafts` from it. Whether `main`'s draft mark in `kernel/work` is enough was not checked |
| `slice/inquiry`, `slice/content`, `slice/bias`, `slice/publication`, `slice/import`, `slice/case-preparation`, `tool/case-checker` | As listed in `basis-case-document.md` and `basis-case-document-port.md` | Not written yet: these are inputs to their contracts |

## Canon folds still to make, in the architecture role

- `19f91f`: name the one exception, a published format's fixed words, versioned with the format.
- `s4hrd8`: `kernel/grammar` also owns the grade order.
- `fptxxv`: `found/passages` takes the content address with the caller's hash. The entry still says `slice/content` keeps it.
- `sxt8qr`: a leg on a published case names the finding it relies on.

The other folds that `basis-case-document.md` asks for (`qbvmsv`, `151t27`, `rhreac`, `yv57c1`, `db5gqr`) are in the canon.
