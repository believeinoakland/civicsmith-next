fl22-m: built and committed on claude/sm-22-m (e5bd15ab9, local, not pushed). NOT READY TO LAND: one known fault is left, nh2xfqeqs. left.md beside this says what is to do.

**Done**
- Merged origin/claude/sm-b2-x (J with it) and origin/claude/sm-22-l into origin/main b895a8f0b. The only conflicts were in slice/determinations (comments of contract.ts, a constant in the tests' support): main's side was kept, since L changes nothing there of its own.
- substrate/datasets (n3j4w5ps3): consumer `datasets-expunged`, phase 28 (src/expunged.ts).
- substrate/analysis (n0yvv2abf): consumer `analysis-expunged`, phase 27 (src/expunged.ts, src/behind.ts).
- app/plane (nskt0cra0): registers entities, people, money and norm-binding (nm0cjpkhb); no two consumers share a name, and no dimension reads the feed of deletions by itself (grep).
- substrate/obligations (nkx9tt3h6): `occurrencesFor`. app/plane: `curesWorked` moved to src/cures.ts, with a plain test over a feed made up in the test; it shows which acts count, not a run through slice/determinations.
- (c) slice/determinations: nothing changed. The task's premise is out of date: main has `officesReadFor` in place of `officeActsMark`, and standing.cases.ts already shows a first confirmation at which the breach stays live.
- Checks: `pnpm check` of datasets, analysis, obligations, app/plane, edge/words and tools/world-analysis passes on the code as committed. New cases: one in datasets, two in analysis (removal; who is told), an assertion in obligations' occurrence-at case, one test in app/plane. They found two mistakes of mine, mended: entities' record bound twice stopped the program from starting, and the scheduler's call was refused its events.

**Not done, or not proven**
- nh2xfqeqs (the assistant is given rows of tables kept inside the team by five reads of analysis): not begun, for want of room in this worker.
- neh36vsrc and n9kde17j9 (a new sentence in vkn739): I didn't compare them with the code.
- No case shows, in either package, a confidential removal held up by a litigation hold and tried again, a document purged before the first run, or a team's copy put back. These rest on `whenExpunged` and on reading. Nor is there a case for money facts whose crosswalk alone goes, or for a proposal decided before.
- I read none of the commits named for the blind checker.

**Contract changes and users**
- datasets: `DatasetsStart.money` (app/plane, tools/world-analysis, the two test supports: in step); new `DatasetsUnderHold`, `datasetsExpungedUnderHold`.
- analysis (96,963 bytes, was 97,016): new `AnalysisUnderHold`, `analysisExpungedUnderHold`; `staleSince` also tells a calculation gone with its document (reevaluation, question-reading, case-checks: nothing to do); src/declare.ts is imported whole, which changes no item.
- obligations: new `occurrencesFor`; must act: slice/plans, `readFrom` of src/phases.ts.
- The two feeds go to app/plane once slice/litigation-holds is on main.

**Where the common design was departed from**
- What rests on a document is noted as each calculation, evidence and proposal is written, not when the document is marked: by then nothing beneath answers for it.
- A table's rows go in one statement, not in pieces. They were written in one turn within a bound; pieces would leave a tombstone a row. Not measured.
- A frozen table of uses goes too when a document that alone states something of it is expunged: the like of the flaw, not in the notice.

**Decisions with tradeoffs** (whole in docs/engineering/slices/port/owed/fl22-m.md)
- A table's key stays, though it is a digest of its bytes, since draws, visits and calculations name it so; it also stands in the tombstone of its rows.
- Rows of several documents or none go by the whole store's hold: any hold in the team delays a confidential removal of a table's rows.
- Facts go when no adoption of their binding stands, though another document still holds the table's rows; nobody saw them, and a new adoption writes them again.
- A calculation is emptied whole, with what other documents gave to it, and marked gone for good.
- Where all that stood behind a calculation can't be told, its going is told to the scheduler's call alone.

**Questions for Bob:** none. **Technical question for the checker:** may the table's key stay in a tombstone (`d5kpaf`: never the content)? I took it so, as the task has the rows go "by its key".
