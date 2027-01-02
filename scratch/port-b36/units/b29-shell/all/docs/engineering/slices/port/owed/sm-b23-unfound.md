# sm-b23-unfound: nobody is late by a day that isn't in the words cited for it

A date of an action, or of an option, goes by a day that a member entered. Where the passage cited for it, or every paper that attests its event, was read and doesn't give that day, the date keeps its day, says that it wasn't found, and is told as passed by nobody. It is reckoned at each read and kept nowhere.

## Must act

- `slice/action-dates` `ClockShown` -> none: `isDueUnfound` is new; `ui/action` and `ui/matter` say it, and `slice/plans` and `slice/filings` go by it, in the same pull request. Everybody else goes by how the date stands.
- `slice/action-dates` `registerDayReader` -> none: `app/plane` fills it in the same pull request.
- `slice/action-dates` `DayGiven` -> none: it is what `registerDayReader` takes.
- `slice/action-dates` `isDateUnfound` -> none: `slice/plans` asks it in the same pull request.
- `slice/action-dates` `OpenRequest` -> none: `closes` may be undetermined as it was before, and `ui/case` says so.
- `slice/action-dates` `deadlinesFile` -> none: a comment alone, on what the file says of such a date.
- `slice/plans` `OptionDate` -> none: a day is withheld as it is of an event already.
- `slice/plans` `PlanCheck` -> none: a comment alone; `undetermined` is an answer that its pages draw already.
