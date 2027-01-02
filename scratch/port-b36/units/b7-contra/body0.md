When a document is expunged, what the substrate had read in it left every page without a word: a proceeding's caption, a bound of a law's period, an office's holder, a duty in a list, an occurrence that a payment had met. An older statement then counted again, and nothing said so. That is told now, to whoever could see the document as it went, by the same note and in the same places as where a letter stays and its old file went.

Closes `nedtcxjvg` (what went with an expunged document goes in silence) and `n07cr9b1j` (a call from which a project's material is kept was told of a removal in it).

## Rulings

**Who is told, and what**

1. **What went with a document is told in the places where what went with a letter's old file is told, and in no new one.** Reason: item 931 read `tnxf4b` so for a letter, and a fact here stands on the passage it cites. *Tradeoff:* a long-lived page may carry such a line for good.
2. **One rule for the four grounds: whoever could see the document as it was expunged is told, and nobody else is told anything** (`3d7khy`, `8vc2p7`). *Tradeoff:* somebody who never could see it isn't told that a page lost something, which they had never seen there.
3. **Could see means could as it went, judged by today's projects.** *Tradeoff:* who joined the project since is told too, as the document's history does now; who saw it before it was limited isn't.
4. **The note names the document by its id and the day, never the ground, the member, how much went, or that it was limited.** *Tradeoff:* the ground takes a look at the document's history, which the same people may read; one shape serves all.
5. **What went with a letter's file on a confidence stays untold on a person or an organisation though the letter itself is expunged later** (`3d7khy`). The going that took the thing is judged first.
6. **Of a document purged nothing is told, in a copy put back too.**
7. **Nothing is made up for the past.** Where the emptied row stays, earlier expungings are told of too; where a mark is needed (captions, bases, lists, lines, facts, editions) they aren't, since nothing left says what they were.

**How it is known**

8. **The record's deletion entry is the one holder of the fact** (`expungedAt`, `expungedSeen` of `kernel/record`; `wentAt` of `kernel/passages`). No table is added; one index is. Organisations and people judged this by themselves; they ask the record now, which mends `n07cr9b1j`.
9. **`bundlesGaveWay` answers the documents that are gone too, instead of a second guard.** *Tradeoff:* its name says less than it does, and its comment says it. After a team's first expunging the reads behind it do their work each time.
10. **The last instant of a document that is gone takes everything read in it that no file took before**, a row dated a moment ahead of the clock too.
11. **A thing read in a letter that stands, but seen by a document that is gone, fills no field**, since it is shown to nobody; counted, it would have silenced the note of another that did go.

**Package by package**

12. `substrate/calendar`: a document placed in a stage is told of when it is gone itself, since the stage turned from present to missing. *Tradeoff:* the checks of `substrate/money-sums` over a flow tell of such a document too, though no figure was read in it. A progression whose basis went is still not found by a search.
13. `substrate/money-sums`: a check's parameter tells it by `sourceGone` alone, so once.
14. `substrate/entities`: the mark of a number stays once the letter is expunged, and is left for a document too. It is keyed by the team's secret and leaves in the team's own copy for administrators alone (items 925, 936; `qx9bnd`). This replaces the line of `b5-two` by which it went with the letter. *Tradeoff:* whoever could see the document and tries a number learns that one stood in it.
15. `substrate/datasets`: the mark of an edition's key likewise. *Tradeoff:* the same.
16. `substrate/people`: a claim on a line that a member had expunged before isn't told of as gone when the line's document goes later, since the claim is shown still; and a claim hidden because the event that bounded such a line went is told of. Both hold for a letter's file too.
17. `substrate/analysis`: what a calculation went with is kept for a document as for a letter's file, so the occurrence that it met, the list it stood in and its line in `staleSince` name the document. The design left this package alone, before the occurrence and the list told anything at all; without this an occurrence turned from met to overdue in silence. Of several that it rested on, the last to go is named, before the pass that marks it and after alike, since a table that two documents hold stands till the second goes. *Tradeoff:* a calculation that went before this lands names none; and of two documents that go between two runs, the later is named though the first took it.
18. `slice/contradiction` stays as it is: a conflict on a passage of a document that is gone goes whole from everybody (`gmn2hs`), and whoever cites a side learns of it by `conflictsGone`. *Tradeoff:* a walk from the other side doesn't say that a conflict stood there.
19. `slice/project-stances`: nothing changes. Whoever a published case alone let in never could see the document, so they are told of none.

**On the screens and to the assistant**

20. `ui/shell`: `removedSaid` says it in one line without a link, however many documents went, with the last day: "Something read in a document that was removed on {day} is gone from here." No page is left to lead to. Every screen that shows such a note has it from there.
21. **On a person's or an office's page the line stands also where the list of what was removed for good tells of the same going.** That list says more, but it leaves out what led to this one from elsewhere, and has nothing until the next run; left to it alone, the page would be silent there. *Tradeoff:* one removal may be told twice on one page.
22. **What the assistant is told of such a note says "a document from which",** true of a letter and of a document that is gone. `references_removed` and its like, asked of a document that is held, say "document" too.

## Tests

One case each where the like is held for a letter, asked before the next run has taken it and after: the record and the note's judge; captions, a basis, a bound, "in force", an older day, an older standing, who holds a number, an older holder, a fact, a list of duties, an occurrence met by an event, a payment or a calculation, a roster, an edition; and the line on the screen. The tests that said "nobody is told" of a document that is gone say who is.

The page for others is `docs/engineering/slices/port/owed/b7-gone.md`: nobody has to act.


---
_Generated by [Claude Code](https://claude.ai/code)_
