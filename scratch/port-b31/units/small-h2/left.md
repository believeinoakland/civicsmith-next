# small-h2: what is left

**What only the join with claude/sm-b4-h1 can show**
- `binds` there also tells what went of whether a norm, one that incorporates it, or an imposing law was in force. Here `EditionRead.removed` (standards) and `Calculation.targetRemoved` (analysis) hand on whatever `BindingRead.removed` holds, so nothing is to be written; a test of the two together was not made. analysis asks `inForce` of the threshold itself, so the same letter may come from both and is told once.
- `substrate/obligations` there tells what went from an occurrence's trigger itself. `dueDate` here gives no note and its comment says so.
- calendar's src/expunged.ts and src/state.ts are untouched here. src/removed.ts has a new function and a changed head comment.
- docs/engineering/slices/port/owed/flb2-join.md, flb2-q1.md, flb2-q2.md and flb2-p2.md have lines both branches strike from: in "Owes" of flb2-join.md the bullet on `Event.removed` was cut to `substrate/obligations` alone; in flb2-q1.md and flb2-p2.md consignees were cut from one line. Take both sides' cuts.

**With pull request 951 (claude/sm-b4-heads, at a96a844ae)**
- substrate/analysis' contract is 99,655 bytes here; merged with 951's at that commit it merges without conflict and is 99,584 bytes. 951 changes the package's CLAUDE.md too, in other lines.

**On no page yet, seen by reading**
- `slice/action-dates` counts dates from events by `dueDate` and says nothing where the event's day fell back; handon.md doesn't name it. It is in "Must act" of flb2-h2.md.
- `slice/watches` works out its looks and `substrate/calendar`'s `lateStage` its cases in the whole team's sight, where no note can be given: nothing to do unless the owner of the item wants one there.
- `substrate/law`: an exception or a definition whose own relation (`law_excepts`, `law_defines`) went with a letter is missing from a provision, and `readProvision` doesn't say so; `Norm.removed` of the norm does. No row names it, so it was left alone.
- `oneEach`, joining notes of several answers to one a letter, stands in small copies in norms, organisations, people and now in law, standards, calendar, analysis and interest-checks. One in `kernel/passages` would do, but was no part of this.

**A test that falls on claude/sm-23-g itself, not by this branch**
- `slice/understanding`, test/workers/noticed.cases.ts, "a detector over money and an obligation overdue are told as findings": after `expungeDocument` of the document a money fact was read from, what was decided of the finding still shows its words ("Kay Quillwort was paid."). With packages/substrate as at cbaf43f00 it falls the same way. No package here causes it. Not traced to its cause; the place to look first is `src/named.ts` ("whether something rests on a document, as its owner tells, though the document is gone") with what `substrate/money` now answers of a fact whose document is deleted. It must be mended before 935 lands.

**Merging 498411019 with claude/sm-b4-h1 at 0c4f5aa53** (tried with `git merge-tree`, nothing built): only three pages conflict, flb2-join.md, flb2-p2.md and flb2-q1.md; no code does. Strike from each what either side struck.
