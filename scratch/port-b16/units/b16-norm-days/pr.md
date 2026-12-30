# Norms: the days on which it may turn whether a rule was in force

Of an act known only to several days, the packages above ask whether a rule was in force on the first day and the last. A rule overridden from April to June then reads firmly in force "in 2024". `inForceTurns` of `substrate/norms` gives each day on which that may turn, so that they can ask on the days between. This is the lower half of `n98e54kzd`; the notice stays open until the packages above use it. No answer changes, and nobody uses the read yet.

## Rulings (a session's; none is in Bob's words)

- **The read gives days and no verdict.** `slice/norm-answers` judges by what counts in a project, and takes single overrides, versions and records out of each day's answer; an answer for the span made beneath couldn't be taken apart so. Cost: each user asks once for each day.
- **It answers `{ days }`, not a bare list,** so that it goes into `daysToAsk` as it is and nobody takes it for all the days to ask on, which the first and last belong to as well.
- **A day is never kept or shown,** since it may tell of a document that others may not see. The contract says so; nothing enforces it.
- **Every known-through record gives its day, not the latest alone,** since whoever leaves the latest out falls back on an earlier one. The search of norms by days works by the same function and so asks on a few days more; its answers are the same.
- **It goes over every version of the instrument, one that no longer competes included.** A needless day costs one more question and changes no answer; one left out would be the flaw again.
- **Nine comments of the contract are shorter,** and promise the same, to make room: it has 99,999 of 100,000 bytes. Cost: the next item needs a further cut, or the package split.
- **The new cases stand in a test file of their own,** `test/turns.test.ts`, by the rule for new cases.

## Tests

`packages/substrate/norms/test/turns.test.ts`, once, passed: over every day of fourteen months, no answer of the three reads turns on a day that isn't told, with a portion repealed alone in a month, two overrides, two known-through records, a codifier's copy with a later version, and a version resting on two captures; the exact days of bands; and that what the call may not see gives none.

## Who must act

`substrate/obligations`, `substrate/norm-binding`, `slice/norm-answers`, `slice/success-records` and `slice/determinations`: `docs/engineering/slices/port/owed/b16-norm-days.md` says how. `substrate/norm-binding` must wait until `slice/determinations` leaves days out of what it pins.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2UhKGLR6eqitpZgtGS
