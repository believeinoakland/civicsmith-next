On slice/case-document `caseEvidence`, kind flaw. Weight 3.

In a published case the words of a question that an unclear outcome leaves open bear out a statement of fact. A member who words it "Did 12 boats leave before the vote?" has "12 boats left" borne out by the determination, which the case says can't be told.

Cause: `determinationTexts` (src/evidence.ts) gives `...questions` of each norm among the `texts`. The question of a calculation stands among `membersWords` there, and the question of a finding is given by nothing (`findingShown`).

Should: the questions of a norm among `membersWords`, as a letter has them since claude/br-doubt (`determination`, slice/filings src/evidence.ts). It changes what the checks refuse, and no signed form; the checker reads the same function, so its copy moves with it. Breaks: `3f3twv`, `s9p9w3`.

Found by reading on 1 January 2027, in no test.
