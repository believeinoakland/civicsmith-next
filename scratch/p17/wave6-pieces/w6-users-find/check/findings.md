V1 gap — packages/slice/following/src/declare.ts:41-49 (used at src/judging.ts:80)
 slice/following asks compareCaptures of intake/interpretation by `call`, but dependsOn does not name intake-interpretation (operations' and find's do). kernel/ops refuses a call to an op whose owner isn't in dependsOn (packages/kernel/ops/src/dispatch.ts:230, not_a_dependency). Today the op's owner is still intake-acquisition, so it passes; from the landing the owner is intake/interpretation (paper intake-interpretation.ts:1171), and comparedWhole then throws at its default branch for every look compared as a whole. No compiler tells it, and slice/following is not among the packages the landing changes (contracts' page, job 5; it gets nothing more until wave 8).
 Source: canon rzqj80; NotADependency of kernel/ops; contracts' page "compareCaptures is asked by call"; the task's rule on dependsOn.
V2 gap — packages/slice/find/src/tables.ts:41,81,90
 UNIT and UNIT_WORDS still say derivedFrom intake-acquisition, while find now takes their rows from intake/text (unitsHeld, TextIndex). After the landing acquisition holds no units, so the rule by which the table can be rebuilt names the wrong package; find isn't changed by the landing.
 Source: kernel/store TableDeclaration.derivedFrom ("what every row of the table can be rebuilt from ... another package by its own [name]"); 4nrjbb.
V3 standard — packages/slice/find/CLAUDE.md:48, contract.ts:101,1432,1450,1477; src/text-index.ts:132,142,158,185, src/tables.ts:1,49, src/checking.ts:1,31, src/consuming.ts:1, src/lanes.ts:77
 Still say acquisition gives and holds the text, against contract.ts:170 and text-index.ts:1 as changed (intake/text). One package says both.
 Source: xh1y8s, 253mer, contracts' page.
V4 standard — packages/slice/following/contract.ts:966,1153; packages/slice/operations/contract.ts:498
 Name compareCaptures as intake/acquisition's; the code imports it from intake/interpretation, and from the landing acquisition has no such item. In slice/find the like comments were changed.
 Source: xh1y8s; paper intake-interpretation.ts:1171.
V5 standard — packages/slice/find/test/workers/passages.cases.ts:339-340
 The comment tells what intake/acquisition does today and what intake/text "will" do: process, and false from the landing.
 Source: 253mer.

From the account:
A1 gap — docs/engineering/slices/port/owed/w6-users-find.md:21 (packages/slice/find/contract.ts:18, src/tally.ts:2)
 The page puts the move of NothingReads to intake/text "after the landing". On paper intake/acquisition only imports NothingReads and doesn't export it (intake-acquisition.ts:36), so both imports stop compiling in the landing itself. It must be in that pull request, not after it; whoever plans the landing by this page finds slice/find red.
 Source: paper intake-text.ts:1155; contracts' page, "Who takes the handles".
(V1 and V2 are known to the builder and listed under "Owes" with no notice. V1 needs no waiting: operations' dependsOn names intake-interpretation already. BUILDERS.md, rules 6 and 7.)
