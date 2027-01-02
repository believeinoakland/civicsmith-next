A package that looks by itself, from the scheduler, can now read when the state of a duty's occurrence changed. Until now only a member's session or the assistant could. So where a plan's phase waits on one occurrence of a duty, and the duty is rewritten so that it no longer gives that one, the phase could show as started and never be marked as opened.

`substrate/obligations` has a new read, `transitionsFor`, beside the op `transitionsOf`, in the form that `occurrencesFor` has beside `occurrencesOf` (#940). It takes the same question, gives the same answer and refusals, and runs the same code, so each call is told only of changes whose every ground it may see. The comment of `stateKnownOn` no longer says that `slice/plans` reads it, since it doesn't.

One test that was there goes further: once a duty is rewritten, the scheduler's call still reads what was recorded of the occurrence it no longer gives, as a member does. `pnpm check packages/substrate/obligations` passed.

Closes the flaw notice `nwktzst3k` (`substrate/obligations`, `transitionsOf`). `slice/plans` must act on it: `docs/engineering/slices/port/owed/fl24-a.md`.

## For harvest map §6

**A call of any class reads the recorded changes of a duty's occurrences** (26 December 2026, decided by the session that built it, under Bob's delegation; none of it Bob's words). `transitionsFor` of `substrate/obligations` answers as the op `transitionsOf` does, whatever the call's class, and only what that call may see. `stateKnownOn` isn't enough for it: it tells the last change known on a day, so one followed by another on the same day is never told. *Tradeoff:* one item more in the contract, which stands at some 83,000 bytes of its 100,000.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
