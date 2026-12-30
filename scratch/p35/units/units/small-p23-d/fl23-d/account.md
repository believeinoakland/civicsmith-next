# fl23-d: a letter's blank for what was done, filled from a document's passage, and emptied once that is expunged
Commits 01a7dc317 and 6c0588921 on claude/six-filings (over e97e6d03c). NOT pushed; no pull request. design.md is beside this file; the unit's page is
docs/engineering/slices/port/owed/fl23-d.md, with each decision and its tradeoff.

DONE (Bob, qnje2dew5, "option 2"; xr88q9, 0c0fxw)
- `act` is filled from the passages that show the act, where every reader of the letter may see their document; `from` names the document.
  Not filled: machine-read, hidden or envelope words, and a member's own observation (`yours_to_fill`).
- A member's change of it reads `from: { changed: [documents] }`, from version to version, however little of the passage is left.
- Consumer `filings-expunged` (`whenExpunged`, phase 20): empties each such blank, and each approved file with it, in every version, sent letters
  too, by the document's ground and member, each letter's own hold asked. Blank `expunged`; approval `gone: expunged`; approved and sent stay so.
- A letter's bundle leaves passages out ({{act}} stands), since the scheduler may write no version of a member's bundle: a search finds the document.
- To-do of an approved, unsent letter that was emptied: `approved_basis_moved`. Of a sent one only the page says it.
- A day, a body and a norm's citation stay (906 keeps the citation).
- FLAW FOUND AND MENDED: a document that was expunged counted as withheld from everybody (`Eyes.sees`), so no letter on a determination naming
  it could ever be approved (`text_withheld`). It goes by `thingsSeen` of slice/project-stances now (`Eyes.gone`): a document that is gone is not
  withheld from who could see it; one a cited letter was held by, too. Of a question or a determination that is gone it stays withheld, since what
  it would have to disclose can't be told; an observation expunged stays withheld too, as `thingsSeen` has rows (`untold`).

CONTRACT (94,327 bytes; was 92,683)
- `FilingsStart` takes `scheduler`. Users: app/plane (its `holds()` gives it already, no code changed). The tests' worlds of claude/six-counsel-packets
  and claude/six-plans, if they start slice/filings, need one line: `scheduler: own.scheduler`.
- `BlankFilled.from` has the arm `changed`; `briefingOf` never answers it.
- Comments alone: startFilings, BlankName, Exhibit, Approval, UnsentCode, FILINGS_TEAM_TEXTS, filingsExpungedUnderHold, textsResting; two head rules.
- `exhibitsFor`, `disclosuresFor`, `stampFor`, `briefingOf` keep their types and words. TWO ANSWER OTHERWISE: `exhibitsFor` leaves out a piece whose
  document was expunged without `withheld`, for who could see it; `briefingOf` fills `act`.
- edge/words: nothing to change. Tables: two new (`declareExpungedTables`), and one form of `drawn`; the package is not on main, so no migration.

NOTICES taken, to close with the pull request: naxjzfdbt (xr88q9), and ntgfk1rjj (0c0fxw) in its newest form.

CHECKS: `pnpm check packages/slice/filings packages/app/plane packages/edge/words` passes (189 tasks); Biome ended by itself; key lists agree.
Tests: one new case in expunging.cases (the whole way, by the ops), one in readers.cases, a step in sentences.cases, and given.cases changed where `act` was unfilled.

FOR WHOEVER LANDS
- main is NOT merged. A trial merge has 9 conflicts (compose.ts, own.ts, 5 files of slice/network, slice/projects' world, tools/world-drafts): this
  side is right in each but compose.ts, where neither stub of case-checks belongs (dates.ts fills `registerOutwardActs`; main leaves the slot of
  determinations empty on purpose). And `SlotMoved` of case-checks (895) wants `expunged`, which slice/action-dates and
  slice/success-records in this branch don't give: the program doesn't type-check on main until their branches' newer commits are in.
- A PURGE RIGHT AFTER THE EXPUNGING, before the consumer's first run, empties the letters only with 906 (`wholeExpunging`), which this branch lacks.
  Tried in a throwaway merge with main, where a case of it passed; no such case is in the repository.

POSSIBLE QUESTION FOR BOB (xr88q9 says it "is still to be settled"): does the emptying reach a letter already sent, and the copy kept of what was sent?
Built by the task and by his "option 2" ("the letters that quote it"): the sent letter's blank and approved file here are emptied; the document
captured as sent is untouched, being its own package's to expunge. Recommendation: keep that. To leave sent letters whole is a small change
(`filingsExpunged`, `copies`).
NOT TESTED: that a machine-read or hidden passage, or an observation, leaves the blank open; the feed under a hold for this path.
