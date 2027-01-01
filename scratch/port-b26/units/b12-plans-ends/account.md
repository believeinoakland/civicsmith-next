# plans-ends: account

Branch claude/sm-b12-plans-ends, a429c77cd, pushed. No pull request.

Departures from the design in units.md:
- The mark `ended` goes to the phases that follow the waiting one too (`isOver`, slice/plans src/phases.ts): the design marked only the phase whose own `ended` is set, and the followers had the same gap.
- `waits` was not a sound pattern: it asked the whole record whether the end still stood, so a correction, even one hidden from a reader, took a date from their copy. Mended (src/stands.ts); the old case of "a closed plan keeps a date" now expects the date for both readers after a correction.
- Two codes, `portion_ended` and `portion_ended_by`, with `portion`: no item gives a citation with its portion today.
- tools/world: its layer for laws claims `repeals`, or no case above could end a portion. It reruns what uses tools/world in ci; substrate/obligations reruns nearly all of that anyway. Suites of other packages were not run here.

In substrate/obligations: contract.ts (dutyEnded), src/handle.ts, src/occurrence-at.ts, test/workers/force.cases.ts. src/transitions.ts is untouched.

Raised: ncsqp3t7h (slice/action-dates, SourceEndedCode), the same untrue sentence there.

Run: pnpm check of substrate/obligations with edge/words, then slice/plans: passed the first time. biome, package-keys and merged --dry-run (no notice) are clean.

To be read by somebody else: ownReading and standsTold in slice/plans src/stands.ts.
