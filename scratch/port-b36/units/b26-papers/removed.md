# 4-15: the address of a paper that was removed for good

**What is there.** The record still knows who could see the paper: `wholeRestriction` of `kernel/record` tells the limits of a limited one after the removal. But its `null` is said alike of one that was open, one purged and one never held, so it can't tell an open paper from one whose limits are gone. And `intake/withholding` keeps by whom, when, on what ground and that it went whole (`REMOVED`, `documentsGone`). `sawRemoved` there judges a call by those limits, and the packages' notices of a removal already go by it. But no op answers any of this to a member: `held_document` says `document_unknown`, and its contract promises no more.

**Why it is not built.** It takes a new op in `intake/withholding`'s contract, a column more in its `REMOVED` that says whether the paper was limited as it went (its `PASSAGE` keeps the same), and a decision on who may learn of what. Nothing smaller serves: a refusal that told a removal inside `held_document` would change what the code means to every package that reads a document.

**Recommended.** One op, for a member's session, `removal_told`: takes a document's id and answers `{ document, by, at, ground }`, or refuses `document_unknown`.
- It answers only for a document removed whole (`passage = 0`), to a call that could see it by its limits as they were: open then, or limited to a project the caller is in now. One that was limited, and whose limits nothing tells any more, is told to nobody, as `passageToldOf` has it.
- To anybody else, and for an id that never was, it refuses with the same code, in the same words (8vc2p7). So whoever never could see it learns nothing.
- Ground: its kind alone ("It was given in confidence"). The order's or demand's own words, the reason, the paper's name, its giver and its readers are never told. The reason stays with the tombstone.
- By whom: told, as the inbox tells it already (d5kpaf).

**On the screen.** `ui/document` asks it only where `held_document` was refused `document_unknown`. Answered: "Removed for good by fay, January 1, 2027 at 1:00 AM. It was given in confidence." Refused: today's sentence. A question's basis that says "It is gone" may ask the same, so that "could not be read, or you may not see it" goes there.

**One thing to weigh.** A member who joins the project after the removal could be told of a paper they never saw, since the limits name projects and not people; likewise a member new to the team, of an open paper. I would accept it: they learn an id they already had, a date, a name and a kind of ground, no more than an older member of the same project could tell them. To refuse them would need the day each joined, which the record has only for projects (`LastJoinedReader`).

**Size.** One op with its parser, one reading, a sentence, its words; cases: open, limited in and out, purged, never there. It opens `intake/withholding`'s contract, so its like in `ui/question` should go with it.

## Read

Right in substance. `kernel/record` says itself that `null` of `wholeRestriction` never says that everybody sees the thing, so an open paper can't be told from a purged one without the column, and no op answers a member today. Who is told, what is told, and the same refusal to everybody else are as they should be; the one thing weighed (a later joiner) I would accept too.

Smaller and as true, for now: the page's own sentence on `document_unknown` may add "It may also have been removed for good." It is said to everybody and for every id, so it discloses nothing; it needs no op and no column, and ends the untrue hint that the reference is wrong. It doesn't say by whom, when or on what ground, which d5kpaf asks, so 4-15 stays open until the op is built. Not built by me: it is a word on the design, for whoever takes 4-15.
