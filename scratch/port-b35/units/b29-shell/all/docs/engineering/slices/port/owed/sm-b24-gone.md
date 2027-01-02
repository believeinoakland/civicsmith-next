# sm-b24-gone: a day whose cited paper is gone is held against nobody

Once the record holds the paper that a date cites no more, nobody can look up its day. So the date reads as one whose day wasn't found, whatever was found before: it keeps its day, is marked, and is told as passed by nobody. Nothing is kept of what the passage gave.

## Must act

- `slice/action-dates` `ClockShown` -> none: a comment alone; `isDueUnfound` now stands too where the paper is gone, and its sentence on the pages says so.
- `slice/action-dates` `isDateUnfound` -> none: a comment alone; `slice/plans`, which asks it, is changed in the same pull request.
- `slice/action-dates` `deadlinesFile` -> none: a comment alone, on what the file says of such a date.
- `slice/plans` `OptionDate` -> none: a day is withheld as it is of an event already.
