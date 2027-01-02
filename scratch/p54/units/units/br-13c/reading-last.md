# The reading of 13 part C's last three commits (af8fff9ee2, 0f17496429, 8e516f701c), by the builder of unit 6c, 31 December 2026
Read against slice/review-copies cover.ts, copy.ts, drawing.ts; slice/case-checks open-words.ts, cut-rules.ts; slice/case-judging marking.ts, determined.ts; slice/case-drafts judge.ts; slice/case-document rules.ts; ui/case open-said.ts, review-file.ts. No test was run.

## Mended (a commit of its own on claude/br-6c)
- 8e516f701c: the words that tell what a rule is for named "rule, law, act, code ..." but no bylaw, charter, regulation, provision or article, nor "the bylaw's purpose". So the last new case ("The minutes say “it is the purpose of the bylaw”" is not shown) passed whatever the quotation did: without quotation marks it wasn't shown either. All these count now, and two cases say so without quotation marks. slice/case-judging src/marking.ts, test/open-words.test.ts.

## Looked at, and right
- af8fff9ee2 pairs a statement in the evidence with the draft's by its place. That holds: `openStated` keeps every statement in the draft's order (a cite that resolves to nothing is left out, the statement never), and evidence is kept only while the draft stands as it did.
- A rule of another determination, or one the draft no longer has, is covered (`=== true` on an absent rule), never shown.
- A piece of the rule's words is covered for a number and for a name kept inside, and `covered` tells a member of it under the same place; a reader outside is told only of what their evidence states.
- 0f17496429: the sentences are the same in slice/case-words and edge/words; nobody else holds the old ones.
- 8e516f701c: the draft refuses what slice/case-judging refuses (both without regard to capitals); the statements still count capitals in both.
