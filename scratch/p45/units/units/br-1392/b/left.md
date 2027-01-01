# br-1392-b: left. Head a1e14b5113, on 01d38abdf4 (claude/sm-b25-single); main not taken in since
Nobody but the builder has read any of it. Every new test file passed once; no suite ran. Types are green in all packages opened and in the users I tried; **app/plane is red until the lander's lines are in.**

## Lines for the lander: app/plane (two files)
1. `packages/app/plane/src/prepared.ts`: import `heldNow` beside `heldMovedAfter`, and in `heldCasesOf`, after `stands`:
   `now: (project, pinned) => heldNow(preparing, project, pinned),`
2. `packages/app/plane/src/compose.ts`, `heldCases` (line 2372), after `stands`: `now: later(() => heldNow()?.now),` (that `heldNow` is the local function at 2371).
No op is new; no `ops.ts` needs a line. Nothing for acts.ts or refusals.ts.
3. `edge/words` src/words/items.ts:794, `check_void`: "It reads undetermined until a member looks again." isn't the whole of it now. Better: "It reads undetermined until the case is prepared again with that finding, or a member looks again."

## Decided, to be held against the design
- The sorting of `NotReadCode` stands in `slice/case-words` (`notCountedAs`, total) and not in `slice/case-document`: ui/published takes only types of the latter, and a value of it would bring the whole format into a public page. So ui/published has a new dependency on slice/case-words, and slice/case-words one on found/text-chain, for a type (pnpm-lock.yaml by hand, checked by a frozen install).
- `record_incomplete` and `only_by_then` count among the codes of days.
- **The number of the recipe was NOT raised** (`civicsmith-outcome/1`), though §5 says it should: the contract's rule "versions" says that what could move an outcome is a new version, but the last seven changes of a keeper's writing (item 1348 and after) were made in /1, and a second version means keeping the first runnable. Arch to say.
- §5: `day_unsettled` is set aside as well as `other_day` (the codes of `keptFor`, as designed). A paper whose own day is missing isn't.
- `lacks` has `last` besides `from` and `to`, since the page must know whether to say what to ask for. It stands in `worked.reads[].gave[]`, so in the signed case's data too, where the form takes it; it follows from words given there. A copy with unseen papers (case-checks cut-rules.ts) drops it. The page doesn't tell it.
- §6: where the newer preparation can't be told, the finding reads `check_unread` by that one, not void. Between a new check and the daily round the page reads live at once; only what the consumer tells onward may come up to a day later, since `heldMovedAfter` tells of ends alone. Publication reaches it at once.
- §7, 1-7: "first published with this edition" is said only where every held finding that the act rests on is among the draft's own and nothing is withheld; else a sentence that tells no more than that it waits. Under "What it still needs" the words are true of both.
- The sentence of `waits_for_publication` stands at the act's box, not at each rule: the notice names no rule.

## Contracts near the limit
slice/determinations 99,997 bytes; slice/case-facts 99,995. Nothing more goes into either.

## Open
- To be folded by Arch: a paper of fewer days is set aside (§17).
- `ncxmcpcwh` stays open (older parts). `nwaka3m63`: the link is there; the page it leads to is branch a's.

## Passed already by `once`, on this code (not to be run again unless the code changes)
case-document not-counted; ui/published not-counted; success-records why-no-words; rule-questions two-certificates; case-preparation held-now; determinations prepared-anew; ui/matter others-read, day-lacking; ui/case rule-waits. (determinations' contract.ts changed after in comments alone.)

## Suites due, lowest first
found/rule-questions; slice/case-facts; slice/case-words; slice/case-document; slice/case-judging; slice/norm-answers; slice/case-checks; slice/case-preparation; slice/determinations; slice/success-records; tool/case-checker; edge/words; ui/published; ui/matter; ui/case; then whatever the record calls due above (tools/world-determinations changed: breach-effects, escalation, action, action-keeping, action-dates, counsel-packets and others rest on it); app/plane after its two lines.
Older cases mended: case-document rules.test.ts (the key); edge/words unmet-types.ts; success-records given.ts (`sold`); determinations world.ts.
