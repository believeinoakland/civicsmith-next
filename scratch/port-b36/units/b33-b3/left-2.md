# Left by builder 2

## To run, once, after the reader
The suites of `packages/ui/ai` and `packages/edge/words`. The old files of `ui/ai` weren't run here; `ai.test.ts`, `keeper.test.ts`, `quotes-along.test.ts` and all that draw by `drawn.ts` were changed, and read by hand alone.
Types were run for the only package that uses `ui/ai` (`ui/interface`), not for the other users of `edge/words`: two keys left it that nothing else names, and one came.

## The sentence for "no page found": built and drawn compared (paper-read.md 4.5)
1. Built: "Nothing was found in the text that was searched. That doesn't show that there is nothing." Drawn: "What was searched for was found on no page that the assistant could look in."
2. Where the search was cut (`isCut`) the built one says it too; the drawn one keeps "How far this answers what you asked wasn't settled." there.
3. The built one has a second sentence, for pages found and not read or nothing searched for (`no-page-read`), where the drawing keeps the old words.
I advise leaving the built one: it speaks of the text that was searched, so it stays true where the search was cut, and the cut is told beneath.

## Where I left the papers
- `aboutOf` works out the places itself: the paper's `maximumSignificantDigits` with `roundingPriority` writes 0.5 as "$0.5" (one line of node).
- "Else the run's `over`, if that is a document" (4.2) is left out: a run is over a question, a project or the record alone.

## Seen, not in the papers, not changed; for you to decide
1. **The same fault as 6-14 in four more places of `edge/words`:** a limit at 97% is told as reached. Words that would be true:
   - codes/slice-ai-use.ts `limit_reached` "The account has reached its limit." -> "A limit leaves the account no room for this."
   - there, `aiUseMovedFromWhy.limit` -> "because a limit left the account before no room"
   - refusals.ts `limit_reached` "The account has reached its limit, and no other serves this." -> "A limit leaves the account no room for this, and no other serves it."
   - screens.ts `screen.assistant.until-limit` -> "A limit leaves the account it works on no room, or its free amount is used up."
   If they aren't mended here, they need a notice.
2. `screen.assistant.where-looked-means`, on the button: "Shows each place the assistant looked for this, and what came of it." By 6-4 not each place. -> "Shows what your team's log of searches has of this work."
3. `ui/ai`'s contract on `assistant`: "what was proposed, with the way to where it is held, or that no page takes it up yet". Of marked passages whose document isn't told there is neither. "where that is known" after "held" would make it true; it is a comment alone, but needs its "Must act" line.
