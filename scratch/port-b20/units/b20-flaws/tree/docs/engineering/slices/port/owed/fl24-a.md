# `fl24-a`: what was recorded of a duty's occurrence is read by a call of any class

The flaw notice `nwktzst3k` (`substrate/obligations`).

## Met

- `substrate/obligations`: `transitionsFor`, which `slice/plans` needed (`six-plans.md` on `claude/six-plans`, "Owed by others").

## Decided

- `substrate/obligations`: `transitionsFor` stands beside the op `transitionsOf` as `occurrencesFor` does beside `occurrencesOf`: the same question, answer, refusals and sight, by the same code. `stateKnownOn`, which takes a call of any class too, isn't enough: it tells the last change known on a day, so one followed by another on the same day is never told.

## Must act

- `substrate/obligations` `transitionsFor` -> `slice/plans`: call it in the place of the op `transitionsOf`, in `readNamed` of `src/phases.ts`, so that a phase that waits on an occurrence its duty no longer gives is marked as opened under the scheduler's call.
- `substrate/obligations` `stateKnownOn` -> none: its comment no longer names a reader that it hasn't, and promises the same.
