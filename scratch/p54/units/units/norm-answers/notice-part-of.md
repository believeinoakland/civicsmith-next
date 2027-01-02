Which list a rule is read by goes by the bodies that the office is part of (`bodiesOf` and `partOfDocuments` in src/list.ts, through `partOfHeld` in src/recorded.ts). It asks for the `part_of` lines of the office as it reads today. Where one office was corrected to another (`correctOffice` of `substrate/organisations`), what cites the first still does, its lines among them: so those lines are passed over, and a line that leads to a corrected body is followed no further.

What it breaks: a rule whose list is kept for a body above such an office finds no list, so no outcome is stated though the record would give one, and the documents that show the line aren't among what the reading rests on. Nothing false is stated.

What is wanted: the lines of every office that is corrected to the one asked for, and each body reached by a line taken as it reads today (`officeNow`), as `turnsOnHeld` does already.

Found by Port B #14, 29 December 2026, and seen in the code by Port #33; nothing was run.
