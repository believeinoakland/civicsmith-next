FOUND BEYOND THE SIX, each in a flaw notice raised today: `n9mqv0s0c` (slice/looks `SubjectSeen`: `readFrontier` gives the assistant the words of every reference a reading carries), `ng824g28q` (slice/register-imports `ImportReading`: a file's headings and what it says it covers), `nzyzy66w2` (intake/text `keptFrom`: a redacted copy of a kept standard has other bytes, so the assistant reads it; so with a register's kept part). The last was first added to `ntcysax42`, which was closed by 926 with it unmended, so it is raised again.
Unit flb2-kept, branch claude/sm-b2-kept, committed, not pushed, no pull request. origin/main as of 926 is merged in.

DONE
- The reader list: design.md in this folder (478 ops that admit the assistant, a stranger or the operator, by loading every contract; who imports each reader). What lasts is in docs/engineering/slices/port/owed/flb2-kept.md, "Every reader".
- Six mended by `keptFrom` of intake/text; a member, signed in or away, and the scheduler get what they got:
  - slice/sweeps: `held.words` is null. slice/follow-readings: `compareVersions` gives counts and no row, `portalEntries` no words nor `later`; and `rowsLeftOut`, not in the notice, no key or number.
  - slice/registers: rows left out in `searchRegisters`, `readRow`, `rowsBetween`, `rowsOfReading`; a file's own words in `SourceFile`.
  - substrate/analysis: of a kept table no recipe, steps or listed figures; `says` of a cited figure null; workbook cells; trial, suggestion and export refused `not_a_session`.
  - substrate/money: `FactStanding` words and passage null, the standing told. substrate/ties: connections without kept references.
- app/plane starts, model texts and edge/words in step. In step because the type forced it: slice/export (`standing_in_words`), ui/subjects, tools/world-analysis, tools/world-standing-acts, test worlds of slice/register-imports, case-checks, case-preparation.

TESTS: one existing case lengthened per package (two each in follow-readings and analysis). `pnpm check` passed after the merge of main on the six, slice/export, app/plane, edge/words, ui/subjects: 201 tasks, none failed. Before that merge it also passed on slice/register-imports, case-checks, case-preparation. The first run failed once: slice/export's world left money's new slot unfilled; mended there. Other test worlds that start money by hand leave the slot unfilled too: their dependents' tests were not run here, `ci` does. No new test for: the lint and recompute lists of a workbook whose own document is kept, `rowsLeftOut`, a kept proposal's standing, a register file's own words.

CONTRACT CHANGES, users: Must act none for each (the page lists them; `canon merged --dry-run` raises no notice)
- `membersOnly` on `Calculation`, `Workbook`, `Connection`, `RowVersion`, `SourceFile`, a variant of `FactStanding`, and the answers of the reads above; `not_a_session` on `trialEvaluation`, `suggestResolution`, `exportCalculation`, `searchRegisters`, `readRow`, `rowsBetween`.
- Starts: `SweepsStart.text`, `RegistersStart.text`, `AnalysisStart.keptFrom` (required). New slots `registerKeptReader` in substrate/money and substrate/ties. Comments alone: `calculationForCase`, `connectionFrom`, `LinkPassed`, `PortalEntry`, `RowLeftOut`, `RenderingWithheld`.

NOTICES to close with the pull request: `nh2xfqeqs`, `n4v6swqf7`, `nbnvd8dr9`, `n07h8sw8j`, `ny5j1sk55`, `nec5t75vb`.
- `n9kde17j9`, `nrcjc7ryx`, `nk7v8fv17` (item 881, numbers that look like figures): read; I found nothing they ask of these three packages, which look for numbers by `contactFinder` alone. Whoever lands closes them if they agree.
- Not taken: `n0yvv2abf` (analysis; nobody's branch that I saw), `nbpt7z43f`, `nyf25jxyw` (on claude/sm-22-j): what stays of an expunged document. They and those on packages beneath are printed by `canon notices --below`.

DECISIONS, with the tradeoff
- Two notices were partly wrong as read in the code: `openAnalysisProposals` answers members alone, so nothing was needed; and the assistant is refused every register read as `assisted_waits`, so rows didn't leak there. The registers' rule is built all the same, as the task says, and tested by a caller without a session.
- A kept calculation still tells its result, count and span of days. Its steps go whole, those over other inputs too, since a step doesn't say which input it is of.
- ties: that two documents are connected through an entity is still told, as the notice asks. So the assistant learns that a kept text names that entity, which claude/sm-b2-x keeps from it elsewhere. Look at this before landing: leaving such connections out would be the stricter reading.
- Words held without their place are kept by the whole document. A slot in money and ties, not a start field, since some 25 worlds start them; unfilled it is closed.
- registers: `membersOnly` is said of the files searched, before a row is looked at, or it would tell that a kept row matched.
- slice/export: a copy asked for by the operator's key leaves the quoted words of a kept standing out of the rendering; an administrator's own session gets them.

FOR WHOEVER LANDS: no conflict with claude/sm-22-j or claude/sm-b2-x by a trial merge before main was merged in (`git merge-tree`); try again. app/plane will hold three items named `registerKeptReader`: money's and ties' are imported here as `registerKeptInMoney`, `registerKeptInTies`. When claude/sm-b2-x is in, its page's line on ties is met.
QUESTIONS FOR BOB: none.
