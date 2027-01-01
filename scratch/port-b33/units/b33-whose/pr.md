# substrate/time: `daysStated` takes the day that a reader found (item 1418)

`daysStated` has an optional fourth parameter, `found`: of each document, in the same order, the day that a reader found in its text, or `null`. Without it, it answers as before. Nobody passes it yet: `intake/interpretation`, `app/plane` and `slice/assistant` come with B3 (`n69k9gkve`).

## Rulings
1. **A day that a reader found counts as one more date that the document's text gives, judged by the one rule that stands for those held.** Where it differs from a date held of the same standing, no day is told, a member's own date included. *Tradeoff:* a right date of a member's can go unsaid because a reader misread.
2. **A held date that is stale, or that its passage wasn't found to give, doesn't stand against a found day.** So a paper is told by the same day whether or not somebody cited it. *Tradeoff:* a day is told though a doubtful date beside it says otherwise.
3. **A found day of a kind that no document is told by (`effective`, `edited` and the like) is passed over.** *Tradeoff:* a policy whose only found day is the one on which it takes effect stays without a day.
4. **Of a document that the call may not see nothing is told, whatever day is given of it.** *Tradeoff:* one more look at its sight for each day given.

`np7aqkctv` needs nothing of `substrate/time` and isn't in this change; it is Port's.

## Tests
New: `test/found-day.test.ts`. No old case changed: `own-day.cases.ts` gives three arguments, whose answer is the same.

## For the folds
- `5w9vtw`, `8ghvb1`: unchanged and still true at every place that cites them in the changed code. Nothing to fold.
- Packages that still owe something by these: none. `app/plane` and `intake/interpretation` use the parameter with `n69k9gkve`, which stays open.

## Notices
- None closed, none raised.
- `docs/engineering/slices/port/owed/sm-b32-known.md` states `daysStated` -> none; `canon merged --dry-run` names none whose actor isn't stated.
