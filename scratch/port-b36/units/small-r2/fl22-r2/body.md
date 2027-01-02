A second repair to a tool, assigned by the discussion session, after pull request 877. The relay between Turborepo and the shared cache of passes (`tools/build-cache/src/relay.ts`) let a write use up the patience meant for lookups.

**What it does**
- Only lookups count toward the minute of patience. The limits stand: 60 s overdue, 5 failures in a row, 20 in all.
- A new pass is kept on the machine, Turborepo is answered at once, and the shared cache is given the pass beside the run, at most 16 at a time. While the cache is left alone, passes wait for the end.
- At the end the cache is offered every pass it lacks, those still on their way included, and what fails is offered once again; 30 s in all. A failure no longer ends this early.
- The line about the shared cache keeps the last failure's own words beside "too slowly", and says how many new passes the cache still lacks.
- The head of the file and the README say so.

**The questions asked, by the code and the log of share 1 of run 51970448242**
- **(a) Does Turborepo wait for a write?** By the source of 2.11.17: a task doesn't, until 10 writes are under way and about 10 more wait; then a finished task holds its slot until its write is taken. At its end Turborepo waits for every write. So not counting writes was not enough: a slow cache would then have held the end up without any bound of ours. Answering at once removes both waits.
- **Were passes made after the giving up truly kept by 877's second offer? Not surely, so that was mended.** The log says 124 ran, 0 failed, and 111 passes were kept: 13 were not, and nothing said so. It can't show which way they were lost. By the code there were three: the last offer ended silently after 5 failures in a row, which one bad moment among 16 at once could cause; a pass still on its way when Turborepo ended was neither waited for nor counted; and Turborepo hands nothing on for 30 s after three failures in a row, an answer later than its own 60 s for a write among them, so the relay never saw those passes. The first two are closed, and a slow write can no longer cause the third.
- **What was the 1 failure? The log can't tell.** "Too slowly" was written over its cause. A run now prints both.
- **(b) Take the relay's own lateness off the wait? Not built.** A timer's lateness shows only when the relay's own process was held up, not a slow network or a slow answer beside it. It would have to be taken off for each stretch of the merged waits, which is more than a few lines, and a mistake there would hide a slow cache. Nothing in the log shows that the relay was late. The comment on the limits says that a busy machine counts as waiting too.

**How it was checked:** `pnpm check tools/build-cache` passed (2 tasks), and biome. One test is new, with its own clock and store and no real waiting: a write that takes ten minutes holds nothing up and uses no patience; a pass that failed is offered again; the run says what was lost and why. Main was merged in afterwards and changed nothing in this package, so nothing was run again.

**Tasks' hashes:** by reading, none changes but this package's own. `suite.ts`, `parts.ts`, `machine.ts` and `walking.ts` are untouched.

**Contract changes:** none; the tool has no `contract.ts`, and nobody else uses the relay. Nobody must act. Nothing is owed, so the unit has no page.

**Decided, for the discussion session to number** (technical)

> **Only lookups use up the shared cache's patience, and no run waits for a write.** 26 December 2026, by the session under Bob's delegation; carries out `6arkxn` and item 416, and changes what pull request 877 decided of the last offer. The relay of `tools/build-cache` answers Turborepo once a new pass is kept on the machine, and gives it to the shared cache beside the run, 16 at once at most. Only lookups count toward the 60 s; failures of both kinds count toward the limits on failures. At the end every pass the cache lacks is offered, and what fails once again, within 30 s in all, and the run says how many it still lacks. *Read by the session:* a lookup that Turborepo makes ahead of its task counts as waited for, since the relay can't tell the two apart. *Tradeoffs:* passes on their way are held in memory until given; more than Turborepo's 10 writes may be under way at once; a cache that refuses everything is asked twice for each pass at the end, still within the 30 s. The relay's own lateness on a busy machine is not taken off the wait: that can't be done simply and surely.

**Left open:** what makes single answers slow; the next run that meets it will say more. A pass that the cache refuses throughout, or that doesn't fit in the 30 s, is not kept for everyone, and the run now says so: that is the bound on what a slow cache may cost. **Known faults:** none. **Questions for Bob:** none. **Notices:** none is open on this tool, which has no entry in the canon; this closes none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
