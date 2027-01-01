# Left by J2 (branch claude/sm-b28-went)
DONE: unit A whole with section E; obligations and analysis of b28-joined; rest.md's obligations removed.ts:51 and analysis behind.ts:175; `restSeen` of datasets and of analysis.

## Not built
1. **norms, half done.** The code is written and committed, its types green; NO case written, nothing run, and not read through once more. Engine reads (`boundSeen`, `basisSeen`, inforce.ts) keep the id that is KEPT, since `isLeftOut`/`uncounted` of slice/norm-answers compares it; only what is answered or written goes by `state.knownAs` (periodSeen, basis, relationFrom, overrideFrom, detail parts, `eventUndated`, `ends[].by`). Look at: whether any other answer of inforce.ts names an event; find.ts:228 (comes of periodSeen). Write `relation-joined` (paper.md) and "what went of a relation by B isn't told to Bo" (paper-read section 6), in a small file of their own.
2. **norm-binding, not begun.** `seesEvent(ctx, event, at)` in src/state.ts:130 as norms has it now; askers proposal-sight.ts:70 (row.made_at), facts.ts:697 (`named.at`), removed.ts:27 (`keeps.sees`, no time: null) and :84 to :87, seen-once.ts:25; `Sees.event` gets `at`; 1b (`knownBy` for `eventAttestedOnce`) in seen-once.ts:26 and removed.ts:87; write (and answer) by `eventKnownAs` where a fact keeps an act's or a start's event. One case.
3. **for-j2.md:** point 1 is built already (powers.ts, `eventKnownAs` of the id GIVEN, which is kept where the member knew it). Point 2 (`usesRemoved`, matched.ts), point 3 (time `atRemoved`) and point 4 (the very second of a joining: matching.ts, powers.ts, analysis evidence.ts, norms writes) are NOT built.
4. No case for `sawEvent`/`seesNeeded` of obligations removed.ts, analysis behind.ts:175 and stated.ts:34, nor for the joined half of datasets `restSeen`.
5. At the end, not run yet: biome ci --changed, `canon package-keys --check`, `canon merged --dry-run`. Types of the packages that USE obligation-forms, obligations, analysis and norms (app/plane, slice/*, ui/question, ui/matter) were not run; the two new contract fields are optional.

## To run (suites, once, at the joint)
obligations, obligation-forms, analysis, datasets, norms, edge/words, ui/subjects; and of users of Explore's "met by": slice/case-checks, case-evidence, question-reading.
Passed already, each once: obligations went, met-by-hidden; analysis measured-joined, event-withdrawn; datasets event-withdrawn; ui/subjects went-with-event, event-withdrawn. What of point 3 or 4 changes obligations or analysis makes theirs due again.
