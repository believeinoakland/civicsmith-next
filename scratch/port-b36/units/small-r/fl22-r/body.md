A repair to a tool, assigned by the discussion session. The relay between Turborepo and the shared cache of passes (`tools/build-cache/src/relay.ts`) added up the waits of requests that ran at the same time. A wide run used up its minute of patience in much less than a minute, then neither read nor wrote the shared cache, so `ci` ran again what had passed.

**What it does**
- Patience is counted in real time: a second in which several answers are overdue (later than 2 s) counts once. The limits stand as they were: 60 s overdue, 5 failures in a row, 20 in all.
- The passes that the shared cache was not given, because it was left alone or because keeping them failed, are offered to it once more when Turborepo has ended: 16 at once, for 30 s at most, and no longer than 5 failures in a row. `Store.keep` takes an optional signal, so that a request still open then is ended and doesn't hold the process.
- The head of the file and the README say so.

**What the code and the logs show of the fault**
- The adding up is as reported. Of the runs of 26 December whose logs were read (51918752722, 51963276803, 51963678445, 51963864999, 51963915939, 51964880157, 51966250498, 51966427446), every machine that ran about 200 tasks gave the cache up; no machine with 4 to 15 tasks did, in the same minutes.
- There are not some 200 requests at once. By the source of Turborepo 2.11.17, it writes with a fixed number of workers and looks ahead with a set number of reads, twice that at most held. What number `--concurrency=100%` gives the reads was not seen in its source; its comment says the same as the tasks at once, which is 4 on `ci`.
- The number at once was not seen to make the answers slow. `ci`'s first job looks up all 205 to 252 tasks 16 at a time; that took 14 to 22 s with everything else it plans, and those jobs told of no failure. So **no limit was added.** The 16 of the last offer rests on that; it was seen for lookups, not for writes.
- What makes single answers slow is not known: the logs don't say. By reading, one part may be the relay's own: before it keeps a pass it lists the repository's files (about 10,000) and looks at each, and answers nothing meanwhile.

**How it was checked:** `pnpm check tools/build-cache` passed (2 tasks), and biome. One test is new, with its own clock, store and timer and no real waiting: overlapping waits count once, and what was not given is offered at the end within the bound. After main was merged in nothing was run again, since main changed nothing in this package.

**Tasks' hashes:** by reading, none changes but this package's own. `turbo.json` counts `suite.ts` and `parts.ts` of this tool for every task, a change to `machine.ts` makes `ci` look every task up, and `e2e/journeys` counts `walking.ts`; none of them is touched.

**Contract changes:** none; the tool has no `contract.ts`, and nobody else uses `Store` or the relay.

**Decided, for the discussion session to number** (technical)

> **The shared cache's patience is real time, and what it wasn't given is offered once more at the end.** 26 December 2026, by the session under Bob's delegation; carries out `6arkxn` and item 416. The relay of `tools/build-cache` leaves the shared cache alone once some answer has been overdue for 60 s by the clock, instead of 60 s added up over requests that overlap; the limits on failures stand. When Turborepo has ended, the passes the cache was not given are offered once more, 16 at once, for 30 s at most and no longer than 5 failures in a row. *Read by the session:* "once more before the run ends" holds for a pass whose keeping failed too, and not only for one made after the cache was left alone. The number of requests at once is not limited: `ci`'s first job makes 16 lookups at once and is answered quickly, so nothing shows that the number is what makes answers slow. *Tradeoff:* a cache that is slow all through may now cost a run about a minute and a half where it cost less, and one that is down up to half a minute at the end, or somewhat more where GitHub is slow to give a token; a run stopped by hand waits for that too. That is less than one slow suite run again.

**Left open:** what makes single answers slow, as said above. If wide runs still say "too slowly" after this, the passes are kept all the same, but what the cache held is no longer found from then on. **Known faults:** none. **Questions for Bob:** none. **Notices:** none is open on this tool, which has no entry in the canon; this closes none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
