# br-10b: what was made, and why so (27 December 2026)
Branch claude/br-10b on 10a's 0815eb538. Two commits of 10b (0bd049abb, 0ba47c91a), after 2fbf13593, which mends two faults of 0815eb538 (../br-10a/read-0815.md).
- New: laying-seen.ts (what the open form holds, asks and sends), laying.ts, looking.ts, leaving-out.ts, sums.ts, asking.ts, answer-shown.ts (moved out of question.ts, to be drawn from both sides), naming.ts (whole from claude/ui-matter). choosing.ts is divided, so that a document can be chosen without a passage.
- `Memory` gains `open` (one form), `count` (gives each form's fields names of their own) and `naming`.
- Tests: the four of §8, and 10a's test of fields and acts widened to the new forms. 19 pass; `pnpm check packages/ui/matter packages/edge/words` passes.
- Drawn once at both widths: draw/ (draw.ts [states]; none, lay, look, leave, sums, ask).

Choices, each with its cost
1. A form stands where it was pressed. *Cost:* the same ways stand twice for a question that is missing.
2. A search that is gone on with can't lose a paper or a word: `lay` would leave the earlier search standing beside it. *Cost:* one wrong paper means another search from the beginning.
3. The form refuses only what the program refuses as malformed; a day or a mark that lacks is told by what would be read. *Cost:* a passage that gives nothing can be brought.
4. A day can be added by hand (reasons in the paper, "As built (10b)"). *Cost:* one field more.
5. Of a comparison's find only the document is offered. *Cost:* the passage is chosen again.
6. The question asked for what is missing is a new one, or an open one that the project draws on. *Cost:* one that it doesn't draw on isn't listed.
7. A record that is one file is held under the day it was looked through, which the page doesn't show. *Cost:* none seen.
