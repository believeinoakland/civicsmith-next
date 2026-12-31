flb2-m: `nea9st6mn` mended in substrate/time. Committed on claude/sm-b2-m (worktree /home/user/sm-b2-m, brought forward to origin/main ccc601593, which holds 908). Not pushed, no pull request.

Done
- New src/readers.ts (`readersToJudge`). `compared` and `readBy` of src/moved.ts no longer try each limit both ways. They go through what a reader sees first in each list the date is read from (days, statuses, put-offs before a status, the days it keeps, before and after) and judge, by the unchanged rules of day-moves.ts, only the reader let in by the limits of just that. An attestation on several documents is one item, seen or passed over whole.
- Why the same: each one judged is a real reader; and whoever reads anything reads the same by those limits alone, by no document more. Design: /tmp/claude-0/s/033419828868/scratchpad/p19/small-m/flb2-m/design.md.
- Cost, d days, s statuses, f days a status keeps: d^2 readers for the when; at most (d*s*s^2*f)^2 for what it gives, in practice about one side of that times what the act added. The number of limits is no factor.
- Larger bound: put-offs whose lists a merge of two events interleaved: each such merge may add a factor s. Bounded by the merges, not the limits. By reading, not measured.

Shown by scripts in the scratch folder (compare.mjs, times.mjs, none.mjs; hooks.mjs and fake.mjs stand in for the store)
- 60,000 made-up events (up to six limits, one to three papers an attestation, statuses, merges, splits, purges, lists no act makes), old `movedSince` beside new: anybody, caller and basis equal, and for whom it is told later equal once lists that hold another whole are left out of both. About 30,000 moved. With the put-offs' rule broken on purpose the script finds a difference, so it can.
- Time, 40 attestations each on two differently limited papers: 6 to 187 ms by shape (one more attested 9, canceled 6, order turned round 76, half put it off 135 and 187). Today's code takes 1.9 to 21 s at 16. With 40 attestations and an act that moves nothing: 46 to 431 ms.
- 80 attestations: 23 ms to 2.6 s.

Contract: no item and no comment changed; none was untrue. "Must act": none (docs/engineering/slices/port/owed/flb2-m.md).
Package CLAUDE.md: the paragraph on `eventMovesSeen` says how readers are gone through.

Test: no new case. The case in sight.cases.ts of an event put off many times now limits 20 of its 24 put-offs each to other projects, and its name says so. It took more than one line: test/workers/support.ts lets `document` take the projects and knows other projects (`otherProject`). With the old moved.ts put back it hadn't ended when stopped at 60 s for the file; now 0.8 s.
`pnpm check packages/substrate/time`: 22 tasks passed, 0 failed. biome clean.

Notices
- `nea9st6mn`: taken. `ngtystjtm`, still listed open, was mended by 908 (its page says so); nothing done here.
- The like: no other walk in substrate/time tries limits both ways. `movesSeen` of slice/question-reading only passes on to slice/question-keeping's, which reads rows once (src/acts.ts, read for this): no notice raised.

Technical decisions
- What is kept with a cascade (`moved_for.readers`) leaves out a list of documents that holds all of another. Tradeoff: the stored rows differ from what the old code would write, though who is told is the same; rows kept before stay valid.
- Limits and documents are sets of bits (BigInt), not Sets: quicker to compare, less plain to read.
- Every document's limit is now read once at the start, where the old code read it as it came to it: a few more reads of the record for an event that an open attestation settles at once.
- A list added to what a date is read from (`readBy` in day-moves.ts) must be gone through in readers.ts too; said in CLAUDE.md.

Questions for Bob: none.
Left: push, pull request and landing. No type of codes was added, so edge/words has nothing to list.
