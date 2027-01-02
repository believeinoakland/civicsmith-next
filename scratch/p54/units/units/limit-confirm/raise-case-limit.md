On slice/case-checks `composeCase`, kind flaw. Weight 2. Read in the code of origin/main, not run. Mended on claude/br-limit-confirm (fad884d9c9), which is not on main yet.

A published case says of each figure that a member typed into a calculation whether the words cited for it have it, or that this can't be told (`inText` of a calculation's input). Of a rule's limit that the calculation is worked out by it says nothing (`typedIn`, src/calculations.ts, asks only of what was typed into the calculation itself), also where the rule's `targetInText` is `false` or `null`. So the case gives the limit as the rule's own. It breaks `s9p9w3`.

Should: the limit is told there with the same mark, by `targetInText` of its rule.
