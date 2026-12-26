# ui/question, after part 2 (of 4)

Branch claude/ui-question, from origin/main at 4d3bbcb90, which has 957 (`againstOffice` in slice/citing): part 4 need not merge anything for it.

## Built
Package, contract.ts (one screen, whole; nothing left to declare), ops.ts, parts.ts, ui/interface joined (its tests pass), words `screen.question.*` in edge/words' screens.ts (block "One question (`ui/question`)", before `ui/document`). CLAUDE.md there says what is where and the rules. The page opens and reads: head and what became of it, strength box, reading shown, Supports, Cuts against, what the answer rests on, what-if, marks with clarifier, conclusion (without the office), history, ways on.

Part 2, built: acting.ts (shared by acts), citing.ts, imported.ts, working.ts (a row's acts), grouping.ts, waiting.ts (waits, set aside, suggestions, Hunches to clear); rules 9 to 13 of CLAUDE.md. Tests: test/given.ts holds the fixtures (`drawn`, `read`, `asked`, `leg`, `worth`, `stance`, `ofProject`; `me` is a member there), test/evidence.test.ts part 2's (14, pass), question.test.ts part 1's (13, pass).

## How to go on
- An act: guard its fields with `mayDo(view, OPS.x)`, its place with `isWorked`/`isLive`, spread `...told(view, OPS.x)` into it and stand `courtOver(view, OPS.x)` over its form; `limited` by `knowingly(view, key)` (`box`, `said`, `refused`); names of fields end in `memory.done`, raised in `then`. `then` is given a receipt: `({ written }) =>`.
- `roleField`, `letterField`, `citing` (the whole act of citing, by what `rests` returns) are in citing.ts. What is read of the version a project stands on comes through `stance.each` by `StoodOn` (`stoodOn`); `Shown` has `bearing` and `leaning` too.
- An op: add to `Owned` and `OPS` of ops.ts, its package to package.json and tsconfig.json, `pnpm install`; its module to `ops` in the first test. names.mjs here prints an op's name by its export.
- Something asked per leg or named by the question: add to `wantedBy` (seen.ts), with a key and an arm of `Told` (targets.ts); find it by `toldOf`. The `each` of an answer comes back by position in that same list.
- Words: edit words.py here (key|English, `P` for protected) and run it from the worktree's root: it rewrites the block. Then biome.
- The screen as built: `LIVE=1` shows the question as it stands now, where the acts are; `UNSAID=1` nothing said of how it belongs together; in this folder `node shot.mjs fix.mjs /app/question/INQ-1/PROJ-1 shots/x both both ["js first"]` (ST=k set aside for the project, ST=g concluded); answers in fix.mjs. The drawing: draw-desktop.png, draw-phone.png, its source q.js.
- `Address` gives `subject` and `within`; a passage to cite "by its address" (part 2) can come as `secret` (after `#`) as ui/find's `withWords` does; not used yet.

## Part 3
- `leaningOn` (waiting.ts) is the section "Hunches to clear"; the drawing's "Hunches" (slice/understanding) can take it in. `putBack`, `leaningOn` and `concluded` follow each other in question.ts.
- After narrowing or moving a passage in a written reading, the new one is shown (`reading: { version }`).
- `versions` (first 200) is read. Compact strength for a list: `strengthPlain`. The version a project stands on: `stanceIn(view)?.stance.stands`. `drawingsOf`, `restingOn` not asked yet. `publishedIn` is read.
- `drawOn`: where a project doesn't draw on the question, `read_project_stance` refuses `not_drawn_on`, shown as a refusal above "The question is shown as the whole team has it." The act that has it draw belongs there.
- `stance.lookAgain` is read and not shown; a reading a suggestion makes may be refused by `read_version`: check.

## Part 4
- "Narrow the question" of `vcecev` and the drawing is `rewordQuestion`; only the leg is narrowed so far. `limited` and `hunch_uncleared` when concluding: `knowingly`, and the section Hunches to clear leads to where each is cleared.
- edge/words has 100+ new words of part 2; its tests and ui/interface's still to run once.
- concluded.ts shows claim, falsifier, comment, conditions; add `againstOffice` there (null, against false, yes, `withheld`, `not_asked`, `Written.gone`).
- The stance's `record` (all acts) is read, page of 200, and not shown: the project's history of conclusions, which `vcecev` asks for.
- CLAUDE.md's key list is empty until the canon entry is folded and `canon package-keys` run. edge/words' tests weren't run. ui-drawings.md has a section to complete; owed/ui-question.md too ("Met" names what part 1 met).

## Contract changes, notices
None changed. Notices taken: none. Open on packages used, none on an item part 1 asks: `n6818t4c7` on `drawOn` of slice/project-stances (its comment says a screen draws on a question with the asking, which no screen can; if part 3 offers `drawOn`, this stands in the way of the merge), `nzyzy66w2` on `keptFrom` of intake/text, `nd40xjwgh` on `forgetReviewed` of intake/review, `nq7gh8sab` on `addWorkbook`. `canon notices --below ui/question` answers only once the entry is folded: look again then.

## Decided, with the tradeoff
- A leg on another team's finding holds the edition's own id, and every read of slice/import takes the case's: the edition is found by listing the cases and their editions (targets.ts). Part 1 asked by the leg's id, and always failed. Tradeoff: a request for each case held, for each such edition cited; 200 cases at most.
- One line looks for anything that can be cited, by `search`. Tradeoff: 8 of each kind are listed. A connection (`derived_connection`) can't be cited: no read gives the five values of its id (in "Owes").
- Sets of reasons are worked out from the answers (two stand together where neither holds the answer up without the other); answers no grouping bears out are asked again. Tradeoff: a member may have to answer twice. Each set begins named "Reasons 1", which the member sees and can change.
- All four letters are offered with the rule beside them; the op refuses one that isn't earned. Tradeoff: a refusal where a list could have been cut, but the screen computes no ceiling.
- The court notice stands over a group of acts until one of each was done, so it can stand in several places at first.
- "Keep the copy cited" only for a copy the record gave notice of, since the op refuses any other.
- The clarifier lists the four answers and leads to Two documents in tension, where each has its act: no copy of those acts here. Tradeoff: one more page to settle a conflict.
- The weakest thing has a tag on its row, not a highlight on click. Tradeoff: always in sight, one more mark.
- "Your answer falls / still holds" is read from the sets of reasons as authored, not by one `whatIf` per leg. Tradeoff: the letters left are seen only by the what-if.
- For another reading than the project's own, no phrase against the bar: no op answers it, and a screen compares no letters.
- The first 60 things cited are read at once, the rest on "Show the rest". Tradeoff: a tension on a later one shows only then.
- Reopened and divided are told from the newest 200 acts. Tradeoff: older ones only in the history.
- A rule's words are read by `readText` at the portion's place, so may begin earlier or go on; said beside them.
- An observation's or question's own page isn't linked where no screen opens it.

## For Bob
Nothing.

## For the coordinator
- slice/import has no read that takes an edition by its own id, which is all a leg keeps. ui/question composes the reads there are; no notice was raised. If that counts as a flaw of slice/import (`importedFindings`), it wants its notice, and targets.ts gets simpler.
- To settle two facts no contract states (which id `ImportedAsked` takes; which effects a statement's kind has) part 2 read lines of slice/import, slice/import-keeping and slice/citing under src/, and ui/settings' notes.ts for the court notice, though the task said to open none.
