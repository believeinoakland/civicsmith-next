On ui/published `publishedEdition`, kind flaw.

**Third walk, A-18. Weight 3, public.** Seen on the page of edition 2, which stands, after edition 1 was withdrawn: its head line reads "Edition 2 · signed ... · published ... · Edition 1 ⟳ Withdrawn", the last word in red. The mark belongs to the link "Edition 1"; to a reader it closes the line of edition 2, and the edition that stands reads as withdrawn.
Cause: src/case.ts:125 to 136, `headOf`, joins the other editions into the same line as the edition's own days, each with `stoodAs` behind it and nothing that holds the two together.
Should: the others on a line of their own, "Other editions: Edition 1 (withdrawn)"; the mark said of that one. The list of newer editions (`newerShown`, src/parts.ts:123) has the same form and is led in by a sentence, so it reads right.

The page's own part of A-11 and A-12 (src/rules.ts:221, :114 to 120) goes with the signed words: on slice/case-words `fixedWords`.

Found by walking on 1 January 2027, third walk, Walker A, on b6804f9ba9; the cause was read on claude/br-joint-1396 5b10c67f5f, where it stands, and in no test.
