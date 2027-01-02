# `b33-b2-noticed`: to whom it is told what was decided of something noticed as overdue

Item 1418's branch, with B2 (`nj1rr41cy`).

## Must act

- `slice/understanding` `noticedDecisions`, `NoticedDecided` -> none: of something overdue a decision is answered only to whoever made it, was told that what it was made on came overdue, or reads the duty so now. `last` is the last of those that the call is answered, and `said` is `null` to anybody else who wasn't told each time it was overdue and by when it was due. `ui/home` and `ui/projects` show what they are answered, with no change.
- `slice/understanding` `adoptedInto` -> none: it answers as `noticedDecisions` does, and `slice/projects`, which alone asks it, shows what it is answered.
- `slice/understanding` `decisionsBy` -> none: it passes over what `noticedDecisions` would keep from the call, and so answers by a promise. `slice/aspirations`, which alone asks it, waits for it here.
- `slice/understanding` `readHypothesis`, `Hypothesis` -> none: of something overdue, `fromFinding` is `null` to anybody but whoever holds the hypothesis. No page shows it.
- `slice/understanding` `readNoticed`, `decideNoticed`, `askOfNoticed`, `surfaceNoticed`, `holdHypothesis` -> none: what isn't noticed now for the call is refused alike whether or not anybody did something with it: as `noticed_unread` while any source that the call reads is silent.
