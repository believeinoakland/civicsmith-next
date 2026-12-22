# The rows left below the slices: integration

Branch `claude/below4` starts from `claude/below3` (pull request 146) and merges, in order, `claude/below4-access` and `claude/below4-record`. Each has its report (`access-port.md`, `record-port.md`) and its verification (`access-verify.md`, `record-verify.md`) beside this file. The merges had no conflict. No unit added a package, so the root `tsconfig.json` is unchanged; `pnpm install` left the merged `pnpm-lock.yaml` as it was.

## Checked

The whole tree type-checks. No package was changed by both branches, and none was changed here, so their merge needed no test: each unit ran its own.

Then `origin/main` was merged, which holds pull request 146 with its finished substrate, the intake contracts and `slice/seal-format`. It had no conflict; `pnpm install` left the lockfile as merged, the tree type-checks and Biome is clean on what the branches changed. Both sides had changed ten packages with tests. Theirs were run once, and all pass: store 157, analysis 100, contracts 77, judgments 56, money 124, norms 170, obligations 99, organisations 115, ties 88, time 151. `slice/ai-accounts`, changed on both sides too, holds only a contract.

The record's passage reader also changed the test helpers of `substrate/law`, `policies` and `standards`. Their tests have not run since; `ci` runs them.

## What the reports ask of other packages

- **Made already, by the units:** `slice/ai-accounts` lists `sign_in_paused`.
- **For the substrate stage** (`claude/below4-substrate`), in `../BELOW.md`: `outside` and `heldFor` in refusals and marks; an op in each of seven packages that sets a proposal aside; and the rows of the substrate that stood there before. None is small enough to make while merging.
- **In no unit:** what the intake contracts ask of the kernel and the substrate, now listed at the end of `../BELOW.md`; and `kernel/store`'s writer that puts a copy back, with what an export must carry so that no id is issued again. Its contract is to be written first.

## For the coordinator

1. **`f1tz9m`, for Bob** (access Q1, V2). A wrong password at any confirmation now counts with wrong sign-ins. So anyone who knows a member's handle can keep that member from confirming anything, for as long as they repeat ten wrong sign-ins every ten minutes. Recommended by the unit: keep the shared count, as the old code had it, and fold the entry. The other way, a count of its own for confirmations, gives someone at an open session twice the guesses.
2. **`btggfk`, `91cyry`, for Bob** (access Q4). Recovery codes and reset links now ask for the member's present password. A member who forgot it while signed in can no longer get new codes.
3. **Technical folds** the units recommend: `b386fv`, a member may set a proposal aside, finally, and it is kept (Q2); `f1tz9m`, the founder's claim under the same cap, then the code (Q3).
4. **Ties:** may a placement that was set aside be proposed again? The access unit recommends not, or each run brings it back.
5. **Which unit takes the kernel's rows** at the end of `../BELOW.md`? The substrate stage covers only its own packages.

## Notices to close with the pull request

On `kernel/record` ns8smy083; on `kernel/provenance` nq27mggdx and n27hdpqzf; on `kernel/ops` nntpqk6s4; on `kernel/store` n0fe3qqwr, njt3rhq0a, nt3r6qpta and n767em0vf; on `found/signatures` np42evc26.
