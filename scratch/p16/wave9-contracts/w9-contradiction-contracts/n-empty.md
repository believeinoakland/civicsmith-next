A side whose words can't be given goes to whoever judges the pair as an empty text. Seen in the code, not run.

Evidence: `judgedSide` in `src/judging.ts` answers `eyes.words(side).words ?? ""`, so a passage not read yet, or a rule whose words can't be given, reaches the judge as `""`, and nothing says that anything is missing. `JudgedSide` promises "What is not stated is left out, and never filled". A judgment of "no conflict" made so hides the pair on no ground.

It matters once pairs are judged by the assistant, or by a member who goes by what `pairsToJudge` answers.

Mend, as the paper has it (`docs/engineering/slices/splits/contracts/slice-contradiction-acts.ts`): `pairsToJudge` answers `null` for such a pair, which stays `not_judged`, and `JudgedSide.inPart` says where more stands than was read. It comes with the code of the family (`docs/engineering/slices/port/owed/w9-contradiction-contracts.md`, wave 9).
