# P1: what was made
1. `found/rule-questions`: `RuleList.part` (never left out), `ListPart`, `TextPart` `not_looked_at`, `samePart`, `coversPart` (src/part.ts); faults `part_untold` and `one_way`; the second reader's rule has the part.
2. Eight drafts: six name a part (1, 2, 3, 5, 6, 8), two ask about all (4, 7). What they left `open` or to a judgment as another duty is named as not looked at. 1, 2, 3, 5, 6 and 7 come out both ways, with an example of each.
3. `found/jurisdictions`: the three lists and digests; two comments.
4. `slice/case-facts`: `OutcomeTold.part`, the sentences. `slice/norm-answers`: `part` in `Shows`, `OutcomeHad`, `NormHeld`, noted with the outcome; the same outcome on another part is another outcome, and is told as one. `slice/determinations`: `part` in a listing's norms, a line's norms, `CureShown`. `slice/breach-effects`: a later act cures only where `coversPart` (`curesPart`, src/line.ts, asked where a cure is linked and where it is read); `ConsequenceShown.part`. The assistant is told in three purposes never to tell an outcome without its part.
5. `edge/words`: the two sentences on a cure refused or fallen.

**More than the paper has:** `NormHeld.part` and `DeterminationInLine.norms[].part` (breach-effects judges by these), `CureShown.part` and `ConsequenceShown.part` (each tells an outcome, and `d738cc` lets none be told without its part), `one_way`.
**Where the canon governs over the paper:** `0bwqpp`, `rk77wf` and `7kx8wp` ask that a list can come out either way; the paper left it to whoever finishes the lists. So `readList` refuses a list that can't, but only where its own open question is the cause.

# P1 read blind, and its mends (by the writer of P2)
Certain faults, mended in 6a9932fd3 and 7f211ff11:
1. A member's To-do "what the evidence shows of a rule changed" (`slice/determinations` src/items.ts) compared the outcome's word alone: with the same word on another part it was never raised. The feed (`NormAnswersChanged.part`) and `RESTATED` now have the part.
2. `breachEnded` and settling harm as nothing took "followed" on any part as "no breach": now only on every part that was broken (`NormHeld.broken`, `isCleared`).
3. A label of `slice/action` said "something found to keep the rules", an outcome without its part.
4. Draft 2 marked "by the presiding officer, or by a majority" as asked, and no question asks it: now not looked at, and named.
Found right: `one_way`, the digests, the exceptions of the eight drafts (each asked, none among what wasn't looked at), cures, the sentences.
# P2: what was made
0dc646725: `slice/case-document` (`partLine`, `rule.part`, `rule.whole`, `readBefore` by part, a form without the part or with nothing named as not looked at refused), `slice/case-judging` (a cure by `coversPart`; blanks in a part), `tool/case-checker` (`RuleCheck.part`, its lines, the specification), `ui/published` (`partSaid`), `ui/matter` (`outcomeWord` with its part; the line at the top gives none), `ui/subjects`, `edge/words`. `checkStated` needed no code: a rule is stated anew and compared whole, `part` with it; a test shows it. 5782029db the key lists, 785525b7f the page of what is owed, 682783f06 origin/main taken in.
**Read by nobody but their writer:** 6a9932fd3, 0dc646725, 785525b7f, 7f211ff11.
# What ran
Files of tests, alone: case-document 4 files, case-judging 2, case-checker 3, ui/matter, ui/subjects, ui/published, edge/words, rule-questions' drafts, breach-effects' cures: pass.
`pnpm check` at 7f211ff11, one package at a time, all pass: slice/determinations, slice/norm-answers, slice/breach-effects, slice/case-document, slice/case-judging, tool/case-checker, found/rule-questions, edge/words, ui/matter, ui/subjects, ui/published. `tsc -b` of the whole repository: no error. Key lists hold; the titles this unit cites are the canon's. `canon merged --dry-run` raises four notices: slice/success-records, slice/escalation (two), slice/action-keeping.
