# flb2-r5: whose closed days a request waits on, and whose practice stands beside a deadline

Mends both halves of the flaw notice `nxbavn8mg` (`validate` of `found/jurisdictions`), and meets what [`flb2-d.md`](flb2-d.md) left under "Owed by others".

- `found/jurisdictions`: a venue's `receipt` names the closure list by which its closed days are told (`closures`), and `validate` asks for it. The City's is `city`. What comes after a venue's `cutoff` goes by the same list, so a venue with a cutoff must have a receipt rule.
- `found/jurisdictions`: a deadline's `observed` says whose practice it is (`bodies`, levels among the deadline's own), and `validate` asks for it where the deadline is for more levels than one. The practice beside `records_response` is the City's.
- `found/jurisdictions`, the like, mended: the three deadlines for answering a grand jury said nothing of whose they are. The 90 days, and the six months for further analysis, are a county's, a city's or a district's; the 60 days are a county officer's or agency head's (Pen. Code §§ 914.1, 925, 925a, 933(c), 933.05(b)(3), 933.5).
- `found/civil-time`: the day of receipt, and the day after a cutoff, roll on the list that the receipt rule names, whatever list the rule is counted on. So the note `receipt_closures_open` is gone, with its words in `edge/words`.
- `found/civil-time`: a rule's practice is counted for an office of a level it is for, left out for an office of another, and undetermined, with no date, where the level isn't known (`practice_unstated`).

## The deadlines whose answer moves

Every rule of both profiles that counts from receipt or has a practice was counted before and after, from each day of 2 January 2026 to 26 November 2027 (the test profile's to 27 November 2026), for each level it is for and for an unknown one.

| Rule | Office | Received | Before | After |
|---|---|---|---|---|
| `records_response` | City, not known | Fri 3 July 2026 | 13 or 16 July (extended: 27 or 30 July) | 13 July (27 July) |
| `records_response` | City, not known | Fri 25 September 2026 | 5 or 8 October (19 or 22 October) | 5 October (19 October) |
| `records_response` | City, not known | Fri 12 February 2027, 9 April, 18 June, 24 September | two dates | the earlier |
| `records_response` | City | Wed 31 March 2027 | 15 or 16 April (5 or 6 May) | 16 April (6 May) |
| `records_response` | City | Thu 9 September 2027 | 23 or 27 September (14 or 15 October) | 27 September (15 October) |
| `records_answer` (test profile) | City | 16 March 2026, 17:00, and 17 March | 23 or 24 March | 24 March |
| `records_answer` (test profile) | City | 29 August 2026, 17:00, to 31 August | 5 or 7 September | 5 September |

The practice is told for the City alone beside `records_response`: beside a request to the County, the state or a district there is none. Beside the two federal deadlines it is told for a federal office, and no longer where the level isn't known.

## Owed by others

- `found/jurisdictions`, `found/civil-time`, `found/recognisers`: four more facts whose body isn't asked: the business days of 2027, the days for minutes, the fiscal year of every body, and an office's zone and own closed days. Flaw notice `n81025sf8` (`Profile`).

## Must act

- `found/jurisdictions` `Profile` -> `slice/action-dates`: where a rule's date is shown with a practice beside it, `observed` may be missing for an office that has none, and that says nothing of the rule's own date. The three deadlines for answering a grand jury have `bodies` now: they are the levels of the body that answers, never of the grand jury that an action speaks to, so none is left out by the grand jury's level.
- `found/jurisdictions` `Profile` -> none: every other user hands the profile on, and reads neither a `receipt` nor an `observed`.
- `found/civil-time` `NoteCode` -> `ui/subjects`: take `receipt_closures_open` out of `RECEIPTS` in `src/due-working.ts`; no answer has it any more.
- `found/civil-time` `ReasonCode`, `RuleTrace`, `Observed`, `RuleQuery`, `evaluateRule` -> none: a date that was one of two is one, a practice is missing where the office has none, and their users read both already.
