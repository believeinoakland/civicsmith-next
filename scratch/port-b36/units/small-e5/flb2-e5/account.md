flb2-e5: ntcysax42 mended in intake/text. Branch claude/sm-b2-e5, commit 444479950, in /home/user/sm-b2-e5; not pushed.

Done
- src/tables.ts: KEPT_COPY (document; administrators_only) and KEPT_COPY_OF (document, gone; never), ids alone.
- src/clearing.ts handOnKept, first in forgetText: if the document is kept (slot, or slot unfilled) or is itself a marked copy, every other
  held copy of its file gets its marks, and its own id if it is kept. Its own marks go by plain delete, no tombstone.
- src/asking.ts keptFor: asks the slot also for each expunged document a copy is marked with. A copy with no id beside it
  (a team's copy put back) is kept whole. "Untold" wins when marks are handed on, so nothing opens by a later mark.
- One case in test/workers/reading.cases.ts, through the real expungeDocument: second copy limited to a project, first kept and expunged,
  assistant refused the place and member given it; later copy; correction opens both; second expunged with the third held; no
  tombstone; put back simulated by emptying KEPT_COPY_OF. The world got the option projects, limitedTo in brought, and expunged.
- CLAUDE.md of the package; docs/engineering/slices/port/owed/flb2-e5.md with "Must act". app/plane not touched.
- pnpm check packages/intake/text: 54 tasks, 0 failed. biome clean. The new case was not run against the old code.

Contract (comments only, no signature, no export): keptFrom (stays kept after the expunging, until when, put back, what isn't known and why;
now cites aj7pvs, d5kpaf) and forgetText (what it writes down first). Users: none must act.
Notice taken: ntcysax42.

Differs from the design / limits, read these before the merge
1. OPEN, technical, for the coordinator: a marked copy that is expunged BEFORE IT WAS EVER READ hands nothing on. forgetText has no call
   context, no item found gives a document's digest without one, and this package knows it only from a reading. So a copy that
   came after the first expunging, while that unread one was held, is then open to the assistant. The contract says so.
   Options: (a) keep the copy's own digest in KEPT_COPY, one column, gone with the copy: closes it, but it equals the expunged
   document's digest, which the task forbids to keep; (b) an item of intake/capture giving a held document's digest without a context:
   closes it, keeps nothing, costs a contract change in a package near 100 KB; (c) leave it. Recommended: (b). Not built: another package.
2. A copy unread at the expunging is marked even if it is an archive or page that only contains the file: it stays closed whole
   until the entry is corrected. One already read from another file is not marked, as the design says.
3. Put back: closed for good, a correction doesn't open it, even where no text at all is kept any more (the task's words).
4. Marks are not cleared when a correction frees them; they have no effect then, and go with the copy.
5. Expungings made before this lands leave no marks (design, 5). A purge of one document alone would owe the same (owed page).
6. keptFor reads the whole of KEPT_COPY once a call; it holds one row for each such copy, so it is small.

For Bob: nothing. The design's side remark, that a redacted copy of a kept standard has other bytes and so isn't kept, was not looked into here.
