# claude/sm-b19-moved

## To run (by the last reader, once)
- `pnpm check packages/slice/counsel-packets` (moved-law.test.ts passed by `pnpm once`, with both readers' mends)
- `tools/world` changed by one line, on which nearly every slice's tests rest. `claude/sm-b18-joint` changes substrate/time and substrate/norms, on which tools/world itself rests, so those tests run again for it anyway: land the two together, before the joint's suites run. Landed later and alone, this line makes them all run once more.

## Where the code showed the paper wrong
- `endOn` with `path: null` says nothing of a part that was moved, unless `asRule: true` is given (reachOf, substrate/norms src/portions.ts). Given.
- One part "moved" with the first move found would tell of hidden papers (rulings 3 and 4 of pr.md): one part for each act instead.
- A law with no stated start that had ended was already told as ended (`isOver` comes before the start in `boundedAt`), so no packet reads as moved for that.
- The world's stand-in for law claimed `repeals` alone: the paper took it that any world could write a renumbering.

## Seen, not built
- A repeal or an amendment of a part of a law still marks no packet. Nobody asked for it, and `substrate/norms` means it so for the whole law.

## Runs
- One needless run: moved-law.test.ts, the first, on a world that didn't claim the roles. The paper's note "look which world starts substrate/law" said to look. The second run passed.
- The second reader ran moved-law.test.ts once, after their mend: passed (5 cases). No needless run.
