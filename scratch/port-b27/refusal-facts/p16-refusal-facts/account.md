# p16-refusal-facts: account
State: committed on claude/p16-refusal-facts in /home/user/p16-refusal-facts; not pushed, no pull request (the task didn't ask for one).

## Done
- `kernel/ops`: `RefusedWhy.facts`, an optional list of `RefusalFact`: `{ name, value: string | number | null }` or `{ name, code }`. It reaches the caller in an op's refusal, a dry run, `needs`, one item's outcome and the door; anything else a handler's refusal carries is still dropped.
- `edge/words`: `refusalWords` takes `facts` and answers `facts: Said[]`, one sentence for each ("{name}: {value}"). Six general names have words: size, bound, field, role, result, reason.
- docs/engineering/slices/port/owed/p16-refusal-facts.md: 15 packages whose contracts promise a detail and don't give it, by item, and "Must act".

## Contract changes, with their users
- `kernel/ops`: new `RefusalFact`, `REFUSAL_FACTS`; `RefusedWhy` (field and comment); `OffendingItems` (comment). Nobody must act.
- `edge/words`: `Refused` (optional `facts`), `RefusalWords` (`facts`), comments of `refusalWords` and `WordKey`. `ui/shell` must act: `RefusalCame` lacks the field, and `src/kit/states.ts` must pass and draw it. Until then no screen shows a fact.
- `canon merged --dry-run`: one contract notice, to `ui/shell`.

## Notices to close once the pull request has a number
- `nhn74j751` (the flaw) and `nxdvcn598` (`RefusedWhy`'s comment now names `kernel/passages` for why a document can't be cited now): `canon notices-done nhn74j751,nxdvcn598 --by <number>`. `edge/words` has none open.

## Decisions, each with its tradeoff
- A fact says whether it is a code or a text, which the notice didn't ask. Both are told on main (a port's code, a column's heading), and a heading spelled like a code would else be given that code's words. Cost: two forms.
- A list, not a record: it keeps an order, and a name may stand twice (a recipe's faults). Cost: finding a fact by its name takes a search.
- Bounds: 20 facts, 40 characters of a name, 200 of a text or code (`REFUSAL_FACTS`). A longer text is cut with an ellipsis, since its length comes from the data. Too many, or a malformed one, throws as a malformed item outcome does. Cost: an op whose list grows with its data must cut it itself; the contract says so.
- Names are free, not a closed list in `kernel/ops`: a closed list would make each new name a change to a contract every op uses. Cost: no compile check that a name has words; one without is said as it stands, never hidden.
- A generic line for each fact, not placeholders in each refusal's sentence: no words for each op, and an op that gives none still reads right. Cost: plainer English.
- An op's parser still refuses by its code alone, as the door's test holds; the comment tells owners so.

## Checks
- `pnpm check packages/kernel/ops packages/edge/words` passed. After two comment edits in `edge/words`, it was run once more for that package alone and passed. `biome check` is clean; `ui/shell` and `slice/bias` type-check; both key lists match the canon.
- Tests added: the facts reach the caller in a single op and in an item's outcome, stray fields don't, and a long text is cut; bad facts throw; the words of facts. One test of `edge/words` changed: "no refusal's words need a value" now leaves out the one sentence that tells a fact, `refusal.fact-told`.
- How the page's list was made: from the comments of the codes ops refuse with, against `git grep` of the code. A promise not worded as "the detail" could be missing from it. Two scripts that list them are beside this file (promised.ts, carried.ts).

## Questions for Bob
None.
