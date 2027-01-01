# claude/sm-b27-typed, builder A, head 3770fe5e65, on claude/sm-b26-joint 0e45a8bb59
Ran:
- Types of substrate/analysis, edge/words, ui/subjects, app/plane and what they rest on: pass. One earlier run failed on a missing import (`Calculation` in workbooks.ts). Port's packages weren't compiled: every new part is optional, and none of them makes an `AnalysisStart`.
- `pnpm once`, each passed on its first run: packages/substrate/analysis/test/typed.test.ts (3 cases), packages/ui/subjects/test/typed-in-text.test.ts (2), packages/app/plane/test/in-counts.test.ts (1).
- Biome, package-keys, `canon merged --dry-run` (raises no contract notice): clean.

To run, once, by the last reader, after all mends: substrate/analysis, substrate/analysis-proposals (its tests stand on analysis' test world), ui/subjects, edge/words, app/plane; and B's packages.
After the reader (read.md): typed.test.ts and in-counts.test.ts ran again once after the reader's mends, and passed; tools/world-analysis, which starts analysis for the worlds of some dozen slice packages, lacked `figures` and didn't compile: it gives a reader that answers null of both. So in those worlds a typed figure reads "can't be told"; a case that needs "not found" there needs a way to give a reader.

NOT run yet: the two new lines of packages/substrate/analysis/test/workers/unfound.cases.ts (an old file; walked by hand, types pass).

Old cases searched: those of substrate/analysis compare a read with what creation answered, and both tell the same; no case compares a tie or a calculation with a whole literal. The rows of in-figures.test.ts all have a currency, so none changes. ui/subjects' made-up calculations lack the new parts, and nothing is said of them.

## What B must do (on this head and Port's claude/br-judging 13156572a3)
NOT to be built: nmnshfj79 (FigureTold) stands there already. slice/case-facts' contract is at 99,999 bytes there: shorten first.
The shape: `Calculation.inText?: { [name]: TypedInText }`, `TypedInText = { amount: boolean | null; period?: boolean | null }`, `countsUnfound?: true`. The name is the input's, `threshold`, or the id of a standing tie, which is its input's name in `calculationForCase`.
1. slice/case-facts contract.ts, src/calculation-shape.ts: `inText?` on a carried figure (`period` left out, never null, where none was given: M10); `countsUnfound?: true` in both engines' fields (`false` is no form).
2. slice/case-words: `label.input_as_read` says "As a member of the team entered it"; five sentences: not found; not known ("It is not known whether the words cited for this figure give it.", M8); another year; period not known; the result ("... wasn't found as entered ...", with "a member of the team", M3).
3. slice/case-checks src/calculations.ts `inputStated`: takes `calculation.inText?.[name]`; both kinds carry the mark.
4. slice/case-document content.ts, evidence.ts: the sentences go by `inText`, not under `figure.asRead` (M9); one function of them for an input and for a figure told (S3; look at what br-judging has); where marked, a calculation's texts stand among members' words, in `legTexts`, `leg`, `calculation` AND `findingShown` (M5).
5. tool/case-checker specification: the two parts, and that what is marked bears out no sentence of fact.
6. slice/filings src/worked-out.ts `calculationTexts`: `null` where `held.calculation.countsUnfound`, as for `ofActs` (M4).
7. edge/words codes/slice-case-judging.ts (`claim_not_shown`, `words_not_shown`, `sentence_fact_not_cited`) and action-screens.ts (`screen.send.not-cited`, `screen.send.unsupported`): end with "If it comes from a calculation, open that: it says where a figure it rests on wasn't found in the words cited for it." (M6)
8. From Port: a money fact whose source is another money fact gets no "entered" mark.
9. Search their old cases that run over the whole plane with a typed figure (they meet the real reader now): slice/breach-effects, case-checks, case-evidence, case-preparation, filings (sentences.cases.ts), project-stances, question-reading, reevaluation, success-records. Where the made-up paper doesn't print the figure, it reads "not found".
10. The page docs/engineering/slices/port/owed/b27-typed.md names your packages already: take out a line whose contract you don't change.
