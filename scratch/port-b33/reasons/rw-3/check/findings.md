# rw-3, blind check

V1 defect packages/substrate/ties/src/themes.ts:290 (and :292-296, :307, :312)
acceptThemeProposal still lets a reason that begins with a web address into a member's placement. The assistant's note is unchecked in proposeRun (:225 checks class "interface" alone); taken up "as_proposed", or "edited"/"own_words" with the note left as it was, acceptRun passes it to placeIn, which writes it to the PLACEMENT column `note` with placed_by = the member, answered as the member's (`placementOf`: byHandle, note). placeInTheme with the same words is refused. No act cuts it later. norm-binding's like exception differs: there the member's own `reason` is what is kept in the fact, here the note itself is. In datasets/analysis the assistant's date reason is refused for just this cause (isTableSaid).
Breaks: contract.ts TextMalformed ("a placement's note being such reasons"), acceptThemeProposal ("places its content as the member's act"), canon pv4be6, rz2ym0, ab57jr.

V2 gap packages/substrate/analysis/src/proposals.ts:113 with packages/substrate/datasets/src/said.ts:154 and datasets/contract.ts:532
isTableSaid now answers no for a sourceDate reason that begins with an address, so proposeToAnalysis refuses such a structure, and "as_proposed" acceptance of one held from before, with bare `arguments_malformed`: no field, no words on the address, though a member's own call proposes too. The doc comment of isTableSaid says only that it judges the form `TableSaid` states, and neither says the reason is judged so.
Breaks: task (a) (text_malformed with the same detail; what is held stays), ktanx7 (refusals teach), xh1y8s.

V3 gap packages/substrate/analysis/src/workbooks.ts:1206
noteLint (and a lint explanation taken up by acceptAnalysisProposal, by judgeLintNote) keeps a member's note that begins with a web address; notes are never changed or taken back (tables.ts:4, :106). It is the act's one text, and the screen sends it as the act's own reason (ui/subjects/src/calculation.ts:413 `reason: "own"`), exactly as for the second check's note, which the change does refuse (workbooks.ts:1286). No notice names it.
Breaks: pv4be6; task (a) "every act of these packages that keeps a member's own reason".

(After reading the account)
A1 gap packages/substrate/interest-checks/test/workers (case "however much is held of one person that a reader may not see...")
The account says the case failed once under load ("Durable Object storage operation exceeded timeout") and passed alone. It is only told of in the account.
Breaks: 56px7a (no test depends on load), BUILDERS.md rules 6 and 7.
