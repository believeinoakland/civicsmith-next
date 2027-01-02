On slice/filings `SentenceMark`, kind flaw.

**Third walk, B-3. Weight 3.** Seen by Ann. "The Harbour Master signed behind the Selectboard's back.", marked "Opinion": the file to send has it among the facts, with no word that it is an opinion, and nobody tells the member so. Beside it: "Something in it is in nothing it cites: “Harbour Master”".
Two things:
- **The mark stays inside.** `OutgoingFile` holds `words`, and which of them are Civicsmith's statements, and nothing of how a sentence is stated; `printedWith` leaves it out. In a case an opinion is marked as one for its reader (`c5ryvs`); of a letter no entry says it either way. Should, the smaller: where a sentence is marked so, the page says that the letter doesn't show it, and that the words themselves have to ("We think that ..."). That the file marks it is a decision, and Arch's to take.
- **It is flagged all the same.** `wh5t51`: "A member's own words offered as opinion or as a question are never flagged, unless they say that an office or an official broke a rule." The check's contract (slice/case-judging `checkSentences`) says otherwise, a session's: an opinion "is still held to every figure, date and quotation it states, to every name". The two contradict each other. Should: one of them is put right. At the least, an office's name alone isn't flagged in an opinion.

Found by walking on 1 January 2027, third walk, Walker B, on b6804f9ba9; the cause was read on claude/br-joint-1396-c 383b49c7c4, where it stands, and in no test.
