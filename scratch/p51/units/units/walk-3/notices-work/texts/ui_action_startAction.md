On ui/action `startAction`, kind flaw.

**Third walk, A-15's second part; one fault with A-6. Weight 2.** Seen by Ann as they began an action: "A question or a document your team holds" finds no question by its words ("pass the limit, and when was the mooring fee"), documents alone. So an action can't be made to rest on a question from there. By reading, the chooser of what a counsel packet is about finds nothing at all in the same way.
Cause: src/start-seen.ts:260 asks `askHeld(..., ["team", "documents"])`, src/counsel-seen.ts:351 `["team"]`, and `choosingHeld` (src/choosing.ts:415) keeps the hits of type `inquiry`. `search` finds the team's questions in the lane `question_reading` (slice/question-reading registers its records there; ui/find src/parts.ts:379 names it), whose hits are `records`. Nothing registers questions with the lane `team` (app/plane src/compose.ts:3137 to 3150 has no text of slice/inquiry), so no hit there is ever of the type `inquiry`.
Should: the lane `question_reading` is asked, and its records are offered as questions. The cause is told whole on ui/projects `project`.

Found by walking on 1 January 2027, third walk, Walker A, on b6804f9ba9; the cause was read on claude/br-joint-1396 5b10c67f5f, where it stands, and in no test.
