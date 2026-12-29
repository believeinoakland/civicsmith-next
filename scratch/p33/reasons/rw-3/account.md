rw-3: account. Branch claude/rw-3, worktree /home/user/rw-3, two commits (b6bcf48af, f7134226c) on claude/rw-2 at 5283cc17a, which held main with sp-6 (775) and rw-1 (777). rw-2 (779) merged at 21:31 UTC, while I worked. Not pushed, no pull request.

DONE
- One `memberReason` (canon pv4be6) beside `memberText` in src/shapes.ts of substrate/datasets, analysis, ties, interest-checks: null where blank, too long, or `beginsWithAddress` of kernel/provenance says yes. Code `text_malformed`, detail (`field`) as before.
- It reads the reason in: datasets adoptBinding, writeMoneyFromTable, and a table's SourceDate (declareTable, stateTableData, takeUpTable); analysis acceptCalculation, unbindWorkbookInput, acceptAnalysisProposal; ties withdrawConnection, withdrawStepSource, editSystemRule, judgeFileMembership, withdrawFromTheme; interest-checks defineCheck.
- setAsideAnalysisProposal, setAsideThemeProposal: refused after "not_a_member" and before the proposal is looked for; null is taken. A blank one stays `arguments_malformed` (parseSettingAside, unchanged).
- Under other names, not in the notices, mended too: ties assertConnection `basis` (screen: "Why they are connected"), placeInTheme `note` ("Why it belongs there"), that note where a member proposes a placement (proposeForTheme) or edits it in acceptThemeProposal; analysis recordSecondCheck `note` (the screen's code: "what the act keeps of why").
- edge/words: REASON_TEXT_MALFORMED given to the four; datasets and ties taken out of SAME_CONDITION (the other two were never in it).
- kernel/provenance in the four package.json (moved from devDependencies in datasets and analysis), tsconfig.json and the lockfile; in no start. CLAUDE.md of the four.
- Page: /home/user/rw-3/docs/engineering/slices/port/owed/rw-3.md

LOOKED AT AND LEFT (no reason of an act)
- datasets: a standing's words (the source's), a query, a draw's question and seed. A visit takes no text here.
- analysis: question, terms, a calculation's method note ("How you worked it out"), a workbook's method note (four parts), a lint finding's note ("Your note on this").
- ties: a theme's name and test. interest-checks: name, denominator, a gate's known set.

CONTRACT CHANGES AND USERS (`canon merged --dry-run`: "The merge would raise no contract notice")
- datasets TextMalformed (comment): analysis (here), ui/find, ui/subjects. analysis setAsideAnalysisProposal (+TextMalformed): ui/subjects. ties TextMalformed (comment), setAsideThemeProposal, proposeForTheme, acceptThemeProposal (+TextMalformed): ui/document, ui/find, ui/subjects. Must act none; no package outside calls the four ops on proposals.
- Beyond the task's words: TextMalformed on proposeForTheme and acceptThemeProposal, for a member's own note there, as rw-2 did in norm-binding.
- Sizes: datasets 70,111 bytes, analysis 76,400, ties 58,622.

NOTICES
- Met: n2kv4he5b, nttt31fzc, nnq934nwd, n0495kr1t.
- Also open on analysis, not this unit's: 16, on the rule for figures (item 714) and money's cut, n2wrjj1pq and nbfjwbfsj among them (claude/fg-analysis's job). Left open. The other three had none besides.

DECISIONS
- assertConnection's basis and the notes: by rw-1's and rw-2's test, that a screen gives them as why the act is done. Tradeoff: a member who gives only a public page as why must put a word before it. To undo one: its one line in src, and its words in the comment of TextMalformed.
- A source's date that is proposed: `isTableSaid` answers no where its reason begins with an address, so proposeToAnalysis refuses it (`arguments_malformed`), as a blank one today, the assistant's too. Once taken up it is a member's word and declareTable refuses it, so held it could never be taken up as proposed. The model is told in src/model-uses.ts. Tradeoff: an assistant that ignores this loses that one proposal. One held from before is shown, and is taken up by an edit.
- The assistant's note on a hunch is taken as it is, as proposed or unchanged in an edit.
- In analysis the set-aside reason asks beginsWithAddress alone (rw-1's way), since its limit counts UTF-16 units and kernel/work counts characters. In ties it goes through memberReason, whose limit of 4,000 units holds whatever kernel/work takes. No tradeoff known.

TESTS
- One refused reason in a standing case: datasets writeMoneyFromTable, analysis unbindWorkbookInput, ties withdrawConnection, interest-checks defineCheck (with its detail). A proposal set aside in analysis and ties, refused with an address; the standing cases take it with none. One beyond the task's count: ties, an edited note refused at acceptance, which nothing else shows. The other mended names, and a member's own proposed note, have no test.
- `pnpm check` of the five packages: datasets, analysis, ties, edge/words passed. interest-checks failed once, in "however much is held of one person that a reader may not see...": "Durable Object storage operation exceeded timeout", with the five suites side by side; alone it passed with no change. ties run once more after a comment changed: passed.
- Biome clean. Key lists agree with the canon. ui/document, ui/find, ui/subjects typecheck.

QUESTIONS FOR BOB: none.

LEFT FOR WHOEVER LANDS: merge main (rw-2 is in), push, pull request, close the four notices.
