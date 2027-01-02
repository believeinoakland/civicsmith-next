# `sm-b34-answers`: answering from the record, the third trial's mends and the next words

The page `ai-answering-third.md` beside this one, §1 (points 1 to 6) and §2 (item 1420). `JOBS_OFFERED` stays empty, so every run of a team goes as before.

## Must act

- `found/ai-jobs` `AnswerFromRecord`, `answerFromRecord` -> none: `parts`, `with`, `differBy`, `namedAtFirst` and `isOpenUntold` are new, `apart` is gone, and a whole second reply is the answer. `slice/assistant` alone asks this job, and reads an answer that an older release kept.
- `slice/answer-check` `AnswerSearched`, `RunResult` -> none: `with`, `first`, `isOpenUntold` and `differBy` are new and may be missing, and `apart` is gone. `slice/assistant` gives them and `ui/ai` shows them, both here; the others only name other types.
- `slice/answer-check` `CheckedAgainst`, `checkAnswer` -> none: `isCutByProgram` may be left out, and then nothing is judged otherwise.
- `fleet/agent` `withLessEffort` -> none: it is new, and `slice/assistant` alone asks it.
