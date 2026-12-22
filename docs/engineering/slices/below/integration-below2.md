# Wave 2 below the slices: integration of its first four units

Branch `claude/below2` merges, in order, `claude/below2-find`, `-notice`, `-projects` and `-record`. Each has its report (`below2-<unit>-port.md`) and its blind verification (`below2-<unit>-verify.md`) beside this file. The merges had no conflict; the root `tsconfig.json` and `pnpm-lock.yaml` hold both sides' packages.

## Made here so that the units fit

- **`kernel/credentials`, tests only.** Its world registers the two pause readers that `kernel/authority` now asks for before a deactivation (projects). They answer that nothing pauses, so no case changed.
- **`substrate/norms`.** A newer capture is now a later document of the same address, not a later version (record). The tests' `recapture` makes one and the world registers the reader; no assertion changed. The comments of `PassageStanding` and `withNewer` say the same.
- **`substrate/ties`.** A proposed placement in a theme belongs to no inquiry, so `theme_hunch` is no longer answered to a walk; before, a walk in an inquiry that met one was refused whole (find). The kind stays registered and `readTheme` still shows proposals. The case that a hunch is never walked now also walks in an inquiry.

## Checked

The whole tree type-checks and Biome is clean on what changed. No package was changed by two of the four branches. The tests of the three packages changed here were run and pass: credentials 101, norms 135, ties 58, as the runner counts them. The other dependents' tests were not run; `ci` runs them on the pull request.

## Not merged: `origin/main`

`main` has moved since this branch began. A trial merge conflicts in two files, `packages/kernel/dimension/contract.ts` and `src/neighbours.ts`. `main` moved the one grade order to `kernel/grammar`; find moved the checks of grounds to `src/grounds.ts`. To resolve: keep both, and have `src/grounds.ts` take `gradeRank` and `weakerGrade` from `kernel/grammar`, since `main` removes them from `src/grades.ts`. `main` also changed how `substrate/analysis` takes its spreadsheet engine, so the analysis unit should start with that in hand.

## Left open

**The four units of the next stage**
- `substrate/time`, `substrate/ties`: declare `find`; the other wave 2 rows in `../BELOW.md`.
- `substrate/money`, `organisations`, `analysis`: judge "joined" by `positionReader`, not by sight (a defect today); analysis fences by `projectFence`; each declares `find`.
- `substrate/norms`: declare `find` for its four layers; tell "none is newer" from "not read" with `historyRead` (`pr6j14`).
- `substrate/obligations`: declare `find`. `substrate/contracts` must declare it too, and is in no unit's name.

**In no unit yet**
- `kernel/store`: a place on an expunging and its tombstone for the litigation hold it proceeded under (`5qbxm3`), which `expungeHistory` and `expungeDocument` then pass on; the hold check's answer offered outside a purge; a read of tombstones by table and key. Not made here: its shape is not settled. It must land before the op that expunges.
- What `integration-below.md` left before `slice/export`, and its small wave 2 rows, except the two `kernel/record` rows that are now done.

**The composition root:** `registerProjectReader` with `projectReader`; the newer documents' reader, the two pause readers, the item kinds and their producers.

**The slices:** what each asks of them stands in the units' reports.

## Questions for the coordinator

1. **`zk9t2b` against `m3nb22` and `nvzqqy`** (projects). When a member stands behind a sweep in a hidden project, may an administrator outside it be told that something withheld will pause? Recommended, and as built: yes, with no id, project or count. In a team with one hidden project, that tells the administrator the member is in it.
2. **`9tr6f2`** (find). Should `>=B` on a grade mean "B or better"? As built, as in the old code, it means "B or weaker". Recommended by the unit: keep it, with find's screen offering "B or better". A member may well read it the other way, so the coordinator should weigh whether it is Bob's.

The rest are technical, and each unit's recommendation is followed meanwhile: `t144kd`, `6n16ma` and `em9qzk` (find); `s9eqwz` and `h2ks1f` (notice); `hcfewr` and `m9mq7p` (projects); `aef3q8` and `78jct7` (record). `sgc6q5` was settled in the record's fixes. Those that reword an entry are still to be folded.
