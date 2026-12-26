# Account: w5-analysis-contracts

Done, committed on claude/w5-analysis-contracts, not pushed (the task doesn't ask for it): three papers in /home/user/w5-analysis-contracts/docs/engineering/slices/splits/contracts/ (substrate-datasets.ts, substrate-analysis.ts, substrate-patterns.ts) and the page docs/engineering/slices/port/owed/w5-analysis-contracts.md. Nothing under packages/.

**Sizes** (formatted / bound): datasets 53,688 / 55,308; analysis 69,082 / 71,207; patterns 12,784 / 13,394. Before (c): datasets 51,678 and analysis 76,827 bound. With patterns in it analysis would be 80,369: two checkers. I cut patterns out (the drawing's next cut), so each has one checker. Tradeoff: a package, a canon entry and a start more.

**Shown by script** (scratch folder: build.mjs, *.plan.mjs; `node build.mjs --cut`): all 178 source items stand in exactly one paper, 150 unchanged, 28 changed (each with its reason in log.json); RegistrationRefused is in all three, registerHypothesisTest in two. The three type-check with the papers of norms, norm-binding, organisations, people and interest-checks in a scratch copy; the two errors left there are in other packages' src (obligations gives `binds` the old handle, as its users' job will mend; found/jurisdictions). No test run: nothing to test. main's contracts of analysis and datasets hadn't changed when I finished.

**New items.** datasets: its package, readings, handle, start; tableWhole, setWhole, drawWhole, countedOf, supersessionsOf, supersessionSeen, takeUpTable, datasetsOutside (user: analysis); datasetsResting (app/plane); ops tablesHeld, readDraw, drawsFrom (ui/subjects); TableGiven, MoneyRolesGiven, ObservedGiven. analysis: WorkbookUnchecked, CalculationGiven, WorkbookGiven. patterns: its package, readings, handle, start; patternNoticedBy (slice/understanding).

**Changed items, beyond names of packages.** recordDraw, RecordedDraw, Visit, Estimate, SetUnknown (a table's rows; ui/subjects); acceptCalculation, RecomputeDiffers, Recompute.differing (ui/subjects, edge/words); LintKind, Workbook without lintNotChecked (never on main); PatternResult.found; PatternUnknown; AnalysisStart (datasets and bindings in; entities, organisations, contribute out, which nothing there reads).

**Notices taken on paper, open until the code lands:** n72b7t8zg (datasets); ndr821k2t, n6a7ev269, n89fb96g0, nsj5sx3s1, ncn421v2n (analysis). None raised.

**Decisions, each with its tradeoff**
1. A workbook "agrees" at acceptance only on the outcome `agrees`; checked in part or not at all is `workbook_unchecked`. A workbook with one function the engine lacks can't be accepted; it is still read and cited.
2. `Recompute.differing` lists the first 20 cells, since kernel/ops carries nothing of a refusal but `items` and why. A field more. The same limit holds for every "the detail names" in some 65 contracts: a refusal's detail reaches no caller through ops. I raised nothing on it; the coordinator may want to look.
3. `00123`, or more than 15 digits, is no "number kept as text". An identifier such as 12345 still is one.
4. A draw is unseen as soon as one visit's testimony or exhibit is, everywhere (77a2gt), also for a calculation over a draw without a question, which today is shown. Slightly more is withheld.
5. countedOf joins sight, grade, document and fingerprint in one read, so each has one holder; the drawing's promise on projects is left out, since kernel/authority holds that fact.
6. takeUpTable takes no hold, unlike takeUpInNorms: it writes nothing declareTable would refuse. After the last wait it asks everything again, so nothing is declared twice.
7. A supersession crosses as an opaque id, asked under sight at each read; the unsighted list is marked internal.
8. A consumer and a roster source go by their package's name (datasets-money-ingest, `datasets`, `patterns`).
9. edge/words keeps one vocabulary of codes, `analysis`, for the pieces, so ui/subjects needn't move.

**What the units that move the code must know** (whole in the page, "Owes")
- New handles: Datasets is taken by substrate/analysis alone; Patterns by slice/understanding (a contract alone); no slice's src changes.
- Worlds that must start datasets: substrate/analysis, slice/case-drafts, contradiction, docket, import, inquiry, steps, and tools/world; slice/restore's list gets two lines. Patterns: no world.
- Two jobs bring the users into step: (1) tools/world-analysis (it can't stand in tools/world: a circle), tools/world by it, substrate/patterns as a name, the package declarations and readings in app/plane's and slice/restore's lists; (2) the six worlds, after the users of norms, whose job opens the same files.
- Then one pull request with datasets, analysis and patterns, built in that order, app/plane, edge/words and the two tools. Datasets can't land alone: analysis reads its tables by SQL today. ORDER.md's row: 3 + 7 + 4.
- Seen in the code, not run: kernel/store refuses a row over 2,098,176 bytes, and freezeSet's promised 100,000 ids take 2.9 MB as one value; so a draw's sample, an ingest's rows, a workbook's envelope and a calculation's facts can pass it. Each is to be kept in runs. No notice raised, since it is of this family; it stands under "Owes".

**Possible question for Bob** (on 2r71bh; the words are at the end of the page's "For the canon"; not raised in the viewer, as the task leaves that to whoever lands this): dd3db8 has every acceptance rest on a recompute, and 2r71bh says no act anywhere is refused because a workbook was not recomputed, or differed. Both were entered from one specification the same day, two minutes apart, so I did not take either as the later. Built as the task and n89fb96g0 ask: refuse. Consequence to tell him: the worker is off until an administrator turns it on, so until then no spreadsheet can be accepted. Recommended: refuse, since an acceptance can't be taken back.

Technical questions: none open.
