# `slice/standing`: report on the code

23 December 2026, branch `claude/s-standing`. Written to the contract as merged, over the real packages below it. How it is built is in the package's `CLAUDE.md`.

**Done.** Every item of the contract is bound: asking, changing, stopping and clearing a question; its looks and what turned up; the slot for the assistant's reading; the queue's three kinds of item; what `slice/following` asks; and removal with a document. 2,394 lines in 18 files.

**No rebuild and no resting reader.** No table is made from another and none is exported, so there is nothing to rebuild; after a copy is put back a team has no standing questions, as its contract says. What a question knows of a document is shown by that document's sight, so limiting one hides it (`OWED.md` names no reader for this package).

## Contract changes

No signature changed that has code above it. The packages that name this one (`slice/assistant` alone) type-check.

| Item | Change | Why | Users |
|---|---|---|---|
| `startStanding` | the detail is `{ package, packageCode }` | `code` met the refusal's own, as elsewhere | the composition root |
| `StandingConsumer` | words alone: a look that could not be made is tried again the next day | a monthly question would lose a month to a passing fault | none |
| `StandingLook` | words alone: what is in a look's reach | `whole` must mean one thing | none |
| `StandingReader` | words alone: `reading_ended` says nothing of the next reading; any other code, that the assistant no longer reads for the question | `no_longer_read` could not be told from one failed reading otherwise | `slice/assistant` (`standingReading`): its `NotRead` already has these meanings |

## Tests

**50 here:** 48 cases in workerd, over real capture, reading, the index and find, and 2 on what is declared; besides the type tests. All pass; `biome check` is clean and no citation is stale.

*Old tests:* the 27 of `standing`, `standingfind` and `endset`, read by title, and the module read whole. None copied, since they call the old wire. 13 stand in substance and are proved anew (the author's alone, due by local day, new by key, a first look tells nothing, once in the queue, no account needed, 500 at once, a refused scope told, the end moved and its refusals). 14 dropped: which account pays and keep-away (`slice/assistant`'s), the answerer, relays and listeners, a selection frozen, a duty's change of state (decided against in the notes, 9 and 11).

*Not tested:* a record of real size, memory and time in a deployed Worker (10,000 records are the most here); the real reader, which has no code; the codes `op_not_owned` and `op_name_taken`; a page of news cut short because 5,000 things were judged.

## Notices taken

Both open: `naayh27md` (`7z23py`: nothing of an answer or a verdict on one is kept here) and `nt80bgdzc` (`n8zqgv`: its new exception is of scans alone). Neither asks for code.

## Decided here, each with its tradeoff

1. **A look with a lane that could not be read was not made:** nothing of it is known or told, and it is tried the next day. *Against:* what the other lanes found waits; and a lane broken for good keeps the question silent, which its Status item says.
2. **`whole` is strict about text:** a document in scope that is unread, held, damaged or read in part makes a look not whole; one of which no bytes are held does not. *Against:* a record with one unreadable scan never has a whole look of passages.
3. **A question's turns are counted from the day it was asked, or its cadence changed.** A turn already due is still taken.
4. **A look keeps its findings under its number until it ends;** one dropped, or overtaken by the last day, leaves nothing. *Against:* what a long look had found on the last evening is not told.
5. **Of a baseline, and of what is past 500, only keys and ids are kept,** no place. *Against:* where a match past 500 stands can't be shown.
6. **40 pages a run, 10 for one question, 3 within the member's act.** Chosen, not measured.
7. **Every write is attributed to the package,** not the member, since the store logs who wrote. *Against:* that log can't say whose act it was; the question's row can.
8. **Any refusal but `reading_ended` shows as `unable`, though news is still handed over,** so it mends by itself. *Against:* an account at its limit for a day raises "no longer reads" until the next reading.
9. **The queue's items carry a count and not the things' titles,** which this package doesn't hold. *Against:* the screen reads them by `standingNews`.
10. **An item is filed under its project or question only while its member sees that.**
11. **A close that fails is asked again hourly; a claim lasts 15 minutes; a hold is asked of again daily.**
12. **A day is read in UTC where the profiles state no zone.** *Against:* find reads none there.
13. **An ask longer than 100,000 characters of JSON is `arguments_malformed`:** no ask within find's own bounds comes near it.
14. **Expunging a document starts every look under way again,** since a position is opaque and may name it.

## Questions

None for Bob, and none technical left open. For the screen: an empty search is accepted, since find accepts it; it finds nothing, and its looks are never whole.

## Left for others

- **The composition root:** `awayCredentials`; `slice/inquiry`'s `questionCheck`; `positionReader`; `slice/bias`' order of work; this package among capture's `forgetters`; `STANDING_ITEMS`; `standingWatches` to `registerStandingQuestions`; `standingReading` to `registerStandingReader`, before the scheduler starts. Started after find.
- **`slice/assistant`:** its reader, with its code.
- **`slice/action`:** the check of holds must answer when asked of a project's id as a bundle, which is how a question over a project asks (its contract already does).
- **The edge:** words for the three kinds of item, their eight codes, and the codes of a look that was not made.
- **`OWED.md`:** its row "`slice/standing`: its code" is met.
