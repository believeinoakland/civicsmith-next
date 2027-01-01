# `b31-after`: what the first trial of answering from the record showed

Item 1415. `JOBS_OFFERED` stays empty, so every run of a team goes as before.

## Must act

- `slice/answer-check` `AnswerSearched`, `RunResult` -> none: `notes` has two codes more, and `{ withheld: true }` keeps the notes of the sentences that are left. `slice/assistant` gives them, `edge/words` words them and `ui/ai` shows them, all here; `app/plane`, `slice/restore`, `slice/run-kinds`, `slice/run-web` and the other pages only name other types.
- `found/ai-jobs` `AnswerFromRecord` -> none: `counted` is given for fewer questions, and its form is the same.
- `slice/answer-check` `AnswerSearched` -> none: `days`, `withoutDay` and `also` are new, given by `slice/assistant` and shown by `ui/ai` here.
- `found/ai-jobs` `RecordPaper`, `dayInWords` -> none: `isMeetingDay` may be left out, and `slice/assistant` alone hands papers in.
- `slice/assistant` `AssistantStart` -> none: `paperDays` may be left out, and `app/plane` gives it here.
- `found/ai-jobs` `alsoBeside` -> none: it is new, and `slice/assistant` alone asks it.
- `substrate/time` `daysStated` -> none: it is new, and `app/plane` hands it on.
- `slice/run-kinds` `SaidBefore`, `AskedFor` -> none: `quotes` may be left out. `ui/ai` gives it with the newest turn, and `slice/assistant` alone reads it; to a run that isn't asked as a job it is never handed on.
- `slice/assistant` `ASSISTANT_LIMITS` -> none: `quotes` is new, and `ui/ai` keeps to it here.
- `found/ai-jobs` `answerFromRecord`, `otherWords`, `FormerQuestion` -> none: `former` may be left out, `notAnswered` of `otherWords` may be `null` where nothing was searched yet, `searched` may be left out, and `slice/assistant` alone asks these jobs.
- `fleet/agent` `EXCHANGE_BOUNDS` -> none: 140 looks and 200 pages are usual now, where 100 and 150 were; `slice/assistant` alone takes them, and its quote shows them.
- `slice/answer-check` `AnswerSearched`, `RunResult` -> none: `differ` is a list of sets of places, `notes` has the code `next_shown`, and a sentence rests on every paper that has its words. `slice/assistant` gives them, `edge/words` words them and `ui/ai` shows them, all here.
- `slice/answer-check` `checkAnswer` -> none: `why` is new beside `failed`, and `slice/assistant` alone reads it.
- `found/ai-jobs` `AnswerFromRecord`, `AnswerSentence`, `alsoBeside` -> none: `differ` is a list of sets, each copy has its own page's words, and a line that is told beside an answer has its copies too. `slice/assistant` alone reads them.
- `found/ai-jobs` `AnswerFromRecord` -> none: `apart` is new and may be missing in what an older release kept; `slice/assistant` alone reads it.
- `slice/answer-check` `AnswerSearched` -> none: `apart` is new and may be missing in what an older release kept. `slice/assistant` gives it, `edge/words` words the line over them and `ui/ai` shows them, all here.
