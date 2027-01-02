# br-walk-words: account

- Way: design.md. For Port B: mark.md. Who must act: docs/engineering/slices/port/owed/br-walk-words.md.
- substrate/time: `registerDayReader`, `DatedFact.inText`, `Attestation.inText`, table `day_in_text` (new; no old row changes). `ownDaysOf` and `statedOrder` leave out a day found not to be in its passage.
- substrate/obligations: `registerTextReader`, `Adoption.inText`, column `in_text` (step 3 of `obligation`). `answerFor` drops `lastKnown`, so that no recorded change comes to rest on the paper of a known-through record.
- substrate/norms: `lastKnown`; first day (`firstDay`), one more turn, the day after it.
- substrate/datasets: `tellingOf`; two values. like-cases: its comment alone.
- app/plane: src/in-text.ts, a new dependency on found/recognisers (package.json, tsconfig, lockfile by hand, checked by a frozen install).
- slice/contradiction: a side's date skips such a day. ui/matter: draws `lastKnown`.
- tools/world-analysis: office-acts is given a text reader, else every made-up reason in the slices' worlds would read `not_checked`.
- Older cases mended: norms inforce (lastKnown), turns (day after the first), find (in force on its first day); obligations acts (adoption). Read and found to hold: judgments standing, counsel-packets moved-law, determinations standing, norm-answers enough/between/own-policy, analysis calculations, case-checks adopted/rule-not-shown, obligations passed-over/condition/resting/force, plane program.
- Runs: five new files by `once`, each once, all passed the first time (datasets in-text before main was taken in, which main hadn't changed). None failed. time's contract lost some words of a comment after its file had passed (the limit of 100,000 bytes, seen late): its `once` pass isn't kept by that, one avoidable run, made by the later check.

First reading (31 December): mends in 5 commits after bc33af479a. An older case was missed (norms ended.cases.ts, turns of an open law). No test was run by the reader.

Second reading (31 December): five commits after 4a55e5dc78. No test was run by the reader. Older cases: read again by a search of every start day with no end stated, in all packages above norms (standards ends.cases.ts, which nobody had named, holds, since an adopting act goes by whether it ended), of every refusal of an obligor, and of every use of the two readers.
