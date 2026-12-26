# flb2-j5: whose the days for minutes and the fiscal year are, and an office's own clock and closed days

Mends points 2 to 4 of the flaw notice `n81025sf8` (`Profile` of `found/jurisdictions`). Point 1, whose business days Gov. Code § 7922.535(a) means from 2027, was mended by [`flb2-r5.md`](flb2-r5.md), and stays as it is. What the notice took in after this was built, which of the profile's offices a kind's venue is, is not touched here, so the notice stays open for that alone.

- `found/jurisdictions`: `practice.minutes_due_days` says whose it is (`bodies`), and `validate` asks for it. The first profile's is the City's (Oakland Mun. Code § 2.20.160(A)). Profiles that differ on it leave it out of the view.
- `found/jurisdictions`: a system may say of which bodies it publishes the meetings and records (`bodies`). The City's Legistar has the City's.
- `found/jurisdictions`: the fiscal year of whoever is not named (`*`) says for which levels it is (`bodies`), and `validate` asks for it; an entry with `level` in place of `body` is that of every body of a level. No level has two. In the first profile July's is the state's (Gov. Code § 13290) and a county's (§ 29001(e)), and a federal body's begins on 1 October (31 U.S.C. § 1102). A city's or a district's isn't said, since it may have another than July's (Gov. Code §§ 970(a), (c), 43120). The City's (Charter § 800) is given to each of its bodies that the profile names, the issuers of its sources too, which `validate` now lets a year name.
- `found/jurisdictions`: a level's year that one profile gives by `level` and another by its `*` is one fact in a view. Where they agree, the level's own entry is kept with both bases; where they differ, the year is withheld and told as `fiscal_year[<level>]` with each value. Oakland and Port Ellery together differ so on the federal year.
- `found/jurisdictions`: `bodyLevel` is new: the level at which a view's offices and the issuers of its sources put a body by its name, or null.
- `found/jurisdictions`: a deadline says by whose list the days are told on which the office asked is itself closed all day, where the law makes them holidays for the last day (`office_closures`; Code Civ. Proc. §§ 12a(a), 12b). It stands on the answer to a records request, a claim's presentation and the board's action on it, and the Brown Act's demand and cure. It does not stand on what is filed in court, nor on the comments to a grand jury's report, which go to the presiding judge: whether the body's own closed day moves those isn't said by § 12b in terms, so their last day is the earlier one.
- `found/civil-time`: `fiscalPeriod` finds the year by the body's name, else by its level: the caller's (`level`), or the profiles' (`bodyLevel`). Where neither is known, or no year is held for that level, the answer is undetermined. The year asked for `*` is the one for where nobody is named.
- `found/civil-time`: the day of receipt, a venue's cutoff and an office's close of business go by the clock of the venue or the office, where the profiles give it a zone of its own; where they disagree on it, the count is undetermined (`receipt_withheld`), and for a close of business the day alone is told, with why (the note `close_of_business_withheld`, for the hours too). A disagreement about another body's office of the same role changes nothing. An anchor written as whole days (`edtf`) is those days, as one of a `day` is.
- `found/civil-time`: a last day moves past the office's own closed days too, where the rule names a list for its level. Where the level isn't known, or no list is held for it or for that year, the office may be closed on the last day, so the due date is uncertain between that day and the next open one (the note `office_closures_open`), and the office is told as overdue only after the later. The same holds for an extension.
- `found/recognisers`: minutes are due only of a body whose practice it is: by its own level, where a profile names it, else by that of the bodies whose meetings the calendar's system publishes. Of any other, when they are due isn't known. The recognizer's version is 2.
- `substrate/money`: a fiscal label of a named body is placed by that body's year as `fiscalPeriod` finds it. One whose level nobody says is held undetermined (`body_year_unstated`), and was placed in July's year. An undetermined year cites every year the profiles give, a whole level's (`level`) and each profile's own where they disagree. Where they disagree on a body by any of its names, no other name's year is taken; and where they disagree on the year of whoever isn't named, a label that names nobody is not placed by the bodies they name.
- `substrate/money-sums`: where no label names a body, the year suggested is the profiles' for where nobody is named, so the federal year doesn't silence it. Where the profiles disagree on it, or on a named body's by any of its names, none is suggested.
- `edge/words`: the words of the two new notes, in `Met`'s `NoteCode` of `found/civil-time`.
- `ui/subjects`: a due date uncertain by `office_closures_open`, alone or beside another note, is told as from the first day to the last (`RANGES` of `src/due-working.ts`), since a day between them may be it.
- `slice/action-dates`: a member's calendar file says why a day is open where a note of the count alone tells it: the office's closed days, whose business days are meant, the office's rule on receipt, a month without that day. It said of each that the day the date goes by isn't known exactly, which was untrue.

## The answers that move

| What | Of whom | Before | After |
|---|---|---|---|
| August 2026 | United States Congress | FY2026-27 | FY2026 (1 October 2025 to 30 September 2026) |
| August 2026 | a body whose level isn't known; a district; a city that no profile names | FY2026-27 | undetermined |
| `records_response`, received 30 August 2026 | City | 9 or 10 September | 10 September |
| `records_response`, received 25 August 2027 | City | 9 or 10 September | 10 September |
| `claim_presentation_injury`, from 9 March 2026 | City | 9 September | 10 September |
| `claim_board_action`, from 26 July 2026 | City | 9 September | 10 September |
| `brown_act_demand_agenda`, from 10 August 2026 | City | 9 September | 10 September |

The City is closed on 9 September, Admission Day, and the courts are not (Code Civ. Proc. § 135). For the County, the state, a district and an unknown level, each of these rules now tells two days, the one told before and the next open one: `claim_board_action` from 26 July 2026 reads 9 or 10 September. An amount that a team has already recorded under a fiscal label, and that was placed, stays as it was placed; none is held yet, since nothing is installed.

## Met

- `found/recognisers`: the requirement notice `nbzr8gmdt` (`vkn739`, item 881): a directory's entries leave out what `contactFinder` finds, as they say, so the titles of the three citations alone change.
- `substrate/money`: the requirement notice `nk7v8fv17` (the same change): what is refused is what `contactFinder` finds, and the titles are the entry's, so nothing changes.

## Must act

- `found/jurisdictions` `Profile` -> none: `found/civil-time`, `found/recognisers`, `substrate/money` and `substrate/money-sums` read what changed, and are brought into step here; every other user hands the profile on.
- `found/civil-time` `fiscalPeriod`, `FiscalTrace` -> none: `found/calc`, `substrate/analysis` and `substrate/datasets` ask for the year of `*`, which is as it was, or of a body that a member names, and take an undetermined answer already; none of them knows a body's level.
- `found/civil-time` `NoteCode` -> none: `ui/subjects` tells a due date that is uncertain by `office_closures_open` as any day from the first to the last, here. `slice/action-dates` gives it as a reason in a member's calendar file, here too.
- `found/civil-time` `evaluateRule`, `RuleTrace`, `ReasonCode` -> none: a last day and a time may differ, an answer may have two days where it had one, which every user takes already, and what is new in the trace may be missing.
- `found/recognisers` `TemporalWhy`, `PracticeValue`, `practiceValue`, `Reading` -> none: nobody else reads a practice, and the reason's words say what it says now.
- `substrate/money` `FiscalYearUnread` -> none: the same reason, for one case more, and a `level` that may be missing.
