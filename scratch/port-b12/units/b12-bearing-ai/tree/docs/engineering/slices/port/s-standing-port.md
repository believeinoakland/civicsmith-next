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

Four, all closed by the pull request, none asking for code: `naayh27md` (`7z23py`: nothing of an answer or a verdict on one is kept here) and `nt80bgdzc` (`n8zqgv`: its new exception is of scans alone); `nce0wg8m7` and `nh4kmjbyb` (find's `FindKind` and `MatchKey`: their comments were only wrapped anew).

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

**`slice/assistant` must give,** in its code, `standingReading(assistant)`: a `StandingReader` of four parts.

- `allow`: within the member's own act, opens the run that will read for the question until its last day, or answers the one there is with the new day.
- `read`: has that run read the news; given again for the same news, it reads once. Never after the last day.
- `ended`: tells how each reading ended, never what was answered. `reading_ended` for one reading that failed; any other code only where it no longer reads for the question, since the member is then told so.
- `end`: closes the run, and answers the same given again or where there is none. This package asks hourly until it is accepted.

Until then every question runs without a reader and says `reader_absent`.

**The composition root must give,** after `slice/find` has started:

- to `startStanding`: `awayCredentials`, which only this package and `slice/publication` get; `slice/inquiry`'s `questionCheck`; the `positionReader` of `kernel/authority`'s contract; `slice/bias`' order of work; the active member, the jurisdiction, the clock and randomness, as elsewhere;
- this package among capture's `forgetters`, and `STANDING_ITEMS` in the catalog of items;
- `standingWatches` to `slice/following`'s `registerStandingQuestions`;
- `standingReading` to `registerStandingReader`, before the scheduler starts.

It reads `packageCode` when a start is refused. There is no rebuild and no resting reader to register.

**Others:**

- **`slice/action`,** in its code: the check of holds must answer when asked of a project's id as a bundle, which is how a question over a project asks. Its contract already does.
- **`edge/words` and the screens:** words for the three kinds of item, their eight codes, the codes of a look that was not made, and `reader_failed`.
- **`slice/content`:** a registration that tells of an observation expunged ("Fixes", V11).

## Fixes

23 December 2026, from the blind verifier's findings (`s-standing-verify.md`). Eight fixed, V10 among them, two rejected, and V8 fixed in one half and rejected in the other. The package now has **69 tests**, 19 of them new: 67 cases in workerd and 2 in plain Node. All pass.

| Finding | | Why |
|---|---|---|
| V1 | fixed | A new cadence leaves the next-day retry of a look that failed as it was, as it does a turn already due |
| V2 | fixed | News is with the reader while its claim runs, so a question that ends meanwhile leaves it waiting: told once, by what came of it. One whose handing broke off is a list once the claim has run out, at most 15 minutes, and stays one |
| V3 | fixed | A reader that throws within a member's act is answered `reader_failed`, and a close that throws is asked again like one refused; the act stands and the alarm is set. In the consumer, one that throws no longer holds up the other news; it is still reported as a throw |
| V4 | fixed | `reader_absent` is worked out at each read and never written on a question. Once there is a reader, one not yet allowed says `reading_ended`. News already told keeps the reason it had then |
| V5 | fixed | A question that had to leave a match out stays full for good. One that left nothing out has room again after an expunging |
| V6 | fixed | A close still owed is forgotten only once `allow` is accepted |
| V7 | fixed | A position is the question's place and the code's, so it holds though the trouble is over |
| V8, full | fixed | Whether a question is full is a mark on its row, and no longer a count |
| V8, `JUDGED_MAX` | rejected | Hidden news is left out of the count on purpose. Counted, it would cut a page short and tell that there is some, which `ItemsRead` forbids in a page's length and its `next` alike (`m3nb22`). `STANDING_LIMITS` bounds it. The comment now says so |
| V9 | rejected | The contract settles it: `NotLooked` holds "that a lane it asks could not be read", and of a look that was not made nothing is known or told. Its member is told so with a reason (`8ghvb1`) |
| V10 | fixed | Each is now shown, but for `dry_run_mismatch` and `standing_check_mismatch`: this package declares and provides its own ops alike, so neither can arise (`2nzkzj`). `op_name_taken` can arise only where another package takes one of these names; it is passed on by the line that passes on `op_not_owned`, which has a test |
| V11 | rejected | Owed by `slice/content`: this contract promises removal of documents alone, and nothing tells this package that an observation was expunged. What is left is an id, shown to nobody |

**Contract changes.** No package but `slice/assistant` uses this contract, and it uses neither item; it type-checks.

| Item | Change | Why |
|---|---|---|
| `ReaderFailed` (`reader_failed`) | new; a `why` of `ReadingAllowed` and of `NewsRead` | V3: `askStanding` promises to say why the assistant cannot read, and a throw has no code |
| `NewsRead` | its `why` names `ReaderAbsent` too | it already answered it |
| `STANDING_LIMITS` | words alone: a match past the most is told neither then nor later | V5 |

**Tradeoffs.** V5: a question that left something out never tells again, though much of what it knew is expunged; its member is told so, and asks another. V2: a list may come up to 15 minutes after the last day, where a handing broke off. V3: a defect of the reader within a member's act shows as its code and is in no log.

**Owed, for `OWED.md`:** `slice/content` offers a registration that tells of an observation expunged, in the same transaction, as `registerDocumentForgetter` does for a document (`2tmbhk`). This package then removes its id from what each question knows; `slice/find`'s selections may want it too. *Blocks:* nothing.

**The edge** also needs words for `reader_failed`.

**Possible questions for Bob:** none.

## Landing

Merged with `main` at pull request 293 (`slice/inquiry`), 23 December 2026: no conflict, no package that both sides changed, and the whole tree type-checks. So no test was run again here; `ci` runs them.

Nothing left for others was both small and settled. A registration that tells of an observation expunged is a new promise of `slice/content`'s contract, with its own refusals and its place in the expunging's transaction; until there is one, what stays here is an id shown to nobody.

## Text for harvest map §6

Recorded as item 405, corrected against the code and the canon first.

> **A member's standing questions, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-standing-port.md`, which holds every other point with its tradeoff). (a) *A look with a part that could not be read counts as not made:* nothing of it is told, its member is told why, and it is tried again the next day. *Tradeoff:* what the other parts found waits, for as long as that part stays broken. (b) *Read by the session:* a look is "whole" only if every document in reach whose file is held was read whole. *Tradeoff:* a record with one unreadable scan never has a whole look of passages. (c) *A question knows at most 10,000 things (item 372 (9) (h)); one that had to leave a match out never tells of anything new again,* since what was left out can't be told from what is new. Its member is told, and asks another. So `84jpq6`'s "told once when something new turns up" holds up to that number. (d) *A look that the last day overtakes is dropped.* *Tradeoff:* what it had found that evening is not told. (e) *News handed to the assistant is told once, by what came of it.* *Tradeoff:* where the handing broke off, the member's list may come 15 minutes late. (f) *Where the assistant fails for any reason but one reading's end, the member is told it no longer reads,* though the next news is still handed to it. *Tradeoff:* a passing limit looks lasting until the next reading. (g) *The store's log names the package as the writer, not the member,* since the question is private to its member. *Tradeoff:* only the question's own row says whose it is.
