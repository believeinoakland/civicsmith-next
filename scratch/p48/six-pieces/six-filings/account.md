# claude/six-filings: slice/filings, written whole from its contract (parts 1 to 5), and started by app/plane
Nothing waits but the merge order: it lands after claude/w14-action-dates (merged in here at d307038fd, with w14-action, w14-litigation-holds,
w13-case-preparation, w13-case-checks). origin/main is merged in at abfbb7ef9.

DONE
1. The spine: 21 tables, two types of bundle, sight (Eyes), one spelling, positions, expunging, the feed, the rebuild; words of an
   action, a stake and a publisher emptied here on the same member's act.
2. Templates: the library, starters read from the profile, versions, reviews, the label.
3. What the record gives: blanks with their source, points, exhibits, disclosures once each, the stamp, what moved, briefings.
4. Sentences: the one splitter, the one check, pointings, resolutions, cites kept unseen, own words, proposals.
5. Texts: preparing, revising, one judge of an approval, the approved file, taking back, sending, signatures, the hold notice, the To-do, lists.
6. This turn:
   - app/plane starts it after slice/action-dates (compose.ts, own.ts, filings.ts, holds.ts), with every slot, feed, list and rebuild.
   - A finding not yet published bears out what a calculation or an occurrence of a duty that it rests on says (src/worked-out.ts), by
     `analysis` and `obligations` in FilingsStart, as the coordinator decided. One case shows both, in test/sentences.
   - A page of a text whose action rests on a determination asked slice/action and slice/determinations the same thing a dozen times.
     Each is asked once in a moment now (`State.once`, src/state.ts); `State.moved` ends the moment at a wait, a transaction, an op's
     start, and after recordSentFor. The checker should read these two, since a stale read would be a fault.
   - The tests' stand-ins for slice/network and slice/standing-acts are gone: they run over the real ones (tools/world-drafts gives
     public-read and the network), and tools/workers-test is as main has it. test/workers/family.ts starts the real case-preparation.
   - One case of test/texts (what refuses an approval) failed twice on this loaded machine, past the platform's 30 seconds for one
     storage operation. I took a CPU profile of that run, twice, to find why (kept nowhere in the repository); hence `State.once`. The acts of
     test/workers/saying.ts are parted now by a timer of 0, as tools/workers-test's README says.
   - tests' world of slice/projects: one line, since main (887) and claude/w13-case-preparation met in what slice/network is started with.
edge/words: 13 acts, the item, two facts, language_unread; four existing sentences mended that said otherwise than the canon.

CHECKS: `pnpm check packages/slice/filings packages/app/plane packages/edge/words packages/slice/restore` passes whole at 033221721 (190 tasks);
what came after is documents.
Biome ended by itself on the changed folders. The key lists agree with the canon.

CONTRACT CHANGES: `FilingsStart` takes `analysis` and `obligations` (user app/plane: done here). `PointedOut.by` of a proposal has
`machine` (user edge/words: nothing to do). Else every item is bound as it stood. Must act: none. What `canon merged --dry-run` says it
would raise (slice/escalation on OutwardActSource, slice/action-dates on armActions) comes from the branches merged in.

NOTICES taken, to close with the pull request's number: nhhkz177h, ny5y1n583 (its part; slice/counsel-packets' is the next unit's), n04wdshqh,
nb42zqkk4, nd769mwqm, n4n4mt5xs, n0eydwcsg, ntgfk1rjj, nycr84pmv, npkrne1nr, nn26qb5gn, nt6ptzn01. Raised by part 2: nw709wcjr.

DECISIONS, each with its tradeoff: docs/engineering/slices/port/owed/six-filings.md, "Decided". Those a reader may question:
- A page gives the words with the blanks in them and each value beside; sentences are read filled.
- A blank's value given back letter for letter keeps its source; one the member doesn't state is read from the record anew.
- A colleague gets an approved file whole or not at all, judged by what the action rested on then and rests on now.
- A date for an answer is printed only while it is pending; an action's expunged stake is printed as a line with no words.
- An occurrence of a duty is read as it stands when the text is; that it is overdue or was met late is told by its days, not by a word.
- slice/restore's test list is unchanged: nothing beneath this package is in it.

SAID PLAINLY, FOR THE CHECKER
- test/workers/family.ts is made from test/workers/world.ts of slice/action-dates. I opened that file, tools/world-drafts and the first
  lines of a few packages' tests to see how a world starts what stands beneath; no source of another package but app/plane and edge/words.
- A date that goes by an event hidden from the caller (`dates()` of src/blanks.ts, `answerBy` of src/lines.ts) has no case, since no
  helper of a world makes such an event. A calculation withheld from the reader of a finding has none either.
- Nothing was measured on the phrasings.
- contract.ts is 92,362 bytes, some 2,400 past the size at which a cut is looked at (the page of the contracts let 1,900 stand).

POSSIBLE QUESTIONS FOR BOB: none.
