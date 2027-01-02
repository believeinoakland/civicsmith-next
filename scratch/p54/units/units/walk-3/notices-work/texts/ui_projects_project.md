On ui/projects `project`, kind flaw. Third walk, A-6 and A-7. Together they shut a question out of a project.

**Third walk, A-6. Weight 2: a thing that can't be done by the screens.** Seen by Ann: "Draw on a question from elsewhere", "Words in the question": "mooring fee", "limit", "Pier 7", "closed in August": each time "Nothing that was searched matches ...". Find finds both questions by the same words. So no question of another project can be drawn on.
Cause: src/looking.ts:45 asks `search` with `lanes: ["team"]`, and :108 keeps of that the hits of type `inquiry`. `search` finds the team's questions in the lane `question_reading` (slice/question-reading registers its records there; ui/find src/parts.ts:379 names it), whose hits are `records`. Nothing registers questions with the lane `team` (app/plane src/compose.ts:3137 to 3150 has no text of slice/inquiry), so no hit there is ever of the type `inquiry`. The chooser of what a project selected (:46) has the same.
Should: ask the lane `question_reading` too, and offer its records: `found.record`, with the words from `shown`, as `flow` is offered by `name` here. To hold in the test: an answer in the form that slice/find gives, not a hit of `team` that it never gives.
The like, raised on each: ui/action `startAction`, ui/question `question`, ui/find `explore`.

**Third walk, A-7. Weight 3.** Seen by Ann: a question asked in the project and concluded before the project drew on it is nowhere on the project's page. Its own page under the project says "Have it draw on the question first.", with no button, and A-6 shuts the other way. The way out is to reopen it, draw on it and conclude again.
Cause: src/project-seen.ts:267, `askedHere: askedIn(["open"], ...)`.
Should: those concluded are listed too under "Asked here, and not drawn on yet", with how they stand and the act to draw on them (`drawOn` of slice/project-stances goes from `none`, however the question itself stands).

Found by walking on 1 January 2027, third walk, Walker A, on b6804f9ba9; the cause was read on claude/br-joint-1396 5b10c67f5f, where it stands, and in no test.
