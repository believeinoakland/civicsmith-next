# claude/tc-names-notes: account

Built and committed on claude/tc-names-notes (449d53b33), not pushed; origin/main with pull request 751 (tc-names-beneath) is merged in. Page: /home/user/tc-names-notes/docs/engineering/slices/port/owed/tc-names-notes.md.

**Beyond the task: two packages more, seven in all.** The contracts page missed that `HeldDocument` of intake/review passes on the note of `documentsSeen`, and that ui/intake (Held captures) shows it. The type didn't compile without both.
- intake/review: `HeldDocument.note` is `string | NoteNotHere | null`, with its comment. Contract alone, no code. claude/tc-names-words and "A match withdrawn" change this package too.
- ui/intake, src/held.ts: says `screen.document.note-stayed-behind` in the place of the words. claude/w7-operations-after also touched this package.

**Done**
- intake/capture: `note` leaves locked. New table `noted` (arrival, document), exported, filled from `note` by its first migration. `putNote` writes both. `captureLocked` is in src/locked.ts. `NoteNotHere` is answered by `documentsSeen` and `observationsOf`. The readings leave out what leaves locked. CLAUDE.md and the table of states follow.
- intake/withholding: `keptTells` counts a giver that is `not_carried` and was stated, and custody that is `null`; a redacted copy still has none. `OpeningTells` has the page's words.
- ui/document: the new sentence in `seenRow`, and in `senderWrote` at the head of the document, which the page didn't name.
- edge/words: the sentence, in the page's words. No new code.
- app/plane: `captureLocked` after `peopleLocked` and before `provenanceLocked`.

**Contract changes, with their users**
- intake/capture: `CAPTURE_PACKAGE` (words); `NoteNotHere` and `captureLocked` (new); `ObservationNoted` and `DocumentSeen` (field `note`). Users of the note: ui/document, intake/review, intake/withholding, all in step here.
- intake/review: `HeldDocument` (field `note`). Users of the note: ui/document and ui/intake, in step here.
- intake/withholding: `OpeningTells` (words alone).
- "Must act" says `none` for all three; `canon merged --dry-run` says the merge would raise no contract notice.

**Tests**
- Passed: `pnpm check` on capture, withholding, review, ui/document, edge/words and app/plane; then on ui/intake after its change. Every package that depends on intake/capture or intake/review type-checks. Biome is clean on all seven.
- New, capture: a copy put back, before and after a part is opened, with what was removed here; and the migration on the tables as they were.
- New, withholding: what opening tells in a copy put back.
- Changed: the case of capture's readings goes by the new class.
- The migration case isn't on the page's list; `h6t7f0` asks for it.
- No case tests the new sentence on the three screens, since the page names none. The compiler only makes them handle such a note.

**Notices.** To close with this pull request's number (`canon notices-done <ids> --by <number>`):
- `n34k21hed` (5871np) and `nf069ez2x` (j69h1r) on intake/capture.
- `n047jhjtw` on intake/withholding, raised by the merge of 751 (`GiverNotCarried`, `InHandNotCarried`).

Left open:
- `n7n3ysmtm` and `ncryymspt` on intake/review: claude/tc-names-words.
- `nxg0s1r7p` (flaw, `forgetReviewed`) and the other notices on intake/review: not looked into.
- `nrnjhygqn` (9pvqmf, a reason for a less final document) on intake/capture: a new requirement, outside this task.
- `nfbztdag1` (the tests' clock) on intake/capture: its tests' world already takes `@civicsmith/clock`, so it may be closable; not checked for the other packages it names.
- The three on ui/document: about figures and contradictions, outside this task.

**Decisions, each with its tradeoff**
- `seen` leaves out the note of an arrival whose receipt is kept from the member, as every reading does. Tradeoff: it reads the arrivals of each document that has a note.
- `putBack` also writes the row of `noted` where it lacks, since a copy's tables are read one after the other. Tradeoff: one more statement for each note.
- Of several notes the first arrival's governs, also where its words aren't here and a later one's are. Tradeoff: the head of the document then says the first isn't here, while the later one shows in the list of sightings.
- `expungings` grows by one for each document expunged that had notes, not for each note, as the store leaves one tombstone. It serves only to tell that something changed.
- `noted` has an index by document, and notes are read through it. Tradeoff: one more index to keep.

**Questions for Bob:** none. `canon questions answered` shows no answer yet to `q8mcrynqk`, `qtwdp4caf`, `qrydrr2dx` or `qk9pwfqd5` (the canon has `q8mcrynqk` folded, as item 774 (a)).

**For claude/tc-names-words:** register `reviewLocked` after `captureLocked` in app/plane. src/locked.ts of intake/capture is a short model for it.
