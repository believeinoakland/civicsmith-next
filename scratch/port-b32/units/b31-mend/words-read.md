# answer_from_record: its words read whole, after "the time between two days" became "all"

Read by hand on 5a0fdc1977; no test and no AI was run. The code's words and §3 of ai-answering-faults.md are alike (compared line by line by a small script).

## One clash that weighs: "some", in the same sentence
Now: `"some" if a part isn't, or if a sum, or a count of anything but the time between two days, would still have to be made`.
Before: `or if a sum or a count of things would still have to be made`.
"Anything but" takes in what "a count of things" left out: a day to be reckoned from a start and a length. "When does it end?", with "signed on 4 February 2050" and "runs for three years from the day of signing": a count is still to be made, and it isn't the time between two days, so by the letter "some", with "when does it end" in not_answered. The page's own case 2 says the opposite ("No: naming what a day is counted from is enough"; only "who signed it for the city" is left). The like: "When was the bond due?", with the award's day and "within 10 days of the award". What a member then reads: "No sentence here answers: when does it end", above which the two sentences stand that do; and a second look is made for nothing. In a trial a right answer is scored wrong, or the reverse.
Proposed, the former words for this clause, since "all" now names the time between two days by itself:
`"some" if a part isn't, or if a sum or a count of things would still have to be made;`
("other than days" would be worse: "On how many days did the board meet?" is a count of things, and nothing counts it.)

## A small one: not_answered
`or for which the sum or count is missing`: in a question of two parts ("How many days late, and who signed?") it can be read as meaning the days too. Then "No sentence here answers: How many days late" stands beside the count. Harmless. If the words change anyway: `or for which such a sum or count is missing`.

## No clash
- Rule 2, "Count no days and make no sums", and the rule as_written, "Do no sums yourself": they say what the AI does; "answers" says how far the lines go. "Write no answer yourself: the program shows ..." stands before both.
- "the time between two days that the lines give": "that the lines give" could go with "time"; the clause for "some" settles it. To today, a day that no line gives: "some", rightly.
- "differ", "sentences", FORM: nothing on counting.
- All that goes back: a line that there isn't; no "answers"; "all" or "some" without a line; "none" with lines; "differ" not in "sentences"; one alone in "differ"; and the exchange's own lines (what stands, hold, again, left_open, kept). None speaks of a count or of when "all" is right.
- Second look: the former sentences stand before the new pages with numbers of their own, so a day of each round can be named together and is "all".
- otherWords: asked only after "some" or "none". Its "A search found nothing for this part of it: How many days late" was untrue of a count; the new sentence makes it rarer.

## "All", and the program can't count
What is shown: "Each part of what you asked has a sentence here, by the pages that were read.", the sentences with their days, and no line of a count. It doesn't say that the question is answered in full, nor that anything was counted. So nothing untrue, but silent: nobody tells that no days were counted. Before, "No sentence here answers: How many days late" told it, and a second look was made.
- A third day, a day not read, two contract numbers: the silence is right caution, and a second look would seldom mend it.
- ABOUT_TIME misses "how much time passed", "how soon", "how quickly", "on schedule" (where no other word of time stands by). The least cost of all: one true count not shown.
How bad: low. No mend needed. If one is wanted: no code of the job, but one line for the member where a question about time has "all", two days or more, and no count, such as "Civicsmith counted no days between these." It needs a new field or reason in the result; it is a new sentence on a screen, so not built.
- Beside it: "How many business days late?" or "how many months?" is "all" too, and the count shown is of calendar days, which the line doesn't say ("Days from the one to the other, counted by Civicsmith: 101."). A member may take 101 for business days. Before, the open part stood beside it. Smallest mend, in edge/words, not made: "Calendar days from the one to the other, counted by Civicsmith: {days}."

## Cases walked by hand (not run)
- from-record.test.ts. Case 2 ("some", one day), case 6 ("some", "in time", one day), case 5 ("some", no word of time), case 7 ("all", one day): no count. Case 8 ("all", two days, J-20 and J-31): none. The days test uses "all" alone, unchanged. The second message asks what a fence cost: no time. The cases of what goes back have no word of time. The pin's new value is the last commit's; not worked out again here, since the proposed words change it.
- counted-in-part.test.ts. 30 June to 9 October 2051 is 101; C-7731 stands in one title and the other has none, so they are of one matter; "How many days late" stands in the question; "differ" takes the count away; the letter without a day leaves it; 31 August 2051 is a third day.
Each passes by hand, but for the pin.

## Mended
Two comments and row 7 of the page's table, where "only with all" had become untrue. No test was run: the clash weighs, and its mend changes the pin and the source of both files.
