# The types of the AI flow's pieces 1 and 4a to 4c, as pushed on claude/sm-b36-read-on
Optional fields are missing until somebody fills them. No type's text says that; the code does where a caller could be misled.

| Package | Name | Filled by |
|---|---|---|
| slice/ai-accounts | `AccountToPay.of`: "member", "project", "team" | DONE: `ranking.ts` `sequenceFor`, `held.ts`. Another project's or the team's account on a member's own list is "team" (b36-t/paper-credentials.md) |
| slice/ai-use | `Chosen.of` | DONE, `choose.ts` `hold` |
| slice/ai-use | `UseAsked.only {account, ai}` | 4a: `decide` branches before `along`, `judge` is told which AI. NOT heeded yet (a line in `decide` says so); nobody gives it |
| slice/run-kinds | `ReadOn {run, papers, settled?}`, `ask.on?` | piece 1 B sends `run`, `papers`; A parses and reads them (`parsing.ts` refuses `on` today); `settled`: 4c |
| slice/answer-check | `AnswerSearched.notWhole?` | piece 1 A |
| slice/answer-check | `AnswerSearched.stronger?` ("not", "read", "compared"), `parts[].wholeOn?`, `SearchedLeft.onlyFirst?` | 4b; "compared" 4c |
| found/ai-jobs | `AnswerFromRecord.two?`, `parts[].wholeOn?` | 4b, by `joined` |
| slice/assistant | `AssistantStart.stronger?` | 4a; app/plane gives none until the offer |
| slice/assistant | `RunQuoted.most` (required) | 4a; `null` now, which is true: none would be asked |
| slice/assistant | text: four rows of the table of states, the rule "a stronger AI", `on` in the job's rule and at `quoteRun`, `runProgress` | piece 1 A (`on`), 4a and 4b (the rest) |

Cut, as Arch has it: `oneSays`; `question_spent` (now `little_left`).
NOT in this commit, since they are functions and need their code: `joined` and `twoLines` of found/ai-jobs. Both are new items, so no user of an old one changes.
`nb4kv94qp`: no field, code alone (record-paper.md).
edge/words `bound.test.ts` will be red until the screen of row 4 has words for the new codes of `AnswerSearched` (`stronger.why`, `stronger.onlyFirst.why`, `stronger.pairs.says`, `did`).
Case written, never run: slice/ai-accounts `test/workers/whose-ai.cases.ts` (named in `test/workers.test.ts`).
