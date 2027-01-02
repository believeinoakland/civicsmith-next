# Third reading of substrate/time (items 1400, 1418)
Read at c31c2ec608 against cd66d4802c; mended in 7c941d501c on claude/sm-b33-time. My table of the sixteen pairs (pairs-3.md) was written before any paper or account; I had read the contract's list of names and its diff's head by then, no code.

**SOUND with the mends below, for what was read. Two findings weigh 4 or more (1 and 2).** Everything I mended is read by nobody else.

## Mended
1. **Weight 5 (point 4 of the brief): BUILT.** `knownBy` and `knownByEach` take an optional last argument `as`, the event that it is told as; `knownThrough` looks the id up in `idsSeenBy` of that one. Left out, both answer as before. office-acts (`isShown`, `removed`) and money (`factsNamedTo`) ask so. *Smaller, turned down:* to ask in the callers whether `eventOf` of the kept id still answers. It needs no contract, but hides from Bo what was kept by that id since the joining, which everybody else who reads the event is told. Contract: 98,604 bytes of 100,000.
2. **Weight 4. A parting was told to who never read the two as one** (src/parting.ts). `eventMovesSeen` said "who took part was corrected" to whoever saw what moved: also to who saw nothing of what stays, and to who had it withdrawn before the joining. Now it takes a paper of each side that counted as they were joined.
3. **Weight 3. `eventPutRight.parted`** (src/put-right.ts) named the other event to who reads their own only as withdrawn, if the parting came after; and, where the two were joined a second time, told a parting to who read one side alone. Neither now.

## Weighed
- **The table against the code:** all sixteen pairs, joined, parted, joined once more, held by a test. Brought back: by reading, and by the old case in test/workers/apart.cases.ts. One difference from my table: by the id of an event that Bo never saw, he opens the one it was joined to, if he sees that. Nothing kept by it is told. It was so before.
- **Ruling 17, 18:** right. Who `knownBy` answers nothing learns nothing; a withdrawal marks only what its maker sees, so its instant was told to the same people. A joining, a removal and a file that gave way keep it. A purge: by the limits last kept, which is the open flaw ngmcxzp3d, not widened as to whom.
- **Ruling 19, 20:** right. Who doesn't see the paper that cancels an event is still answered an order by its day, and is refused `order_settled`; anything else would tell of that paper.
- **isUnfoundAmong** judges in team-time.ts as before, term by term, and as `isDayUnfound` of handle.ts.
- **43782efd69:** its three mends stand. By the id that stands, `eventWithdrawn` tells Bo nothing of the other.
- **Old cases, by reading:** breach-effects cures.cases.ts holds (testimony and no canceled event). In norms, people and organisations no case joins after a withdrawal or a removal; their joined cases hold. In datasets, calendar, analysis, interest-checks, money and money-sums I looked only at the order of the acts in the files that a search named. ui/subjects: by search only, its tests make the answers up.

## Not mended
- **Weight 3, money (and by its form norms, organisations and others that ask by the kept id).** What somebody who knows A alone records by A after the joining reads to Bo as of a withdrawn event, and to others as of B. In money the day of such a payment then reads as withdrawn. By reading; no screen joins events yet.
- **Weight 2, calendar `progressionsHolding`** (src/handle.ts) gathers by all ids and asks `placingSeen` without `as`. Its contract says that it serves the order of work alone.
- **Weight 2, office-acts.** A statement so made since can be read by Bo on B's page, but `withdrawStatement` answers `statement_unknown`.
- **Port, for its notices:** norm-answers `knewPair` and success-records `eventIs` (code-read-2.md) can now ask with `as`. I did not walk them.

## Not come to
- The mend's effect on suites above time that part events was looked for by a search of `partEvents` and `eventMovesSeen` in the tests: only time's own parted.cases.ts asks who is told of a parting. It holds by reading.
- searched.ts, import.ts, proposals.ts, resting.ts, expunged.ts: only where they look an event up. Joinings of three: the code alone. Figures and duties in the packages above, and "the day before" there: not walked.
- ui/subjects, datasets and app/plane as wholes. time's CLAUDE.md doesn't name `as`.

## Runs
`pnpm once`, each once, each passed at its first run: time test/apart-pairs, office-acts test/apart-statement, money test/apart. Nothing in the code changed since. Types of time, money and office-acts by folder passed. Package keys clean; `biome ci --changed` since origin/main clean (132 files; only the owed page changed after it). Needless runs: none. Not run: types above these three, every suite. The suites of time, money and office-acts are due at the joint.
