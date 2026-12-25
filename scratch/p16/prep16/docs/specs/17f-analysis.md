# Analysis: numbers a finding can rest on

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Capability_Ladders_v0_1.md` §1, §2, §3, §8 (analysis), §6B.5 and §6C.5 (patterns of application), §10 | The plan's reference, written 5 October 2026 and amended to 21 October 2026. The targets are Bob's. Rungs not yet built are "planned, not held" | Whole. The status and amendment paragraphs at the head were skimmed |
| `build/requirements/calculations.md` | In force. Its status line marks spot-check visits, the estimate over them and several later repairs "not yet met" | Whole |
| `build/requirements/workbooks.md` | In force; entered "on GO with conditions". Its status line marks R1, R2, R20 and R21 (the size bounds and a workbook held whole up to 250,000 cells) "not yet met" | Whole |
| `build/requirements/calc-grammar.md` | In force | "Purpose" whole; the requirement lines that list the grammar's steps were also read. The rest was not |
| `build/requirements/standards.md`, `conformance.md` | In force | Not whole: read for where they meet analysis (targets, measures, binding, a measure set beside a norm). Corrections on 17 December added standards R34 and R43 |
| Bob's decisions of 17 December 2026 | Decided | From the harvest map |

This spec sits under construct 17. Money facts, time and people are stated in their own specs; they appear here only where analysis touches them. "Norm" here is the word fixed on 17 December 2026 for what the canon calls a "standard" in its wide sense; see `17e-norms.md`.

## What it is

Analysis turns cited figures and datasets into numbers a finding can rest on: counts, totals, shares with their denominators, threshold tests, budget against actuals, fund flows across fiscal years.

It is one record object, the calculation, with two ways of computing. A recipe is written in a small closed grammar that the system evaluates. A workbook is a member's own spreadsheet, bound to its sources and recomputed by a second engine.

"The machine proposes; only the evaluator computes; only a member adopts."

## Why it matters

- Bob asked that analysis happen both in code and in spreadsheets.
- Every number a case relies on must recompute without Civicsmith. A stranger's checker recomputes it.
- The known failures of spreadsheet analysis are what the rules answer: a range that stops short of its data, silent type conversion, engines that disagree, a sample read as a census, a figure with no denominator.
- A number is where a machine could most easily put something into the record that nobody computed. The rules are written to prevent it.

## Terms

| Term | Meaning |
|---|---|
| Calculation | A recorded computation: its question, terms, period, inputs, recipe, method, results with denominators, and grade facts |
| Recipe | The steps of a calculation, written as data in the closed grammar |
| Method version | The version of the grammar a recipe is evaluated under |
| Result key | The fingerprint of recipe, inputs and method version together. A stored result is found by it |
| Input | A declared table, money facts, a cited figure, another calculation, a frozen record set, or a recorded draw |
| Table | A captured dataset held in canonical form with a declared schema, identified by the fingerprint of its canonical bytes |
| Role | What a column means, from a closed list: a money role, a person or entity key, a roster role |
| Vintage | The period for which one version of a table is the valid one |
| Figure | A number read exactly as the source printed it, held as an exact decimal with its unit, currency and precision |
| Denominator | What a share or a ratio is out of. Always carried with the result |
| Frozen set | The ids a saved query answered at one moment, kept with a fingerprint so a count over the record can be reproduced |
| Draw | A recorded random selection from a frozen set, reproducible from its seed |
| Visit | A member's firsthand check of one drawn item, recorded as testimony |
| Ranking | An ordering by one stated, measured quantity, or, for things other than people, by a combined measure with its formula shown beside it (rule 65) |
| Pattern | A shipped, data-defined computation the machine runs on its own. Its results are signals, not facts |
| Signal | A machine's judgement-like output. Labelled, kept apart, never cited |
| Workbook | A calculation whose engine is a member's analysis spreadsheet: one `CALC-` object, held as a capture of the team's record and keyed by its captured file, naming as its focus the project it was made in, if any |
| Binding | A tie from a rectangle of a workbook's input cells to a source: a range of a declared table or a cited figure |
| Lint | A check of a workbook for the usual spreadsheet defects. It blocks nothing |

## Rules

**What a calculation is**

1. A calculation is one kind of record object, a `CALC-` object. Recipes and workbooks are two engines of one construct, with one way of being cited, one grade rule, and one way of being carried in a case. A workbook is a calculation, not a second object; there is no separate workbook identity (Bob, 17 December 2026 (harvest map §6, item 54)).
1a. A calculation records its engine, recipe or workbook. A workbook calculation is keyed by its captured file, cited by content address, never by its project.
2. A calculation records its question, terms, period, inputs, engine, recipe, kind, method version, method note, and as its focus the project it was made in, if any.
3. Only the evaluator computes. Every stored number is the evaluator's result over held inputs. No number is taken from a caller's field or from a model.
4. A number a model states in conversation is labelled as derived and is not stored. It is kept only by becoming a recipe.
5. No input and no threshold may name a hypothesis. A calculation rests on facts.
6. No wording of any result uses "breach", "violation", "diverted", "misused", or a score's word.

**The recipe grammar**

7. The grammar is closed. Its steps are: select, count, sum, difference, ratio, share, team, span, compare, round, join, sort. Anything else is refused, naming the step.
7a. A sort orders rows by one numeric or date field the step names, ascending or descending, with ties kept in input order. A sort by a text field is refused. A sort by a value composed in the recipe from more than one quantity is allowed only when that value is a combined measure under rule 65 and the rows are not people (contracts, agencies, budget lines, say); its formula is shown beside the ordering. Any other sort by a composed value, and any sort of people by one, is refused (Bob, 17 December 2026 (harvest map §6, item 71)).
8. A recipe is data only. No code is evaluated and no user code is run. There is no general expression language.
9. A new kind of step is a change of method version. A grammar change without a version is not allowed.
10. A result is keyed by recipe, inputs and method version together, so an old result stays reproducible under its own version.
11. The same recipe over the same inputs gives the same result. The evaluator reads nothing but its arguments.
12. A share always carries its denominator. So does a ratio. A denominator of zero is undetermined.
13. A comparison gives a labelled computed fact (lower, equal, higher, or undetermined). It never states a breach, a violation or a judgment.
14. A span between two dates is computed by the one time engine. Fiscal periods come from the time engine and the profile.
15. A join runs only through an identifier space or a captured crosswalk. A join on a name alone is refused.
16. Rounding states its mode. Rounding with no stated mode is refused.
17. Arithmetic on a figure is exact decimal arithmetic, never floating point.
18. Each evaluation yields a trace: every step with its input count, its output, the rows set aside as undetermined and why, and the method version.

**Figures**

19. A figure is read as printed and kept as read, with an explicit sign, its unit, its currency, and its precision: exact, rounded, approximate, or a range.
20. "About $2 million" is never read as a contradiction of "$2,097,431".
21. A percentage is a percentage, never an amount. A currency mark in a cell wins over its column's.
22. A figure that two locales would read differently, with no locale stated, is undetermined. It is never guessed.
23. Operands of different currencies, or of different units where the step needs one, are refused, naming both.
23a. An approximate operand makes the result approximate. A range operand makes the result a range bounding every reading.

**Tables**

24. A table is declared by a member from a captured source: an extent of a file, a range of a workbook, or a portal export. A machine may not declare one.
25. A table is held as canonical bytes with its schema and a declared header, identified by the fingerprint of those bytes. One table has one fingerprint whatever delimiter the source used.
26. The raw file is never changed.
27. A value that does not parse as its column's declared type is undetermined. It is never coerced.
28. An empty cell keeps its column. A blank row or an empty leading column shifts no value. Each row keeps the row number its sheet gave it.
29. A source that cannot be read to its end is refused. A short table is never made.
30. A table over its size bound is refused, naming its size and the bound.
31. A table may carry a vintage. Asked for the table valid on a date, the answer is that vintage or undetermined with the reason, never the latest by default.

**Denominators and what could not be counted**

32. Values that could not be counted (an undetermined cell, an input out of view) are counted apart and stated. They are never counted as zero.
33. A measure of what an office does is shown with what it counted and out of how many. One with no denominator or no stated population is refused where it is set beside a norm.

**Thresholds**

34. A threshold is a value, or a held norm cited at its version.
35. A norm not in force for the calculation's period is refused as a threshold, or stated undetermined with the reason.
36. A norm whose text is not held (known only because something cites it, or looked for and not found) is not a measure. A threshold resting on it is refused or stated undetermined with the reason. Policy against practice over it is refused, naming its held state.
37. Whether a target was met is a calculation. Where the target binds the body measured, the result is met, not met, or undetermined. Where it is a benchmark, the result is the comparison only ("at or above", "below", "faster than", "slower than"), labelled "not binding on" the body, and never "met" or "not met".
37a. Where whether the target binds the body is undetermined, the result is the comparison with the reason. A law (statute, regulation, ordinance or court decision) that no record shows binding the body is undetermined, never a benchmark by default.
38. No result says "nonconforming", "violated", "breach" or "not met" against a norm that does not bind the body measured.
39. Where a measure's definition differs from the target's own, that is said beside the result. The system never judges two definitions equal.

**When a calculation is computed**

40. A calculation is evaluated when it is created, and its results are stored under the result key.
41. Results are recomputed at acceptance, at publication, and in the checker. Never on a read.
42. A read answers the stored results, with when they were computed and under which method version.
43. Acceptance recomputes. If the recompute differs from what is stored, acceptance is refused, naming the differing result, and nothing is written.
44. A trial evaluation answers what creation would store and writes nothing.
45. When an input changes (a money fact corrected or withdrawn, a table's vintage superseded, a new visit recorded), the calculation is marked stale and those who registered are told once. Nothing recomputes by itself, and stored results do not change.

**Grades**

46. A calculation adds no new scale. Its grade is on the existing capture axis, one of strength's three axes (capture, connection, testimony).
47. Each input carries its capture grade, capped by how it was derived. The calculation's grade is its weakest input's.
48. Recipe arithmetic is not a weakening step. The method is disclosed, not graded.
49. An input bound to no source is testimony, at grade D, the lowest: it rests on a person's word alone, with no captured document to check it against.
50. A value a third-party engine computed is a derivation step. Its grade is undetermined until that engine's agreement is recorded as measured.
51. Each input a calculation names states the fingerprint of the bytes it was computed over, so a case file can name every input's bytes.

**Who sees a calculation**

52. A calculation any of whose inputs the viewer may not see is withheld whole. It is answered exactly as an absent one.
52a. A draw the viewer may not see, or one any of whose visits' testimony or exhibits the viewer may not see, is answered exactly as an absent draw.
52b. Calculations, tables, frozen sets, draws and workbooks are records of the team, not of a project. Each records the project it was made in, if any, as its focus and context. Those made in a confidential project are fenced to that project until publication.

**Money**

53. A total is a calculation. It is never re-entered as a money fact.
54. No money fact has a calculation as its source.
55. A total over money facts is refused, by name, across kind, phase or stage, basis, currency or period.
56. A total across funds that includes interfund transfers is answered with a flag saying so.
57. Ledgers stay captured tables. Money facts are written from a table only at a member's request, only from column roles a member has adopted, and only for rows whose payer and payee each resolve through an identifier. Each fact cites its row.
57a. Money facts written from a table are attributed to the machine. A repeat request writes no row whose live money fact is already held; that row is listed as already written, with the held fact. A withdrawn fact does not block its row.
58. Rows that could not be written are listed, each with its reason. Taking every row needs a stated reason.
59. A unit cost is a ratio with its unit stated. Budget against actuals compares an adopted total with an actual total per fiscal period, each within one phase and basis, the bases stated beside the result.

**People**

60. Rows may be keyed and grouped by person, joined to registered people only through an identifier or a captured crosswalk.
61. What a published case shows of person-level rows follows the rule on naming people in a publication.
62. Rosters stay tables. They are read by date and never copied into the record of who held what.

**Rankings**

63. A ranking orders by one stated, measured quantity, or, when what it orders is not people (contracts, agencies, budget lines), by a combined measure under rule 65, with its formula shown beside the ranking. It names its quantity or formula, scope and period, cites its inputs, records its method, and states what it could not count. A ranking of people by a combined measure is refused (Bob, 17 December 2026 (harvest map §6, item 71)).
64. A fact-based ranking is analysis.
65. A measure composed from several measures is allowed when its formula is stated and each input is cited; it is a computed fact, shown with its formula. It is never a grade, never stands for a judgment (no "risk", "corruption" or "performance" score), and never orders people. It may order things other than people (contracts, agencies, budget lines), with its formula shown beside the ranking (Bob, 17 December 2026 (harvest map §6, item 71)). A composite across different kinds of link (money and ties, say) is refused, because no stated formula can make those commensurable. A composite with no stated formula or an uncited input is refused (Bob, 17 December 2026 (harvest map §6, item 55)).

**Counts over the record**

66. A count over the team's own record is a recipe over a frozen set, with its denominator, reproducible from the set.

**Random draws and spot-checks**

67. A draw is made over a frozen set. It records the seed, the set's fingerprint and the items drawn, and reproduces exactly from them.
67a. A draw selects its items by ranking every key on the SHA-256 of the seed and the key and taking the first n. The seed comes from the member's act and is recorded; the draw reads no clock and no randomness source of its own. A sample larger than the set, or a set with a repeated key, is refused.
68. A draw is a mechanical selection. It is not the machine choosing what to look into.
69. A population estimate is answered only over a recorded draw, with its exact interval. An estimate without one is refused.
70. A draw may carry the question each drawn item is judged by.
71. A visit is a member's own firsthand testimony about one drawn item, with a finding of yes, no, or could not tell. A member may record only their own testimony. A visit is never changed or removed.
72. Where visits to one item disagree, both are kept and shown in tension. Neither is picked.
73. Items that could not be judged are counted apart by reason: could not tell, disagree, not visited. Never as "no" and never as zero.
74. An estimate over visits states its assumption in words: that the judged items are treated as a simple random draw from the set. Its grade is testimony's. With no item judged it is refused.
74a. The interval is exact for sampling without replacement (hypergeometric), at a confidence of 0.95 unless the terms state another, given as counts of the set and as shares of it. The estimated count is the judged share times the set's size, an exact decimal, never rounded.

**The machine's patterns**

75. A pattern the machine runs on its own is a data-defined computation with a denominator and a cited derivation.
76. A pattern's results are answered only after its false-alarm rate, measured on a gold set, is recorded by an administrator at no more than 20%.
77. Each result is labelled the machine's, placed in the hypothesis layer, shown as "Noticed", and can be switched off per project.
78. A result attaches to a pattern or a transaction. It is never stored on a person or an organisation.
79. A result is never a fact, never cited by a claim, and never moves a grade or a finding.
80. A result resting on a row the viewer may not see is withheld whole and not counted.
81. When a pattern's gathering stops at its bound, the denominator says it is a sample and gives the whole where the whole was counted.
82. A member's own recipe over the same data is an ordinary calculation and is not gated.

**Patterns of application**

83. The held uses of powers the asking member may see (acts of discretion, waivers, assessments) can be frozen by that member into a table, one row per act. A machine never freezes one.
83a. Each row of a frozen table of uses takes the grade of its act's governing attestation. The table's grade is its weakest row's.
84. What is measured over them: the share of each outcome by decider, subject, the subject's class, period, stated reason, or relationship; consistency among like cases; outcomes before and after a norm changed; reasons missing; reasons repeated word for word; waivers as a share of all acts.
85. Every measure states its denominator, its population and its derivation.
86. A relationship column that is empty reads "none held", never "none".
87. Repeated reasons are shown as a measured quantity. The machine never calls them boilerplate, and never names an unstated reason. No result says why a pattern exists.
88. Policy against what an office does: the provision at its version is held beside the measured rate, with its denominator. What the office does is never stored as a norm.
89. A member draws the reading and may publish it with its denominators. A signal attaches to the pattern, never to a person.

**Workbooks**

90. A workbook is a calculation (rule 1) whose engine is a held capture of a member's spreadsheet, keyed by that captured file (rule 1a), recorded with its question and period, and with the project it was made in, if any, as its focus (rule 52b).
91. An input cell is a constant a formula reads. A binding ties a rectangle of input cells to a source. A range holding formulas cannot be bound.
92. Each bound cell is compared with its source, cell for cell: numbers by exact decimal value, text exactly. A binding that differs is held and shown as differing. It is never corrected and never refused.
93. The system recomputes the workbook's formulas with its own pinned engine and compares each result with the value the file cached.
93a. Numbers agree within a relative difference of 1e-9; text and true-or-false values must match exactly. A recompute is recorded as agrees, differs, partial, or not recomputed here, with its counts.
94. Agreement is agreement between two engines. It is never called accuracy.
95. A cell the engine cannot compute is listed with its cause, never counted as a disagreement. A volatile cell is listed and never compared.
95a. A cell whose cached value is an error while the engine gives a value is counted as a stale cache, never as a disagreement.
96. No macro is run. No external link is followed.
97. A workbook the engine cannot recompute is recorded and disclosed as "not recomputed here", with the reason.
98. Every statement of a recompute carries the disclosure that it was recomputed by the engine the team's Civicsmith runs, naming the engine and version, with the engine's measured agreement, and "open it in any spreadsheet program".
99. A workbook is recomputed only by a member's act, never on a read.
100. Lint reports: a range that stops short of its data; a constant inside a formula; an input in a hidden row, column or sheet; a number stored as text; an error value; totals that do not cross-foot. Lint changes nothing and blocks nothing. A member may record a note against a finding.
101. A method note states purpose, sources, steps and limitations. Each is required. Every note is kept.
102. A second member's check is optional and disclosed. The author cannot check their own workbook. Nothing refuses, waits or warns for want of one.
103. Nothing about a workbook is a gate. No act anywhere is refused, delayed or warned because a workbook was not recomputed, differed, has lint findings, or lacks a second check.
104. A workbook's grade facts: each bound input its capture grade, capped by derivation; each unbound input testimony; each formula result undetermined as a third-party engine's value, whatever the recompute found.
105. A workbook whose capture, or any bound source, the viewer may not see is withheld whole.
106. A recipe calculation can be exported as a spreadsheet that opens in any spreadsheet program and recomputes to the stored results.
107. A live cloud spreadsheet is never an engine.

**In a case**

108. The stranger's checker recomputes recipes and bindings. It stays one self-contained file.
109. A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here.
110. Publication refuses only a load-bearing calculation that differs or is unbound and is not disclosed as such. This check belongs to publication.

**The assistant**

111. The assistant may propose a recipe from a member's question, a table's types, or a table's structure, and may explain lint. Each is a proposal a member adopts.
112. It produces no figure from its own knowledge.
113. It never states significance, or a claim about a population without a recorded draw.

**What analysis is not**

114. No second analytic engine and no separate store of discretion. Checks over tables are recipes.
115. No drift into a dashboard or business-intelligence product. Every addition is justified by something a member needs on the path.
115a. No place is named in analysis's behaviour, defaults or outward text. Fiscal years and schemes are profile data.

## How it works

### Checking a claim

A member pins down the claim's terms and period first: what counts as "filled", and over which year. They capture the dataset and declare it as a table. They write a recipe, or pick a built-in kind (count, total, share, ratio, difference), and see the result with its denominator and whatever could not be counted. "Closed within the period: n of N; claimed 90%; computed fact: lower or not." They accept it, which recomputes it, and cite it from a question as a leg.

Figures read off a PDF table enter as typed transcriptions attested by a second member, because machine reading of PDF tables was measured and did not pass.

### The workbook path

A member captures the inputs and declares tables, works in any spreadsheet program, uploads the workbook, and binds its input cells to their sources. The system recomputes, lints, and shows what differs. The member writes the method note; a second member may check it.

### A spot-check

A member freezes a set, draws a sample with a recorded seed, and states the question each item is judged by. Members visit the drawn items and record what they saw. The estimate over the visits states the share judged yes, the exact interval for the whole set, what was counted apart, and its assumption.

### The ladder

The Capability Ladders give analysis a ladder from L0 to L5. Each rung assumes those below it.

| Rung | What it adds |
|---|---|
| L0 | Cite a figure: a leg points at the passage, cell, range or table holding a number; formulas and hidden sheets visible |
| L1 | Arithmetic over cited figures: sum, difference, count, product, ratio, graded by the weakest input and recomputable |
| L2 | A reproducible calculation over a dataset: typed tables; recipes (filter, count, total, team, share, span, threshold) cited by a finding and recomputed by a stranger's checker |
| L3 | Spreadsheet analysis in the record: a member's workbook, inputs bound, formulas recomputed by a pinned engine, defects flagged, method and a second member's check recorded, carried whole |
| L4 | Longitudinal and comparative: budget against actuals across fiscal years by fund and program; reconciliation; dataset revisions; recorded random samples with an interval; patterns; charts in the published case |
| L5 | Assisted: ask in plain words; the assistant proposes a recipe, a table's types or a table's structure and explains lint; the member adopts |

## Who does what

| | Does |
|---|---|
| A member | Captures the source; declares a table and its column roles; writes or picks the recipe; accepts the calculation; freezes a set; draws; visits and testifies; uploads and binds a workbook; writes the method note; checks another member's workbook; requests money facts from a table; draws the reading of a pattern |
| The system | Evaluates recipes; stores results by key; recomputes at acceptance, at publication and in the checker; marks a calculation stale; refuses a mixed total, a name-only join, a composite across kinds of link or without a stated formula, a composite ordering people, an estimate without a draw; recomputes and lints workbooks; runs shipped patterns within a budget and holds them behind their gate |
| An administrator | Records a pattern's measured false-alarm rate |
| The assistant, where enabled | Proposes a recipe, a table's types or structure; explains lint. Computes nothing that enters the record |

## Settled and open

**Settled, by the canon:**

- One calculation construct (`CALC-`) with two engines; a closed, versioned grammar; canonical tables; results stored by key and never recomputed on a read.
- A total is a calculation and never a money fact.
- A comparison is a labelled computed fact, never "breach".
- A population estimate only from a seeded, recorded random draw over a frozen set.
- Fact-based rankings are analysis; a score standing for a judgment is only a signal in the hypothesis layer.
- Machine patterns are gated by a measured false-alarm rate.
- The second member's check is disclosed and never a gate.
- Person-level rows are held and computed like any other. The earlier limit to aggregates is retired.
- Suggestions from the assistant are off until a member switches them on for their own account, and come only from material the member brought or chose.

**Open, as the canon records it:**

- **Has the engine been measured?** A third-party engine's value is undetermined "until measured". The corpus measure read 98.9% of cells and 71% of workbooks whole. Whether that counts as measured is left to Bob by the workbooks requirements; no entry decides it (a gap, not a contradiction).
- Machine-raised patterns of application wait on a gold set of discretion acts, which does not exist.
- Reading tables out of PDFs waits on a re-measurement.
- Budget and financial-report readers are not written.
- Charts in a published case, from an authoritative chart description with a data table, are planned at L4; their form is the design stream's.
- The checker stays one self-contained file "until the engine passes its measure".

**Decided by Bob, 16 and 17 December 2026 (harvest map §6):**

- Every dimension is in before the beta. Time and money come before inquiry; the other dimensions between inquiry and the beta.
- The record is as global as it can be; a project is a focus on the record, not a container for part of it.
- A workbook is a calculation: one `CALC-` object with two engines (recipe, workbook), keyed by its captured file, not its project (Bob, 17 December 2026 (harvest map §6, item 54)). Rules 1, 1a, 90.
- A combined measure with a stated formula and cited inputs is a computed fact, shown with its formula; never a grade, never a judgment, never orders people; a composite across different kinds of link is refused (Bob, 17 December 2026 (harvest map §6, item 55)). Rule 65.
- A combined measure may order things other than people (contracts, agencies, budget lines), with its formula shown beside the ranking (Bob, 17 December 2026 (harvest map §6, item 71)). Rules 7a, 63, 65.
- Analysis is a dimension, "a valuable one" (Bob, 17 December 2026 (harvest map §6, item 58)). Under "every dimension before the beta", it comes before the beta.

**Proposed in the harvest map, not decided:**

- Analysis as a package in the substrate, `substrate/analysis`, in wave S2. The map states that every mode, wave and target in it is a proposal.

**Settled by recency, 17 December 2026:**

- Strength has three axes: capture, connection and testimony. A calculation's grade counts on the capture axis; an unbound input is testimony at grade D.
- An administrator's powers are a closed, named list that includes recording a pattern's measured false-alarm rate (rule 76), so rule 76 and spec 01 no longer meet.
- Calculations, tables, frozen sets, draws and workbooks are records of the team; the project they were made in is their focus, recorded as context; a confidential project's are fenced until publication (rule 52b).

## In the new architecture

- **Tier and packages (proposed by the map):** `substrate/analysis`, drawn from the old `calculations` and `workbooks`. The pure engine (the old `calc-grammar`) is a foundation, `found/calc`. The spreadsheet engine is a fleet worker, `fleet/sheet-worker`, already its own package.
- **Wave (proposed by the map):** S2, between inquiry and the beta.
- **`kernel/work` and `kernel/ops`** (this spec's application of the map's general rules; the map does not place analysis's ops): proposing a recipe or a table's types is looking, routed, and returns a proposal. Declaring, accepting, drawing, visiting and binding are authored acts and are never routed. The writer reads rule 3 as meaning that no caller of any class has an op that sets a number.
- **`kernel/dimension`:** analysis is a dimension (Bob, 17 December 2026 (harvest map §6, item 58)), so how a calculation is cited and graded is declared there with the other dimensions. That placement is the writer's reading, not one the map makes.
- **Storage scope:** team-wide (rule 52b), with the project recorded as focus and context. How the store holds them is design.
- **Imports:** analysis reads norms (thresholds, targets, binding), money, time, events and people through what those packages publish. Money facts are written only through money's own contract.

## In the old code

- **Built:** `calc-grammar` (the figure parser, exact decimals, the closed grammar, draws and the exact interval); `calculations` (tables, calculations, the money writer, rankings, draws, frozen sets, the shipped patterns behind their gate, the patterns of application); `workbooks` (binding, recompute, lint, method notes, checks, export); `sheet-worker` (the pinned spreadsheet engine).
- **Marked not yet met in the requirements' own status lines:** spot-check visits and the estimate over them; several later repairs to table reading and bounds.
- **Planned, not built, by the ladders:** budget and financial-report readers; portal snapshots with keyed diffs; charts; the assistant's proposals.
- **Absent:** machine-raised patterns of application.
- **Keyed differently from the rules:** the old code keys each calculation and each workbook to a project, and a workbook by its capture and project under its own identity, not as a `CALC-`. Rules 1, 1a and 52b hold a workbook as a calculation keyed by its captured file, team-wide, with the project as focus.
- **Refuses differently from the rules:** the old `calculations` R17 refuses any recipe composing several measures into one score. Rule 65 allows a stated-formula composite with cited inputs.

No module's code was read for this spec. What is built is taken from the requirements' status lines, the module registry and the harvest map.

## Sources

- `docs/architecture/BIO_Capability_Ladders_v0_1.md` §1, §2 (analysis; money; policies and standards; cross-cutting rulings), §3, §6B.5, §6C.5, §8, §10.
- `build/requirements/calculations.md`, whole.
- `build/requirements/workbooks.md`, whole.
- `build/requirements/calc-grammar.md`, "Purpose" and the lines listing the grammar's steps; R5, R12, R16 and R17 (added 17 December).
- `build/requirements/standards.md` (targets, measures, binding; R34, R42, R43) and `conformance.md` (a measure set beside a norm).
- `build/modules.json`, for which modules exist.
- `docs/harvest/HARVEST-MAP.md` sections 2, 4 and 6, and `docs/harvest/SPLIT-DESIGN.md` (searched, not read whole) in this repository.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Rule 36 | A norm whose text is not held is not a measure; a threshold on it is refused or undetermined with the reason; policy against practice over it is refused (was "a calculation against it is refused") | standards R34 (line 75); calculations R6, R36 (lines 25, 68) |
| Rule 83 | "Uses of powers the asking member may see" (was "a group can see") | calculations R32 (line 64) |
| New rules 7a, 23a, 67a, 74a | Sort on one quantity, ties in input order; approximate and range operands; how a draw selects, no clock, oversize or repeated keys refused; hypergeometric interval at 0.95, estimated count never rounded | calc-grammar R12, R5, R16, R17 (lines 35, 24, 43, 46); calculations R40 (line 77) |
| New rules 37a, 52a, 57a, 83a | Undetermined binding gives the comparison with reason, law never a benchmark by default; draw withheld if any visit's testimony or exhibit is hidden; table-written money facts machine-attributed, no row written twice; frozen uses rows graded by attestation, table by weakest | calculations R35, R39, R14, R32 (lines 67, 76, 39, 64); standards R43 (line 90) |
| New rules 93a, 95a, 115a | Recompute tolerance 1e-9 and its statuses; stale cached error; no place named in code | workbooks R6, R7, R18 (lines 27, 28, 64); calculations R28 (line 122) |
| Standing | Workbooks R1, R2, R20, R21 not yet met; standards and conformance marked not read whole, matching Sources | workbooks status line (line 3) |
| Sources | Ladders §1 added; the calc-grammar and standards requirements read for these corrections named | Standing table |
| Why it matters; In the new architecture | "makes that impossible" softened; kernel placements and "no op sets a number" marked as the writer's reading; package and wave marked as the map's proposal | `HARVEST-MAP.md` line 3, sections 2 and 6 |
| Settled and open | "Analysis is a package in the substrate" moved from Bob's decisions to the map's proposals; Bob's decisions on dimensions before the beta, and on a project as a focus, stated; whether analysis is a dimension expanded with the product brief | `HARVEST-MAP.md` §6 items 15, 22, 27, 29, 40; `PRODUCT-BRIEF.md` lines 82, 167 |
| Settled and open | Workbook-as-calculation: the ladders record "one construct" as a decision put to Bob | Ladders §2 line 122, §8.4 line 1167; workbooks Suggestions line 73 |
| Settled and open | Added: composite measure vs score; axes of strength; administrator's powers vs spec 01 | calculations R17 (line 47); Ladders §10 line 1426; `PRINCIPLES.md` §6a; calculations R23 (line 61); spec 01 rule 26 |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rules 2, 90, new 52b; Terms (Workbook); In the new architecture (Storage scope); In the old code; Settled and open | Calculations, tables, frozen sets, draws and workbooks are team-wide; the project is recorded as focus and context; a confidential project's are fenced until publication. The storage-scope open item is removed | Old code and `workbooks` keyed to a project (5 Oct, K1505); `SPLIT-DESIGN.md` project scope (a proposal, not an entry) | Bob, HARVEST-MAP §6 items 22, 29 (record global, project a focus) and 32 (confidential until publication) (17 Dec) |
| Rules 46, 49; Settled and open | Strength has three axes; a calculation counts on capture; an unbound input is testimony at grade D, with D's meaning. The "axes of strength" open item is removed | Case Making R2, two axes (Bob DEC-21, 2 Aug) | `strength` R1, R10, R36 (approved 26 Sep, amended to about 20 Oct); Bob DEC-82 (29 Sep), DEC-102 (1 Oct) |
| Settled and open | Administrator's powers: closed. Rule 76 stands; spec 01's "and only those" becomes a named list that includes the false-alarm record. This is a later entry by a session under delegation (`calculations` R23, on K1504) widening Bob's earlier rule | Membership §4.9, "and only those" (Bob, 26 Jul) | `calculations` R23 false-alarm gate (session under delegation, 5 Oct) |
| Rule 98 | "the team's Civicsmith" in the disclosure a member reads (was "group's") | brand-and-voice "group" (on or before 8 Oct, git) | K3472, Bob (15 Oct): "team" in every text a member reads; identifiers keep "group" |
| Settled and open | Stays open: a workbook's identity key. Restated: the construct is one calculation with two engines; only the key is open. Amends today's verification row, which called the workbooks requirements "written later" | Ladders B14 (i), one `CALC-` object (5 Oct) | `workbooks` (K1505, 5 Oct): same date, so recency cannot settle it |
| Settled and open | Stays open: composite measure or score. Same date on both sides; a likely reconciliation is noted as inference | K1471, K1473, Bob (5 Oct): a stated-formula measure is a computed fact | `calculations` R17 (K1505, 5 Oct): refuses composing into one score |
| Settled and open | Stays open: whether analysis is a dimension. A gap, not a contradiction | `PRODUCT-BRIEF.md` lines 82, 167 (a distillation); harvest map figure 2 (a proposal) | Bob, HARVEST-MAP §6 item 40 (17 Dec), which does not name analysis |
| Settled and open | Stays open: whether the engine counts as measured. A gap: the workbooks requirements leave it to Bob and no entry decides it | `workbooks` Suggestions (5 Oct or later) | None |
| Settled and open | Not contradictions, left as status: patterns of application wait on a gold set; PDF tables wait on re-measurement; readers unwritten; charts planned; checker one file until the engine passes | Ladders, requirements status lines | None |
| Corrections (17 December, verification) | The row adding "axes of strength" and "administrator's powers" as open items is superseded by the rows above; the composite item it added stays open | Today's verification pass (17 Dec) | This pass (17 Dec) |

### 17 December 2026, Bob's rulings

| Where | Change | Ruling |
|---|---|---|
| Rules 1, 2, new 1a, 90; Terms (Workbook) | A workbook is a calculation, one `CALC-` object; a calculation records its engine (recipe or workbook); a workbook calculation is keyed by its captured file by content address, not by its project | Bob, 17 December 2026 (harvest map §6, item 54) |
| Rule 65; Who does what (The system) | Amended: a composite with a stated formula and cited inputs is a computed fact shown with its formula; never a grade, judgment or ordering of people; a composite across kinds of link, or without a stated formula or cited inputs, refused (was: any composite into one score refused) | Bob, 17 December 2026 (harvest map §6, item 55) |
| Settled and open; In the old code | Closed: "A workbook's identity key" and "Is a composite measure a score?". Both rulings added to Bob's decisions; the old code's differences noted | Bob, 17 December 2026 (harvest map §6, items 54, 55) |
| Settled and open; In the new architecture (`kernel/dimension`) | Closed: whether analysis is a dimension; it is, and comes before the beta under "every dimension before the beta". The `kernel/dimension` placement no longer conditional on it | Bob, 17 December 2026 (harvest map §6, item 58) |
| Corrections (17 December, by recency) | The rows keeping the workbook key, the composite and analysis-as-dimension open are superseded by the rows above | Bob, 17 December 2026 (harvest map §6, items 54, 55, 58) |

### 17 December 2026, Bob's rulings on the open questions

| Where | Change | Ruling |
|---|---|---|
| Rules 7a, 63, 65; Terms (Ranking) | Amended: a sort or ranking may order things other than people (contracts, agencies, budget lines) by a combined measure under rule 65, with its formula shown beside the ranking; ordering people by one is refused (was: ordering by one quantity only) | Bob, 17 December 2026 (harvest map §6, item 71) |
| Who does what (The system) | The system also refuses a composite ordering people | Bob, 17 December 2026 (harvest map §6, item 71) |
| Settled and open | Closed: whether a combined measure may order things other than people; the ruling added to Bob's decisions | Bob, 17 December 2026 (harvest map §6, item 71) |
