# flb2-r5: whose closed days a request waits on, and whose practice stands beside a deadline

Mends both halves of the flaw notice `nxbavn8mg` (`validate` of `found/jurisdictions`) and part 1 of `n81025sf8` (`Profile`), and meets what [`flb2-d.md`](flb2-d.md) left under "Owed by others".

- `found/jurisdictions`: a venue's `receipt` names the closure list by which its closed days are told (`closures`), and `validate` asks for it. The City's is `city`. What comes after a venue's `cutoff` goes by the same list, so a venue with a cutoff must have a receipt rule.
- `found/jurisdictions`: a `receipt` and a `cutoff` say who sets them (`set_by`: `law` or `body`), and `validate` asks for it. The City's receipt rule is its staff guide's, so `body`. The guide could not be read again, so its citation says that the City's own closed days are taken.
- `found/jurisdictions`: a deadline's later text (`amended`) that counts business days without saying whose has `business_days: "unstated"`. Gov. Code § 7922.535(a), as it reads from 1 January 2027, is one.
- `found/jurisdictions`: a deadline's `observed` says whose practice it is (`bodies`, levels among the deadline's own), and `validate` asks for it where the deadline is for more levels than one. The practice beside `records_response` is the City's.
- `found/jurisdictions`, the like, mended: the three deadlines for answering a grand jury said nothing of whose they are. The 90 days, and the six months for further analysis, are a county's, a city's or a district's; the 60 days are a county officer's or agency head's (Pen. Code §§ 914.1, 925, 925a, 933(c), 933.05(b)(3), 933.5).
- `found/civil-time`: the day of receipt, and the day after a cutoff, roll on the list that the receipt rule names, whatever list the rule is counted on. So the note `receipt_closures_open` is gone, with its words in `edge/words` and its use in `ui/subjects`.
- `found/civil-time`: where the receipt rule or the cutoff is the office's own, the law's date is counted from the day given too, and is uncertain between the two, the earlier first (`receipt_rule_own`). The office's practice is counted from the day it goes by itself.
- `found/civil-time`: where the law doesn't say whose business days it means, they are counted on the rule's list and on the office's own closed days, and the date lies between (`business_days_open`). Where the office's own aren't held, the earlier day leaves out weekends alone. The last day still rolls on the courts' list (Code Civ. Proc. §§ 12a, 135).
- `found/civil-time`: a venue that doesn't say whom it is for leaves both days (`receipt_rule_open`); it was taken to hold for every office.
- `found/civil-time`: a rule's practice is counted for an office of a level it is for, and left out for an office of another. Where the level isn't known it is told if it is for every body that the kind's records laws bind, as a federal request's is; else it is undetermined, with no date (`practice_unstated`). Where the profiles disagree on it, it is undetermined and no longer missing (`practice_withheld`).

## The deadlines whose answer moves

Every rule of both profiles that counts from receipt or has a practice was counted before and after, from each day of 2 January 2026 to 26 November 2027 (the test profile's to 27 November 2026), for each level it is for and for an unknown one. Of the kinds of change:

| Rule | Office | Received | Before | After |
|---|---|---|---|---|
| `records_response` | City, not known | Fri 25 September 2026 | 5 or 8 October (19 or 22 October) | 5 October (19 October) |
| `records_response` | City | Sat 1 August 2026, and any day the City is closed | 13 August | 11 or 13 August; the City's practice: 13 August |
| `records_response` | City | Mon 1 February 2027 | 17 February | 16 or 17 February |
| `records_response` | County, state, district, not known | Mon 1 February 2027 | 17 February | 16 or 17 February |
| `immediate_disclosure` | City | Sat 3 January 2026, and any day the City is closed | 8 January | 7 or 8 January |
| `records_answer` (test profile) | City | 16 March 2026, 17:00, and 17 March | 23 or 24 March | 24 March |
| `records_answer` (test profile) | City | 29 August 2026, 17:00, to 31 August | 5 or 7 September | 5 September |

From 2027 a time that runs over a weekday holiday is mostly told as two days. The practice is told for the City alone beside `records_response`: beside a request to the County, the state or a district there is none.

## Owed by others

- `found/jurisdictions`, `found/civil-time`, `found/recognisers`: three more facts whose body isn't asked: the days for minutes, the fiscal year of every body, and an office's zone and own closed days. Flaw notice `n81025sf8` (`Profile`), parts 2 to 4. By part 4, the latest day told for a body whose own closed days aren't held may be a day too early, never too late, where that body alone is closed.

## Must act

- `found/jurisdictions` `Profile` -> `slice/action-dates`: where a rule's date is shown with a practice beside it, `observed` may be missing for an office that has none, and that says nothing of the rule's own date. The three deadlines for answering a grand jury have `bodies` now: they are the levels of the body that answers, never of the grand jury that an action speaks to, so none is left out by the grand jury's level.
- `found/jurisdictions` `Profile` -> none: every other user hands the profile on, and reads neither a `receipt` nor an `observed`.
- `found/civil-time` `NoteCode`, `ReasonCode` -> none: the words of the new codes (`receipt_rule_own`, `business_days_open`, `practice_withheld`) are in `edge/words`, and `ui/subjects` tells a date by the two notes, here.
- `found/civil-time` `RuleTrace`, `Observed`, `RuleQuery`, `evaluateRule` -> none: a date may be one of two, as before, a practice is missing where the office has none, and their users read both already.
