V1 defect: packages/substrate/analysis/src/states.ts:160-168 (with 126-134). An input that names a withdrawn fact asks for its figure in
money-sums (Reading.figureOf gives the left states, take() asks them) but not in analysis: figureOf is built from standing facts only, so
the reader answers isAsked:false. Facts read $1000 (withdrawn), again $1000, late $1200, said one; change $50 adjusts read. Input [read, change],
nothing chosen: createCalculation computes 50.00 (probed); summable over the same waits choice_needed. Before this change: change left out.
Breaks "An adjustment counts only while the amount it adjusts does" (0f45ks), dk2vmd (a calculation waits), and one judgement in both packages.
V2 gap: analysis/src/states.ts:230. beside filters by `asked` (standing only); adjustedCounts now answers a withdrawn adjusted fact, so a
withdrawn fact the input names is listed in beside, though its docs (states.ts:65-67, settings.ts:41) say facts the input doesn't name;
factsUnder then lists it twice.
