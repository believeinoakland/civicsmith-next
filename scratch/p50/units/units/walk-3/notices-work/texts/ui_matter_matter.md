On ui/matter `matter`, kind flaw. Third walk, A-3 and A-4.

**Third walk, A-3. Weight 3.** Seen by Ben, led here by their To-do on a paper that waits for their agreement, under a question already answered "No": the button to agree, and "Another member's look is wanted here", are inside the folded question. The head of the page says only "Not followed". So a member who was sent here sees nothing to do.
Cause: src/question.ts:449 folds every question that is known, whatever waits in it; `handedShown` (src/handed.ts:78) stands within. The item (slice/determinations src/handed-waits.ts) names the determination alone.
Should: where something in a question waits for the reader, it says so outside the fold: the question stands open, or its line has "Another member's look is wanted here" (aaf77f, g7b99s).

**Third walk, A-4. Weight 4, words.** Seen by Ann, before anybody had said who gave a paper: "... and your team has no word that counts on who gave it: one has to name a day no earlier than the paper's own, and no later than the one on which this copy came in". It reads as if somebody had said something, and wrongly.
Cause: found/rule-questions gives one code, `handing_unsaid`, both where nobody said anything and where what was said names a day that can't be (src/silence.ts:199, `handed === null`); edge/words codes/found-rule-questions.ts:37 words both at once. This page knows which it is: `handed.said` is `null`, or `handed.cannotBe` isn't.
Should: where nobody has said anything, "nobody has said yet who gave it, and when"; the days only where a word was given that can't be.

Found by walking on 1 January 2027, third walk, Walker A, on b6804f9ba9; the cause was read on claude/br-joint-1396 5b10c67f5f, where it stands, and in no test.
