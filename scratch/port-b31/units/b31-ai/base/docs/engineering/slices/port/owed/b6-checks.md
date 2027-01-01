# `b6-checks`: `slice/case-checks` is cut in two

The drawing is [`case-check-forms.md`](../../splits/case-check-forms.md). What a case is held to, job 6 of [`civicsmith-states-breach.md`](civicsmith-states-breach.md), is built in `slice/case-checks`, and its new wants and notices are lines of `slice/case-check-forms`.

## Must act

- `slice/case-checks` `Acknowledged`, `CaseFault`, `CaseNotice`, `CaseWant`, `CHECK_VOIDS`, `CHECKED`, `CheckedLine`, `ConcernsShown`, `ConflictStated`, `DocumentShown`, `FindingWeighed`, `FORESEEN_VOIDS`, `MovedCause`, `MoveTold`, `OnlyAReader`, `RestsOnLeft`, `UNREAD_AS`, `Waiting`, `Wanted`, `WANTED_AS` -> none: they stand in `slice/case-check-forms` unchanged, and `ui/case`, `edge/words`, `slice/case-preparation` and `slice/case-signing` import them from there here.
- `slice/case-checks` `startCaseChecks`, `CasePins`, `judgeCase`, `whatMoved` -> none: their comments say where the table stands.
- `slice/case-preparation` `VoidCause`, `settlePrepared` -> none: their comments name `slice/case-check-forms`.
