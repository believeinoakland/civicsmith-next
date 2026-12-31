# Findings of the blind check of fl22-m (e5bd15ab9)

Probes: check/copy (a copy of the tree), packages/substrate/{analysis,datasets,entities}/test/workers/probe.cases.ts.

V1 defect. packages/substrate/analysis/src/expunged.ts:171 (gone = coalesce(gone,'')) with calculations.ts:836-846 and inputs.ts inputsHeld.
A document expunged and then purged before the consumer's first firing: `marks` isn't called for a purged document, so no staling row is written, while `remove` deletes the calculation's inputs from HELD_JSON. analysis-staleness takes every calculation with no staling of cause null, reads heldAs.inputs and throws "nothing is held as ..."; its cursor never moves. Probe P1: three firings an hour apart, each "threw": ["analysis-staleness"], "held", cursor empty. From then on no calculation of the team is ever marked stale. Breaks r2pxqg, 3xddsj, purge case of whenExpunged.

V2 defect. analysis/src/behind.ts:62-80 (couldSee), calculations.ts:755-758.
couldSee judges the calculation's own focus and its documents only; a table key counts as seen, and the focus of an input table, set, draw or nested calculation isn't kept. Probe P3: table declared in hidden PROJECT_A, calculation over it with focus null: absent to Bo before; after the expunging staleSince tells Bo its id and input name. Breaks wh3v52, m3nb22, j5jjrt, and the contract of staleSince ("to whoever could see all it rested on").

V3 defect. analysis/src/documents.ts:241-251, 278-282; expunged.ts restingOn.
What stands behind an input calculation is taken from its inputs() alone, without the documents that say how settled its figures are (judged.saidIn), its norm's text left out and what its target binds by; and bindings added later to an input workbook reach no calculation over it. Probe P4: C1 over a table whose standing is stated by document E, D = C1 - C2. E expunged: C1 goes and is told; D is unseen by everybody, its HELD_JSON (inputs, results) stays for good, and nobody, the scheduler included, is ever told. Breaks tnxf4b, 2fvj3r, startAnalysis ("what rests on an expunged document stays absent to all, and what was read there goes").

V4 defect. analysis/src/behind.ts:44-47, 70-78; expunged.ts heldOf/tellGone.
Whom a document was limited to is kept only when the calculation goes with that document. Two documents of the same table bytes, the maker's first: expunging the first leaves the calculation seen through the second, so the first isn't `held` and limited_to stays null; when the second is expunged the calculation goes, and couldSee is false for every member, since the first can't be judged. Probe P2: scheduler told, Ann (who made it, nothing limited) told nothing. Breaks tnxf4b and staleSince's contract.

V5 defect. datasets/src/expunged.ts:40-51 (readOf), uses.ts stated.by(power), stated.ts.
A frozen table of uses keeps, for each power, the obligation's id alone in its rests; readOf looks for the document's id there. A power adopted from a report's or practice's passage goes when that document is expunged, the table is seen by nobody, yet no declaration is found and its rows stay. Probe D1: power from a recommendation in the document, act without a decider: cells ["EVT..","waiver","ENT-2026-0001" (the office, read off the power) ...] still in table_row after two firings, gone_document empty. Breaks 2fvj3r, 2tmbhk, startDatasets' promise, n3j4w5ps3.

V6 defect. datasets/src/tables.ts:30-38 (READ_IN) and expunged.ts:216 / under [INGEST_OUTCOME]; analysis/src/tables.ts CALC_BEHIND, CALC_EVIDENCE.behind, PROPOSAL.behind/taken_behind.
The new columns and table are never filled for rows held before. Datasets: adoptions and outcomes made before the step have document NULL and are not found, though `declaration`/`adopted` lead to the document (probe D2: roles naming the document's columns, and the outcomes, stay after the expunging). Analysis: a calculation, evidence or proposal made before has nothing behind it, so an expunging finds nothing, keeps all of its figures and rows and tells nobody. people and organisations fill theirs (heldOf, migration of PROPOSAL). Breaks the coding standard's migration "tested against the previous shape of the data", 2fvj3r, tnxf4b.

V7 defect. datasets/src/expunged.ts:141 and 193-218; tables.ts DATA_TABLE, MONEY_BINDING, INGEST, DRAW; analysis CALC_INPUT.ref, CALC_BEHIND.ref.
The table's key is the sha256 of its cells, columns and headings. It stays in data_table.key, money_binding.data_table (and key, a digest over it and the roles), ingest.binding, draw.frame, in the columns of tables resolved through it, and in analysis's indexes, and it is written as the key of the tombstone of table_row (probe D3). A small table is guessed from it. Breaks kernel/passages OnceExpunged ("each id that is a digest of it" goes; "A tombstone's key never holds what the document said") and the task's design (2).

V8 gap. datasets/src/expunged.ts takeWords/apartOf.
Where things stood, and how much there was, stays: the numbers of the rows an ingest was asked for (HELD_LIST 'asked'), those a draw drew ('drawn'), and draw.frame_size and frame_hash, a digest over every row's name (probe D3). data_table.rows and ingest.total of the same are zeroed. Breaks design (2) "where they stood" and OnceExpunged.remove.

V9 gap. datasets/src/said.ts:344-350 (emptied).
Of a period that a member stated (`resolution`), null is written under the member's name and instant; TABLE_SAID defines null as taken back. The row then says that the member took back what they had not, and the unit they stated by a code goes, which design (2) keeps. Breaks "What stays ... what a member stated by a code".

V10 gap. analysis/src/behind.ts keepBehind; datasets recordVisit.
What comes to stand behind a calculation after it is made isn't noted. Probe P5: a draw with a question, a calculation over it, then a visit with an exhibit; the exhibit expunged: the draw and the calculation are seen by nobody, nobody is told, and all of the calculation stays held. The same for a duty revised after a calculation named it as evidence (CALC_EVIDENCE.behind). Breaks tnxf4b, startAnalysis.

V11 defect (unit J, 6189da107). substrate/entities/src/identifiers.ts:120-131.
An identifier the entity holds already, given again from another document, is written as a row of its own without asking whether another entity holds it in the period now given. Probe E1: A 2010-2015 (D1), B 2016-2020, then A again 2017-2018 from D2: ok. D1 expunged: A's second row stands beside B's and entityByIdentifier for 2017 goes from B to "undetermined". Before, nothing was written. Breaks addIdentifier's `identifier_held`.

V12 gap (unit L, 54b2d9d30). substrate/obligations/src/behind.ts:70-82, expunged.ts citing.
Of a norm every document of its text is `text`; of a contract only the document of the clause named. A duty adopted from a contract's clause that also cites a passage in another document of the same contract (an amendment) goes when that one is expunged, and goes when the team's whole copy of the contract is. Ruling 902 / te0cnm: the duties adopted from a contract's clauses stay when the team's copy of the contract is expunged, shown as before.

n9451g4j7 read: met (fields' names alone; held proposals rewritten). b9f7806ae and ba1326916 read against slice/network's contract: no fault found. occurrencesFor (nkx9tt3h6): as the notice asks.

# From the account

A1 defect. substrate/analysis (readCalculation, trialEvaluation, exportCalculation, readWorkbook, openAnalysisProposals): nh2xfqeqs is open in a package this branch opens; nothing in src/ asks tableWhole's membersOnly. Breaks 5cajqx; items 440 and 525 keep the branch from landing.
A2 gap. analysis/src/behind.ts:72 (MORE): where what stands behind can't be told whole, a calculation's going is told to the scheduler alone, so members who saw it whole are told nothing. Breaks staleSince's contract and tnxf4b.
