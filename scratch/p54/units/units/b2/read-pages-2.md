# Second reader of B2's pages (2ba51801ae), 2 January 2027
Commit: 10e2f8332a on claude/br-b2-pages, pushed. No test was run.
## 1. Blind: setOffOn, askUndone, undoneSaid, against the ops
Held against `setOffOn`, `dueDays`, `forceReader`, `daysAsked` of substrate/obligations and `undoneOn`, `isSign` of substrate/norms. (Honestly: the commit's own message and comments were read first; read-pages.md only after the code and most of the contracts.)
| Case | Page asks | Right? |
|---|---|---|
| one day; due day first; no due day | that day; the due day; the trigger's | yes, as the op |
| several days | first and last | yes, last = the earlier of the trigger's last and the due's last, as the op. Left as the first reader says: one that a later version ended within the span |
| no day (`when` null) | the day of the read | yes, as the op. Small: the page takes the UTC day, the op the team's own; they differ for some hours, and only for an undone event dated that day. Not mended, as every read of this page goes by utcDay |
| **an end open or unknown** | first day alone, or nothing at all | **no, weight 3:** silence. The op asks 9999-12-31 there. Mended: the page does too |
| **a day of a form not read here** (daysOf null) | nothing | **no, weight 3:** the same silence. Mended the same way |
| **a time on whose day nothing was owed** (`notOwed`) | nothing | **no, weight 3:** just there a withdrawn reversal explains why a matched time is gone. Mended: asked and told on its own page |
| refused, unreached, one of two days | told as unread, beside what was told | yes; waiting says nothing, and isn't told as none |
| `undone` absent; source not a law or an order | nothing | yes |
The path refused (`portion_unknown`) is refused to the op alike, whose answer then reads "can't be told": the two lines agree.
## 2. Who reads a trail or a calculation
whoReads stands at each of the three forms that make a calculation (creating, comparing, aWorkbook), startTrail at the one of a trail; null, joined, not joined, unread kept apart (isOut false until read: the project is sent, and a refusal tells). Nothing found. ofTrail's raw focus is used by projectOf alone.
## 3. Older cases
Not every older file was read to its end: I read whole each case that draws or asks changed code, and searched the rest by the changed calls.
- ui/subjects, files whole or from their first case: day-nobodys, day-told, due-date-leads, went-with-event, figure-in-text, money-compared, money-steps, numbers, told-beside, tied-and-joined; in part, the cases that draw changed code: prohibition, marks, money-tying, money-aside, money-found, figure-next, calculation-listed, calculation-held, typed-in-text, dates-and-links.
- subjects.test.ts: lines 770-1610, 1679-1760, 1820-2340, 2720-3160, 3300-3412, 3526-3715, 3820-3870, 4180-4260, 4300-4671. Not read there: 290-770, 1610-1679, 2340-2720, 3160-3300, 3412-3526, 3870-4180, 4260-4300 (people, standards, powers, samples; searched only).
- ui/question: times, divided-apart, given, the cases on dividing. ui/projects: drawn, asked-concluded, told-apart, project.test to 175, dashboard-objective from 165, project-leads from 90, not-known to 80. ui/find: figure-unfound, looking on sums.
No case found that the branch turns: no whole-answer compare and no count of a sentence meets a new sentence; the new asks (own_projects, labels_of with what tells apart, norm_in_force_at, read_entity for numbers) are answered by no older made-up page, but these cases draw from given readings, and a part whose reading isn't given draws nothing or "waiting", which none of them counts.
## 4. The two small flaws: both mended
- acts-table.ts: screen.calculation.acts-again-not-joined. - project-questions.ts: screen.project.asked-here-drawn, where what the project draws on was cut at 200. No notice raised.
Cases changed, traced by hand: told-beside (open ends, unread day, nothing owed), subjects.test.ts "a table of acts", asked-concluded (a fifth value).
Type checks clean, one at a time: edge/words, ui/subjects, ui/question, ui/projects, ui/find. biome clean. package-keys not run (the joint does it after main).
## 5. Left
1. My commit has been read by nobody else: due-limits.ts setOffOn and askTimes, due-date.ts one line.
2. The joint must take it in (ui/subjects, ui/projects and edge/words are due there anyway).
3. As read-pages.md section 4, items 2 and 5.
