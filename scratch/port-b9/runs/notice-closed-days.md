What goes wrong: the closed days of the offices of the County of Alameda, the state and the districts aren't held in any built-in profile. Under Code of Civil Procedure sections 12a and 12b a day on which the office itself is closed all day moves the last day, so for these offices a deadline shows two days, the last day and the next open one, and an office of theirs counts as overdue after the later (pull request 934, point 4 of `n81025sf8`). An office closed for several open days running, such as between Christmas and New Year, has a later last day than either, and can still be called overdue too soon. The note and the words shown say "or later".

What it breaks: nothing that is promised (`rctqk2`: overdue only after the latest day told). It leaves most deadlines of these bodies uncertain by a day.

What to do: hold the closure list of each of these bodies in the profile, with `office_closures` naming it for its level, from primary sources only (the body's own published calendar, resolution or ordinance; the Government Code for the state's), each with its citation and the date it was read. A body whose days can't be found stays as it is.

How sure: read in the code and in the description of pull request 934, 26 December 2026.
