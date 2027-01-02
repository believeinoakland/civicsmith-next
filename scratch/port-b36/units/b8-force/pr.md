An occurrence of a duty now rests on whether the duty's source was in force on the day that sets it off, and no longer on the day somebody reads it. Closes flaw notice `nqj22ch0p`, on `Occurrence` of `substrate/obligations`.

Before, an act done after a law had ended still set off the duty, which came to read "overdue": an office was said to be late with something it never owed.

## What was decided, by `0f52ww`, `shee42`, `8ghvb1`, `ssvp3f` and item 995 (3)

1. **The day.** For an event, a date, a recurrence or an item of a trigger source (a request sent, for one), it is that thing's own day. Where the due date comes first, as with a notice before a meeting, the due date decides: what is to be done before the meeting is owed before it, or not at all.
2. **Known not to have been in force then, or overridden: there is no occurrence.** It is in no list, no count of overdue duties, no live deadline and no answer about whether every duty is met.
3. **Not known: the occurrence keeps the state its dates and matches give it,** overdue and met late included, and says beside it that it isn't known whether the source was in force on that day, with why (`derivation.sourceInForce`, now asked of that day). Deadlines, recorded changes, what is told onward and watches go on as they did. Few laws in the record have a stated end or a day through which a member recorded them as in force (`zpzwpr`), so any other answer would silently drop most deadlines, an unanswered records request among them; and "overdue" only raises a question. Whether a rule was followed is another matter, and isn't touched. A question to Bob goes with this, by the coordinator.
4. **A date that may be any of several days** counts as in force, or not, only if that holds on each of them; else it isn't known (3).
5. **An event with no day known** is judged by its dates alone, as before: it may have come while the source stood.
6. **A source that ended between the act and its due date takes nothing back.** The duty arose while the rule stood.
7. **What a member recorded on an occurrence that goes is kept and told**, in `Occurrences.notOwed`, in the detail of `occurrenceAt`'s refusal, and on the duty's page.
8. **A later correction of the source's dates** is taken up at the next pass. A change recorded before is never rewritten; the pass records once that nothing is owed any more (`discharged`, cause `source_changed`), which ends the live deadline and tells the packages that listen. If the occurrence comes back, it is recorded, and noticed, anew.
9. **Practice, a dependency, a recommendation and a contract's clause** are never said to be in force or not (`shee42`, `smaexf`), so nothing changes for them.
10. **Money set against a cap** (`setAgainst`) leaves out a payment dated while the cap's source is known not to have been in force.
11. **Sight.** Whether the source was in force has two answers: as all of the record says, and as everybody reads it, without any project. The recorded changes make two lines by them. Whoever sees all that the first answer turns on is told the first line, and everybody else the second; most changes are on both. So a document that somebody can't see costs them no deadline, no "overdue" and no word of what met it, whether it ends the source or gives it back; nothing is told twice, and nothing hints that there is more. Each is told beside a change what they read of the source themselves.
12. **Who sees a part of what the answer turns on, and not all,** as with documents of two projects, is told what everybody is told, its "overdue" and its live deadline too, even where a document that they alone see says that the source had ended. That line rests on what is public alone, so it hints at nothing hidden; "overdue" only raises a question, and beside it stands what they read of the source themselves. One notice too many is the lesser harm; one too few would lose a deadline. Whoever was told that nothing is owed, by a document that they see, is told of the duty again when the whole record and what everybody reads next agree that it is owed, whichever document brings that about.
13. **What everybody may read is recorded as they read it,** though a hidden document says it too. It then doesn't go, and isn't told again, when that document is expunged.
14. **After such a hidden document is deleted,** whoever saw it still counts as having seen it, by the projects it was limited to. So the next pass tells them what others alone had been told: a deadline that passed meanwhile is noticed to them, once, as new, and nobody else hears of it. Of a document that was purged, the record no longer says who saw it: they then go by everybody's line, with its deadline and state.

## What changes for the units that rest on this

- **`slice/plans`** (`claude/sm-b8-plans`): `occurrencesFor` answers no occurrence for a day on which the source is known not to have been in force, and `transitionsFor` may end in `discharged` for one taken back; a phase that waits on such a one waits on nothing. Where it isn't known, nothing changes. On merging, its `limitsOf` in `src/rests.ts` must also count what `Rests.force` names (`by` and `events`), or `changeLimits` may let in somebody who may not see the change; of a change with `Rests.force.to` it must say that `seers` takes seeing all of those, and `others` not seeing them all; and `changeOf` must go through `transitionSight`.
- **Like cases, unit 2:** its rule 8 and its comment on `Derivation`, that an in-force answer is of the day of the read and that an old source goes on giving occurrences, no longer hold; `outside` and `notOwed` are lists apart; and it records nothing for an event that comes to lie outside, where this records `discharged`.
- **Like cases, unit 3:** acts on a day the source is known not to have been in force give no occurrence, so they are counted from the acts and not from the occurrences; those of which it isn't known are told by `derivation.sourceInForce`, without asking `obligationOf` for each day.

## Also

`slice/question-reading`'s test world passes `registerEntitiesExpunged` the randomness it takes.

## Tests

`force.cases.ts` is new: the day that decides, imprecise days, a due date that comes first, an event with no day, an unknown end that comes to be overdue with that beside it, and a source corrected, and corrected back, as seen by two members, one of whom may not see what ended it. One case walks the whole table of the two lines, eleven moves, with what each of the two is told, has as a deadline and is noticed of. Another takes documents of two projects through a first pass, a due day that passes, the deletion of each, and the one's end given back by the other's. No other test's norms had to change. `pnpm check` of the changed packages passes, and so do the cases that go through occurrences in `substrate/analysis` and in `understanding`, `reevaluation`, `case-checks`, `case-evidence`, `filings`, `action-dates` and `action-keeping` of `slice`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
