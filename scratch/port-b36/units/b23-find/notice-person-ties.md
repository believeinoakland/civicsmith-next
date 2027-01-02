On ui/subjects `person`, kind flaw. Weight 3. The same flaw as ngr6pbg2n (Explore), on the person's page; read from the code.
A member attaches a passage to a tie that somebody declared. The person's page then tells it in two places as if nothing were attached:
1. The picture draws two lines between the same two: the declared one, D, "A member declared this and nothing in the record shows it yet", and "Stated in a source", C, which doesn't say what is stated.
2. The list of declared ties marks it "declared, not evidenced".
Cause: src/person-graph.ts, `drawnAs` and `connection`, draws each hop as it was walked (`step_source` at line 183); src/person-says.ts:140 sets the tag on every declared relation without asking for its sources.
Should: one line, by the declared kind, graded C, saying that a member holds that the passage states it; and in the list the passage and its member in place of the tag (tehk02).
To do: both by `stepSources` of `substrate/ties`, which comes with ngr6pbg2n's mend; ui/find's `joinedWalk` (src/explore-joined.ts) is the pattern. Of a walk from one thing the declared hop may be left out further off, so the kind is taken from the answer. After money's change of person-graph.ts has landed.
