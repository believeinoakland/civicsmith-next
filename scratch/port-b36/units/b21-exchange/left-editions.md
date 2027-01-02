# Left of unit 5 (`twoEditions` in `found/ai-jobs`)
**Built whole.** Branch `claude/sm-b21-editions`, with `claude/sm-b21-jobs` at 0425409d6d taken in.
## To run (the last reader, once, after the mends)
- `pnpm check packages/edge/words` (new type `WhatWasDone`, met; its types pass, its tests weren't run here).
- `packages/found/ai-jobs` whole; `test/two-editions.test.ts` passed on this head.
## For whoever joins the three branches
- `JobName`: the formatter puts short unions on one line, so the three lines will clash there; also the imports at the head of `contract.ts`, its end, and `edge/words`' last lines.
- `packages/found/ai-jobs/CLAUDE.md` wasn't touched, since three writers share it. One line for "Where what stands": "`src/compare.ts` belongs to `two-editions.ts`: which sentences two editions share, and which words differ."
- The owed page: "Owes" still names all four jobs, and a line under "Met" says that this one isn't owed any longer.
## Changes wanted in the contract of `found/ai-exchange`
None.
## For the reader
- A sentence of over 1,500 characters is cut at a space. A word put in near its beginning moves every later cut, so that the pieces after it no longer stand word for word, and are asked about though nothing was changed in them. Not mended, since the cut is the base's.
- An answer that the AI leaves out for a sentence that the program knows is still sent back: the exchange allows no other way (`mend` isn't asked of an answer that didn't come). The result is right either way.
- The writer's own, not in the trial: `isRefuted` and `isLeft` in `resultOf`, `bound` and the check of copies.
- Where an AI holds to it that two sentences became one, both have the same `as`, and `of` names the later of the two.
- The throwaway comparison with the trial is /tmp/claude-0/s/533151957361/scratchpad/p19/ed-check/check.ts; it ran before the base's mends were taken in.
