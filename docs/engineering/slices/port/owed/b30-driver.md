# `b30-driver`: a question answered from the record through the exchange

The second landing of item 1407: the driver in `slice/assistant`, for the trial's own tests alone. `JOBS_OFFERED` stays empty, so every run of a team goes as before.

## Must act

- `slice/assistant` `RunConditions`, `StoppedBy`, `RunWait`, `RunEnd`, `RunStepName`, `AssistantRunState`, `RunStanding`, `RunWaitsCode`, `RunEndedCode` -> none: the types of how a run stands are in `slice/run-states`, word for word. `app/plane`, `edge/words` and `ui/ai` take them from there, all here. `slice/case-signing` has a `StoppedBy` of its own, and never took this one.
- `slice/assistant` `*` -> none: its head names `slice/run-states`.
- `slice/answer-check` `RunResult`, `resultWithout` -> none: an answer may have `searched`, which only `slice/assistant`'s driver gives, and no result of today has; `ui/ai` shows it with the lines under the answer. `slice/run-kinds` and `slice/run-web` only name other types.
- `slice/assistant` `AssistantStart` -> none: `jobs` is optional, and `app/plane` doesn't give it.
- `found/ai-jobs` `*` -> none: `withNext` is new, and `slice/assistant` asks it here.

## Still owed

- `slice/assistant`: the second look, by an AI's other words, and one more message on new pages.
- `edge/words`, `ui/ai`: the lines under such an answer (`AnswerSearched`); until then the panel shows its sentences alone, and no team gets one.

## For the canon

- An entry for the package `slice/run-states`, without which `canon package-keys --check` can't pass for it.
