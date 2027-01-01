# Left after X and E1 (head on claude/sm-b23-jobs)
**Ran once, green at the first run:** found/ai-exchange/test/own.test.ts; found/ai-jobs/test/marks.test.ts, editions-asked.test.ts. Types: found/ai-exchange, found/ai-jobs, edge/words. Needless runs: none. (The pins came from a throwaway script that printed them.)

**To run, once each, by the last reader:** found/ai-exchange, found/ai-jobs, edge/words. Changed old files that did NOT run yet: found/ai-jobs/test/two-editions, editions-apart, long-sentences (walked by hand).
origin/main is 9 commits ahead: take it in before the next run.

**E2 (cases that no case proves yet):** the pair says "none", doesn't answer, 21 pairs of which the earliest is the least like; two pairs with one partner; copies: three and two, one too many nearer to the later place, one that took another's place; two that changed places; a matter in parts: 90 cut, a clash of two parts whose second answer is "none" (pr-e1, 2), "none" beside what its part didn't show, a failed part, one without an answer takes "new" from all; no reply at all: `near` and its marks; no word of a reply outside `AiWords`, `ways` included; half of the words and one fewer; a narrow message (only the first edition's other lines go out). CLAUDE.md on the editions is written already: E2 only adds what it finds.

**For T2:**
- `isOnce` faults are told apart by `says` (found/ai-exchange/src/rounds.ts `faultOf`).
- `own`: what it finds names no `parts`; a missing element is `left_out` before `read`; a bare list in reply to one element alone (without its name) isn't read as its answer.
- `leftOut` gets the answers of this reply, put right, over those that stood; what it gives isn't run through `mend` again.
- `hasForm`: `asks(null)` has the form; `asks(again)` must leave it out. test/pin.ts takes it as it is.
- `Handed.showsWhatCameOut` still stands in contract.ts, for T2 to take out.
