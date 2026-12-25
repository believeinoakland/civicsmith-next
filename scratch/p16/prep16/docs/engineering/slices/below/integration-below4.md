# The rows left below the slices: integration

Two stages. The first, with the kernel's rows, comes first below; the substrate's, which closes the branch, is the last section. `../BELOW.md` says what is left.

## The first stage

Branch `claude/below4` starts from `claude/below3` (pull request 146) and merges, in order, `claude/below4-access` and `claude/below4-record`. Each has its report (`access-port.md`, `record-port.md`) and its verification (`access-verify.md`, `record-verify.md`) beside this file. The merges had no conflict. No unit added a package, so the root `tsconfig.json` is unchanged; `pnpm install` left the merged `pnpm-lock.yaml` as it was.

### Checked

The whole tree type-checks. No package was changed by both branches, and none was changed here, so their merge needed no test: each unit ran its own.

Then `origin/main` was merged, which holds pull request 146 with its finished substrate, the intake contracts and `slice/seal-format`. It had no conflict; `pnpm install` left the lockfile as merged, the tree type-checks and Biome is clean on what the branches changed. Both sides had changed ten packages with tests. Theirs were run once, and all pass: store 157, analysis 100, contracts 77, judgments 56, money 124, norms 170, obligations 99, organisations 115, ties 88, time 151. `slice/ai-accounts`, changed on both sides too, holds only a contract.

The record's passage reader also changed the test helpers of `substrate/law`, `policies` and `standards`. Their tests have not run since; `ci` runs them.

### What the reports ask of other packages

- **Made already, by the units:** `slice/ai-accounts` lists `sign_in_paused`.
- **For the substrate stage** (`claude/below4-substrate`), in `../BELOW.md`: `outside` and `heldFor` in refusals and marks; an op in each of seven packages that sets a proposal aside; and the rows of the substrate that stood there before. None is small enough to make while merging.
- **In no unit:** what the intake contracts ask of the kernel and the substrate, now listed at the end of `../BELOW.md`; and `kernel/store`'s writer that puts a copy back, with what an export must carry so that no id is issued again. Its contract is to be written first.

### For the coordinator

1. **`f1tz9m`, for Bob** (access Q1, V2). A wrong password at any confirmation now counts with wrong sign-ins. So anyone who knows a member's handle can keep that member from confirming anything, for as long as they repeat ten wrong sign-ins every ten minutes. Recommended by the unit: keep the shared count, as the old code had it, and fold the entry. The other way, a count of its own for confirmations, gives someone at an open session twice the guesses.
2. **`btggfk`, `91cyry`, for Bob** (access Q4). Recovery codes and reset links now ask for the member's present password. A member who forgot it while signed in can no longer get new codes.
3. **Technical folds** the units recommend: `b386fv`, a member may set a proposal aside, finally, and it is kept (Q2); `f1tz9m`, the founder's claim under the same cap, then the code (Q3).
4. **Ties:** may a placement that was set aside be proposed again? The access unit recommends not, or each run brings it back.
5. **Which unit takes the kernel's rows** at the end of `../BELOW.md`? The substrate stage covers only its own packages.

### Notices to close with the pull request

On `kernel/record` ns8smy083; on `kernel/provenance` nq27mggdx and n27hdpqzf; on `kernel/ops` nntpqk6s4; on `kernel/store` n0fe3qqwr, njt3rhq0a, nt3r6qpta and n767em0vf; on `found/signatures` np42evc26.

## The substrate stage

`claude/below4-substrate` (`substrate-port.md`, `substrate-verify.md`) merged with no conflict: the branch had not moved since it started. Then `origin/main`, with the readers and the case checker, merged with no conflict either. No package was added; `pnpm install` left the lockfile as merged.

**Made here: notice `nbp17nm9g`.** `substrate/analysis` kept a workbook's formula that `found/formats` could not read as an empty one, so a cell it reads went unnoticed as unbound. Now lint finds it (`formula_unread`), and the workbook's grade facts name an input `unread`, undetermined, since which cells the formula reads is not known. `LintKind` and `InputGradeWhy` each gain `formula_unread`; no package uses either by name. One case was added, over an XLS made by `found/formats`' test support.

**Checked.** The whole tree type-checks, and Biome is clean on what changed here. `substrate/analysis` is the one package changed on both sides: its tests were run, 110, all passing. The rest is `ci`'s.

**For the coordinator.** No question is Bob's in this stage. The first stage's two for Bob (its items 1 and 2) stand; its item 4, on ties, is decided by the unit as recommended. Technical folds recommended:

1. `0sqc31`: what is timed from a postponed meeting is undetermined. The code does so.
2. `jh23xx`: a meeting with no minutes held is undetermined.
3. `kernel/work`'s entry on proposals: a placement set aside is refused if proposed again, the one exception to "what is proposed again is a new proposal".
4. `ygwm1a`: two enactment numbers meet only where the kind named is the same.
5. `w44jb0`: lint also reports a formula that could not be read.

**Left.** The kernel's rows at the end of `../BELOW.md`, in no unit: the writer that puts a copy back, a store for derived files, several homes for the same bytes, who may release a restriction, the log tools' figures, and the intake's kinds of notice. None is small. For the composition root: obligations' `position`, and the words of the new ops.

**Notices this pull request meets.** `nbp17nm9g` on `substrate/analysis`. On `kernel/ops` `nntpqk6s4`, on `kernel/provenance` `n27hdpqzf`, on `kernel/scheduler` `nhytdhrc3`: each was read against the code that cites the entry, and the code already keeps the text as it now stands. The first stage's others were closed before.
