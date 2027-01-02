On ui/find `explore`, kind flaw.

**Third walk, beside A-6. Weight 3. Found by reading, not seen on a screen.** Explore connections offers no question to begin from or go to, though the code means to.
Cause: src/explore-seen.ts:288 asks the lanes `subjects, documents, team`, and `offeredIn` (src/choosing.ts:106) keeps of `team` the hits of type `inquiry`. `search` finds the team's questions in the lane `question_reading` (slice/question-reading registers its records there; ui/find src/parts.ts:379 names it), whose hits are `records`. Nothing registers questions with the lane `team` (app/plane src/compose.ts:3137 to 3150 has no text of slice/inquiry), so no hit there is ever of the type `inquiry`.
Should: the lane `question_reading` is asked, and its records are offered as questions. test/taken-back.test.ts:29 makes up a hit of `team` of type `inquiry`, which slice/find never gives.

Found beside the third walk, 1 January 2027, by reading alone, on claude/br-joint-1396 5b10c67f5f, where it stands, and in no test.
