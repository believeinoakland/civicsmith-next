# `br-walk-words`: words and days that the cited text doesn't have

From the first internal walk: findings F16, F18, F19, D30, E10 and E22, and part of E21.

## Must act

- `substrate/obligations` `Adoption` -> `ui/subjects`: draw `inText` beneath the clause named, on a power's page and a due date's, with who entered it (`screen.subject.words-not-found`, `screen.subject.words-untold`); neither where the source is a dependency, or practice that cites nothing.
- `substrate/obligations` `TextReader`, `registerTextReader` -> none: `app/plane` fills the slot here.
- `substrate/obligations` `ObligationVersion` -> `ui/subjects`: draw `dueInText` of the current version beside its due day, and beside a trigger that is that day, instead of "Stated in" alone (`screen.subject.day-not-found`, `screen.subject.day-untold`).
- `substrate/obligations` `ObligorRefused`, `declareObligation`, `reviseObligation` -> `ui/subjects`: an act on an organization's page that records its sector (`set_sector`), led to from the reasons `sector_not_recorded` and `acting_for_not_recorded`; notice nk3s8n7w6 stays open until it is there.
- `substrate/obligations` `registerDayReader` -> none: `app/plane` fills the slot here.
- `substrate/obligation-forms` `UndeterminedReason`, `DueInText` -> none: an occurrence that would be overdue, met or met late by a day that its passage was found not to give is `undetermined`, by `due_day_not_found`, and so is one by the day of an event it is counted from, or that met it, whose own passage was found not to give it; whoever asks takes it as any other reason, and the words are in `edge/words`.
- `substrate/obligation-forms` `Occurrence` -> `ui/subjects`: where `isDueUnfound` is there, say beside the due day, before it comes too, that it wasn't found in the words cited (`screen.subject.day-not-found`).
- `substrate/obligation-forms` `Match` -> none: one on a day still to come that its passage was found not to give may have been, so that nobody is overdue by it.
- `substrate/obligation-forms` `TransitionCause` -> none: that such a day passed is recorded as `due_may_have_passed`.
- `substrate/obligation-forms` * -> none: the comments say so.
- `slice/case-facts` `CitedOccurrence` -> none: `due` is `null` too where the passage cited was found not to give the day; `slice/case-checks` makes it so here.
- `substrate/obligations` * -> none: comments made shorter, which promise the same.
- `substrate/time` `DatedFact`, `Attestation` -> `ui/subjects`: draw `inText` in `doubtsOf`, and in the choice of a document's date (`screen.subject.day-not-found`, `screen.subject.day-untold`).
- `substrate/time` `DatedFact` -> `ui/find`: say, as a date is recorded or right after, that the words cited weren't found to give it (`inText`).
- `substrate/time` `DatedFact` -> none: `substrate/people`, `slice/breach-effects`, `slice/case-checks`, `slice/norm-answers`, `slice/success-records` and `slice/determinations` (outside the team) take no day that was found not to be in its passage for a document's own, here.
- `substrate/time` `isDayUnfound` -> none: `substrate/obligations`, `slice/filings`, `slice/case-checks` and `slice/determinations` ask it here, for a letter's day of an act and a case's connection too.
- `substrate/time` `DayReader`, `registerDayReader` -> none: `app/plane` fills the slot here.
- `substrate/time` `ownDaysOf`, `statedOrder` -> none: a day that its passage was found not to give is none of its document's own, as one marked stale; whoever asks them takes the answer as it comes.
- `substrate/time` `TeamEvent`, `TeamDocument` -> none: `substrate/calendar` takes `isDayUnfound` here, and a day found not to be in its passage is none on which a document says it was published.
- `substrate/calendar` `DeadlineTold` -> none: counted from an event's day that no paper gives, it tells no day and that this can't be told (`anchor_undated`); `slice/assistant` passes on what it answers.
- `slice/plans` `PlanCheck` -> none: that a date passed, or falls before its phase, is undetermined where the date goes by such a day; `ui/matter` draws the two answers already.
- `slice/counsel-packets` `PacketShown` -> none: a deadline counted from such a day is said with no day; `ui/action` draws one that isn't known already.
- `substrate/time` * -> none: comments made shorter, which promise the same.
- `substrate/norms` `InForceReason` -> `ui/subjects`: where `boundNotStated` has `lastKnown`, say that day (`screen.standard.last-known`). `ui/matter` does here.
- `substrate/norms` `InForceReason`, `inForce`, `versionInForce`, `inForceTurns` -> none: on the one day a version is stated to start it is in force though no end is stated, and the day after is one on which it turns; whoever asks takes both as they come.
- `substrate/norms` * -> none: comments made shorter, which promise the same.
- `substrate/dataset-forms` * -> `ui/subjects`: an empty reason or decision whose `reason_said` or `decision_said` is `not_found` or `not_checked` is told by that word of `acts-table`, as `none_stated` is.
- `substrate/dataset-forms` * -> none: `substrate/like-cases` counts such an act apart already, as `reason_not_told` or `ending_not_told`.
- `substrate/calendar` `StageUndetermined`, `LateStageMeasure` -> none: a stage timed from an event whose day its passage was found not to give is undetermined (`anchor_undated`, whose words in `edge/words` say so now), never overdue, and bears out no lateness.
