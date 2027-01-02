On slice/action-dates `deadlinesFile`, kind flaw. Weight 3.
The file says "Due by law: Gov. Code § 7922.535." of a date that a rule counts from an event whose day wasn't found in the words cited for it, and then "A day that it goes by wasn't found in the words cited for it, as they were read." Of a day that the date's own passage doesn't give it leaves the first out.
The way to it: put on an action a date that a rule counts from an event, whose own passage doesn't give its day; save the action's dates as a file.
Whoever reads the file takes the day for one the law sets. Such a day is told as no law's, order's or paper's (contract of `Occurrence`, substrate/obligation-forms; s9p9w3), and the pages of an action and of a plan say so since 5f15d265f0.
Cause: src/file.ts, `entryOf`: `isUnfound && "cites" in date.basis ? null : dueBy(…)`; and the contract's sentence on the file, "and a passage's own day then as nobody's".
Should: where the day wasn't found, name the rule without saying that the law sets the day, as "Counted by Gov. Code § 7922.535."; a dependency keeps its sentence, which says that no law sets it. The contract's sentence is to say the same.
Found by reading the code on 1 January 2027; nothing was run.
