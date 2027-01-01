On ui/question `question`, kind flaw.

**Third walk, beside A-6. Weight 2. Found by reading, not seen on a screen.** Where a member looks for something to cite, the team's other questions are never found, though the code means to offer them: a finding can't be made to rest on another question from there.
Cause: src/seen.ts, `LANES` (by :510), asks `content, passages, documents, team, norms, obligations, analysis`; src/citing.ts:218 takes questions from the hits of `team` of type `inquiry`. `search` finds the team's questions in the lane `question_reading` (slice/question-reading registers its records there; ui/find src/parts.ts:379 names it), whose hits are `records`. Nothing registers questions with the lane `team` (app/plane src/compose.ts:3137 to 3150 has no text of slice/inquiry), so no hit there is ever of the type `inquiry`.
Should: `question_reading` stands among `LANES`, and in `RECORDS` of src/citing.ts as a question by its `words`, less the question of the page itself.

Found beside the third walk, 1 January 2027, by reading alone, on claude/br-joint-1396 5b10c67f5f, where it stands, and in no test.
