# Second reading of landing 1 (br-hold-2's builder), 1 January 2027
Read: the four commits, the whole of store's locks.ts and holds.ts, every changed op and its callers, the eight new case files against the code. Nothing was run.

Mended on claude/br-hold-1:
1. `askedOf` (kernel/store): a removal that follows a document also counted as one "of" the bundle its rows stand under. A document whose rows were reached so was marked as gone for good though it stayed; its own later followers could then go for good with no copy (evidence lost), or be locked behind their owner. Now it counts as of the followed document alone.
2. `expunge_asked_words` (ui/feed): whether a request is its asker's alone was worked out once; handed on while the hold was awaited it would have gone for good. Now looked at anew at each asking, as leads and questions are.

Else right: without a judge all is as today (every new branch hangs on `isJudged`, a judge or `isLocked`, which finds no table); nothing an AI is told or answers changed in slice/assistant; no older case contradicts.
Known and left: what was locked of a document earlier, with none of its files, stays when the document is destroyed later (left.md, 2).
