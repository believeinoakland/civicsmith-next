On found/recognisers `matchersOf`, kind flaw. **Weight 3: a number that names a paper may be read as a day.**

"Resolution 14 of December 2026" gives `dates` the day 2026-12-14, where the text says only December 2026. A number before "of" and a month's name is taken for its day without an ending ("14th") or the word "day"; what stands before the number is never asked. A rule's days and the day of an act undone are read by it (`daysIn` of found/rule-questions), so a case might state a day that its paper doesn't give, and the check of that day reads it the same way. `datesIn` of slice/case-judging (src/stated.ts, the forms `d4` and `d8`) reads a sentence alike.

Should: a number without an ending that follows a word which names something numbered (resolution, ordinance, contract, section, item, No.) is no day: the day is undetermined (8ghvb1). "14 December 2026", "the 14 of December" and "this 14 day of December, 2026" stay days.

Cause: src/content/matchers.ts, `dayThenMonth`: a joining word alone is enough.

Found on 1 January 2027 by the reader of claude/br-signed, by asking both readers of 55 ways a day is written; it stood so before that branch. No other of them gave a wrong day.
