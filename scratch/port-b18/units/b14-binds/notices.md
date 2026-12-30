# Notices held against claude/sm-b14-binds at b11d1a226 (30 December 2026)

Seven are met and stand in ids.txt. The four on substrate/policies ask nothing of that package's own code: whom a policy binds is judged in substrate/norm-binding (`fromAbove` of src/from-above.ts, `recordReliance`, `recordOutside`).

## Not met

- `n9f3syks1` ui/subjects, m2h4y2. The section "Whom it binds, and until when" of a rule's page (`whomItBinds`, packages/ui/subjects/src/standard.ts:691-752) doesn't tell of the new way, that a body is bound as a part of one that issued or adopted the rule.
  - Under "Made by" it says only "A rule binds the body that made it, while it is in force." (`screen.standard.issued-binds`, packages/edge/words/src/words/screens.ts:9997), and under "Adopted by" nothing. So a member reads that a city's policy binds the city alone, while the branch's `binds` answers that it binds its departments.
  - Needs: a sentence for a policy or a law that was issued, and for any rule that was adopted: it holds for the body's departments and offices too, but for one recorded as outside. Not for a standard that a body only issued, nor for a decision of a court or an agency (`isCarried` of norm-binding).
  - With it, the entry's old title in the two citations: src/standard.ts:691 and src/standard-forms.ts:128.
  - The other new way, a reliance, is told already: the section "Who relied on it, and who is outside it", with its words mended on this branch.
