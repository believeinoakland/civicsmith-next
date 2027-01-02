# fl22-s: account

Committed on claude/sm-22-s (b4608b23e), not pushed. The flaw notice `n41ymbjzx` is met. Design: /tmp/claude-0/s/033419828868/scratchpad/p19/small-s/fl22-s/design.md (table of every way out). Unit page: /home/user/sm-22-s/docs/engineering/slices/port/owed/fl22-s.md.

**Done.** The assistant is given no words of a standard's text that is kept inside the team, by reading, by a cited passage or by a search, and is told so. A member, signed in or away, reads as before.
- `substrate/norms`: `keptTexts(norms)`, new (`src/kept.ts`): where a kept text lies in a document, with no sight.
- `intake/text`: slot `registerKeptTexts`, and `keptFrom(text, ctx)`, which says what is kept from a call. `readText` and `besideText` leave it out (`membersOnly`) and refuse `not_a_session` where nothing is left; `linesOf` and `passageText` refuse; `unitsNamed` gives `null`.
- `slice/content`: `wordsOf`, the one place that gives a piece's words, answers `held` with `membersOnly`, so `readContent` and `contentNamed` both do. A search of typings skips them. `proposeCitable` refuses such a place.
- `slice/find`: such passages are in no hit or count; the tally says how many documents hold one; "find in this" says `part` with `membersOnly`.
- `app/plane` fills the slot.
- Also touched, for tests: tools/world-acquisition (an optional `kept`), slice/content's devDependency on `substrate/norms` (3 lines of the lockfile), and tools/world/src/substrate-policies.ts taken unchanged from claude/sm-22-g2. No test uses that last file here: the case in slice/content starts real norms in its own world.

**Tests.** Three cases lengthened, none added: content (real norms, with a correcting declaration), text, find. `pnpm check` on the five packages passed (176 tasks, 0 failed); biome is clean. These users typecheck: interpretation, acquisition, citing, renditions, contradiction, contradiction-acts, determinations, question-reading, project-journal, understanding, ui/document, ui/subjects, ui/find, edge/words. Their tests were not run.

**Where this departs from the task.** Point 3 has `slice/content` ask the norms directly. It asks through `keptFrom` of `intake/text`. Content is started before the norms, so it would need a second slot, and that slot unfilled would refuse the assistant in about 20 other packages' test worlds, past the limit of five packages. The holder is still one.

**Contract changes and users.** All are in "Must act", every line to none; `canon merged --dry-run` says no contract notice would be raised. New: `keptTexts`, `KeptTexts`, `registerKeptTexts`, `keptFrom`. Changed: `readText`, `besideText`, `linesOf`, `passageText`, `ContentWords`, `proposeCitable`, `TextTally`, `FoundInThis`. Comment alone: `unitsNamed`, `passageParts`, `besideOf`, `WordsAbsent`, `readContent`, `ContentSought`. Sizes in bytes: norms 96,448, text 93,017, content 91,293, find 96,219.

**Notices.** Taken: `n41ymbjzx` (close it with the pull request). Raised, all flaws read in code or contract and not run, each needing `keptFrom` from this branch:
- intake/interpretation: `cellsIn` nbxr4md9s, `contentOf` nt6mkta8w, `statedReadings` ncve2fek9, `compareCaptures` nzhc4csvx
- slice/citing: `narrowerParts` nb58f9g8b
- substrate/datasets: `readTable` nx447cpvx
Left open on substrate/norms, not this unit's: nk29qkpb8 (Port #22's claude/sm-22-k), nhekq2s1j. `canon notices --below` was not run; whoever lands the unit runs it, and those two will stand in the way.

**Technical decisions, each with its tradeoff.**
1. A place counts as in the text unless both are known to stand apart. So a footnote, or a table set against a paragraph, may be withheld from the assistant though it isn't the standard's.
2. A passage whose place could not be told as it was cited keeps the whole document.
3. A superseded standard's text stays kept (`5cajqx` is of the text). Of a passage that a correcting declaration holds too, the last of the line says (`d369t4`); without that a wrong "paywalled" could never be undone. Nothing here withdraws or expunges a standard.
4. The scheduler's own call passes the internal functions, since it answers nobody. What it keeps has to be withheld from the assistant by whoever answers.
5. No new code: `not_a_session`, `held` and `part`, with the flag `membersOnly`. `held` alone reads "is being held back"; only the flag tells it from a document out of use.
6. `passageParts` and `besideOf` still give all, or comparisons would find two empty texts alike and AI readings that a member asked for would be refused. Safety there rests on whoever answers asking `keptFrom`.
7. The slot filled twice throws; unfilled, everything is kept.
8. A document's title and addresses, what a record states of a passage, and a member's own quotation are not the text, and are told as before.
9. `slice/contradiction` says "not read" of a rule's words refused by `passageText`. That can happen only where another norm's portion lies inside a kept text.

**Questions for Bob:** none.

**For whoever lands it.** `origin/main` has moved since the branch was made: merge it first. claude/sm-22-k also changes `substrate/norms`; this diff there is one item, one file and a line of CLAUDE.md. `keptTexts` reads the norm table's `held` as it stands, so if sm-22-k changes how a passage of an expunged document is kept there, look at `passagesKept`.
