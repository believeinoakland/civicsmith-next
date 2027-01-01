# Third reading: 9c7417ea33 alone, 30 December 2026
SOUND after d9502293f3 (src/leaving.ts, read by nobody else). Types passed; test/free-words.test.ts ran once after the mend, four cases passed. No other test.

## Mended (d9502293f3)
1. `due` waited a day after the last try on every ground, so words left by a stop on a ground that no hold keeps could wait a day for another act's hold. They go at once now, as in slice/plans a3527708dc and as the contract says.
2. A wake already past was answered as "now", which always moves on, so the scheduler could never hold a run that throws, and the alarm would fire without end; a row passed over reported ended rows, to the same effect. The wake is now the act's instant or a day after the last try, and only what was tried counts. No way to reach it was found. slice/plans `leftDue` answers "now" too, on its own branch: not touched.
3. One proposal left by two acts was judged by the later; a confidential one after a lawful one stopped midway would have made it wait for a hold. The first act whose ground no hold keeps now counts before any other. No case was added for 1 to 3: a stop midway can't be made in this world.

## Found right
- **Removes only what was meant:** only `PROPOSAL_WORDS` of a machine's proposal that a version whose act was expunged had taken. A packet's own words, of any version, are another table; an open proposal, a member's, or one of another packet never matches. Nothing is written to a proposal after: taken, it can't be set aside, and while waiting it is told to nobody.
- **Ends, survives a stop:** found from durable rows, one commit each; twenty at a time; the act arms in `finally`, and a start weighs every wake.
- **Waits:** the whole team's hold is asked for each; a hold or not knowing keeps it, notes the try, and it is asked a day later.
- **Who learns:** only the placers of holds, on the other three grounds, by `packetsExpungedUnderHold`, over no packet; no history or item.
- **Member who left:** ground and member come from the tombstone; no session or place is asked again.
- **Registered:** by `startCounselPackets`; app/plane's `holds()` gives each package its scheduler; `dependsOn`, package.json, tsconfig and the lock file have it. No list of consumers by name exists; no consumer type is exported, so edge/words needs nothing.
- **A lawyer's file already made:** not touched; the export is answered and kept nowhere here, and holds the packet's words, never the proposal's.
