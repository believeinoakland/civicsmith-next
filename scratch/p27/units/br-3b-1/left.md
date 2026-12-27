# br-3b-1 after its third builder (all pushed on claude/br-3b; no pull request)
Merged in: origin/main with 1028, 1030, 1032; origin/claude/br-1b at 658c3b898. canon.sh, t.sh (runs the package's first tests) and rl.ts (holds both lists to `readList`) are here.

## 1. To build first: what a member says of another sum (decision 8)
Found/rule-questions has it all (sums.md) and `workOut` holds it. slice/norm-answers gives `Laid.sums` with `said: null` for each (`sumsLaid`, laid.ts), so a document with another sum reads `sum_unanswered` for now: safe, but no way out except laying the sum as an amount. Names to build:
- op `sayOfSums` (`say_of_sums`, reversible): `QuestionOfNorm & { document: string; sums: readonly string[] (keys); is: Wording }` → `{ norm }`; refusals `ActRefused | NothingAsked | NoSuchSum ("no_such_sum") | WordsAccuse | TooMany`. Several sums of one table share one text. Said anew, the later one holds.
- `SumShown = { document, sum: string (key), read: string | null, said: AnswerWritten | null, by, at }`; `QuestionShown.sums: readonly SumShown[]` (every sum but those laid as amounts); `readBeforeLaying` answers `sums` too, so that a member sees them before laying.
- key of a sum: its figure's canonical form (`sameSum`), one that can't be read has none and can't be answered.
- table `answers_sum` (act, project, pair, question, document, sum; exported; its rows go with the document in `clearGone`); words in `answers_words` by the act, so `wroteOn`/`removeAnswers` take `say_of_sums` too; a sum whose words were expunged is unanswered for `normStatement`.
- `NormStatement.from` carries `sums` with `said` already; the mark's `behind()` must take the acts. Accusing words refused as in leaving.ts. Words in edge/words; contract's rule "every sum is answered for" and the paper's point 29 say that the act isn't built: change both.
- The lists' own tests of tables: sums in cells are found unit by unit.

## 2. Not built, or not mine
- The full tests: tests.md.
- found/jurisdictions: this branch reworded both Port Ellery lists so that `readList` takes them, with new digests (held.ts). br-1b's lander does the same: take theirs, and run t.sh.
- `LaidShown.brought` is `null` always. Term searches of looks aren't kept. `once.ts` does the work each time.
- Decision 2: an unread document that was never noted before it went: told by `removedSince` alone.
- br-6 §12: marks and `not_publishable` built; the rest there is for 3b-3, 4a, 4b, 8c. br-8 §7: nothing falls here but that `mayGo` is asked of every document that counts (built); `breachEnded`, `CureShown.by`, `actCalled`, `templateBlanks` are for 3b-4, success-records, jurisdictions.

## 3. For others
- br-4a, br-4b: `stillPartOf` on `Shows` and `NormStatement`; `Laid.sums`; `NotReadCode` `sum_unanswered`. 3b-3: `NORM_ANSWERS_TEAM_TEXTS` is gone; `NormRead.removedSince` is new; the hold given to `removeAnswers` is asked of the project (`{ form: "bundle", bundle: project }`), and it takes acts of one project.
- substrate/calendar has a new read, `correctedDays` (additive).

## 4. Weak points: judge each
- Those of the paper's points 19 to 29, and: a look that found nothing can be left out as saying nothing; `normNamed` judges by the act's papers, else by the day the event gives; the first act on a norm not held before tells `answered`, never `restated`; a correction of hours or a zone makes every day corrected, thousands of days in `ReadBy.corrected`; nothing tells the consumer of a line, an attestation, an office corrected, a text checked or a calendar corrected before the daily round (reads are right at once).
- Bugs the first run found, look for their like: `Norm.passages` hold a standing with each passage; `localDay` refuses fractions of a second.
