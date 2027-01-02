Found by Port #34 in reading claude/sm-b14-binds (unit 8b), 29 December 2026; by reading, no run was made. Raised by a worker of Port B #15.

What goes wrong: `Outside.from` and `to` are one day each, or `null`. Of a year or a month, a member writes down the first day of all that it surely holds: its last for `from`, its first for `to`. A charter says that the board stands apart "since 2023": `from` is then 2023-12-31. For an act of March 2023 `binds` answers `binds` by the body above, and an outcome may read `not_followed`, though the paper leaves it open whether the board was outside by then. The member also has to do that reckoning by hand, and the day that they write decides the outcome.

What it breaks: `ajxk3v` (undetermined where a date needed to decide is undetermined), for each day between what may be and what surely is.

It had no effect on main so far: what holds for the parts of a body isn't on main before unit 8b.

What to do: take each bound as a day, a month or a year, as an adoption's start is read (`start`, the first and the last day it may be). Between the first and the last day that a bound may be, the record is given as not known (`outsideOn` in `src/from-above.ts`, on claude/sm-b14-binds: the way it answers "not_known"), and the answer is `date_undetermined`, resting on that record. `BindingTurnsOn.days` then takes both days of each bound. The act `recordOutside`, its table (a day held today stays a day), and the form in ui/subjects take the three.
