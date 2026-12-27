An occurrence of a duty now rests on whether the duty's source was in force on the day that sets it off, and no longer on the day somebody reads it. Closes flaw notice `nqj22ch0p`, on `Occurrence` of `substrate/obligations`.

Before, an act done after a law had ended still set off the duty, which came to read "overdue": an office was said to be late with something it never owed.

## What was decided, by `0f52ww`, `shee42`, `8ghvb1` and item 995 (3)

1. **The day.** For an event, a date, a recurrence or an item of a trigger source (a request sent, for one), it is that thing's own day. No trigger is another duty's change of state, so nothing is needed there. Where the due date comes first, as with a notice before a meeting, the due date decides: what is to be done before the meeting is owed before it, or not at all. The package already treats a withdrawal so. For an event with no day but a stated due date, the due date decides.
2. **Known not to have been in force then, or overridden: there is no occurrence.** It is in no list, no count of overdue duties, no live deadline and no answer about whether every duty is met.
3. **Not known: undetermined, with its own reason** (`source_undetermined`), and never overdue or met late. While the day is still ahead it stays "Not due yet", since nobody can know that about a day to come. Something met, or discharged, stays so: it was done either way.
4. **A date that may be any of several days** counts as in force, or not, only if that holds on each of them.
5. **A source that ended between the act and its due date takes nothing back.** The duty arose while the rule stood, and an end says nothing of what was already owed. This was right as it was and is now tested.
6. **What a member recorded on an occurrence that goes is kept and told**, in `Occurrences.notOwed`, in the detail of `occurrenceAt`'s refusal, and on the duty's page, which says that what the duty rests on wasn't in force that day.
7. **A later correction of the source's dates** is taken up at the next read. A change recorded before is never rewritten. The next pass records once that nothing is owed any more (`discharged`, cause `source_changed`), which also tells the packages that listen. If the occurrence comes back, it is recorded, and noticed, anew.
8. **Practice, a dependency, a recommendation and a contract's clause** are never said to be in force or not (`shee42`, `smaexf`), so nothing changes for them.
9. **Money set against a cap** (`setAgainst`) leaves out a payment dated while the cap's source is known not to have been in force. This is the like case found in the package.
10. **Sight.** Each member is answered by what they may see of the source. A recorded change says what its source's answer turned on, and is withheld from whoever reads the source otherwise and may not see all of that. So nobody learns from it that a source ended, or may have, through a document they can't see. Before, a recorded change could carry such an answer.

## What follows for a team

A law whose end nobody has recorded reads "undetermined" on every day unless a member records that it was known to be in force through that day (`zpzwpr`). Duties under such a law no longer come to read "overdue" until somebody records it. That is the canon's own rule about a law's force, now applied to the duty as well.

## Also

`slice/question-reading`'s test world passes `registerEntitiesExpunged` the randomness it takes. The five other test worlds that `ci` doesn't type-check (`ai-accounts`, `ai-catalog`, `ai-use`, `register-imports`, `registers`) were type-checked once and have no such fault.

## Tests

`force.cases.ts` is new: the day that decides, imprecise days, a due date that comes first, an unknown end, and a source corrected later as seen by two members. The packages' test norms now state their period, since an unstated one is undetermined. Tests that go through occurrences were run in `substrate/analysis` and in `question-reading`, `understanding`, `reevaluation`, `case-checks`, `case-evidence`, `case-preparation`, `filings`, `action-dates`, `action-keeping` and `watches` of `slice`; only a fixture of `question-reading` needed its norm's period.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018Bhcego1q1uiXXCt618C4k
