# Part for the description of item 1395: how a rule stood, by an event that was joined to another

**What people see.** Nothing new on any screen, and nobody meets it until a page joins events (item 1396). From then on: a table, a calculation or a recorded change that says how a rule stood by an event is shown to whoever knew that event as the rule's own record was made, and not to whoever sees only the event that it was joined to. They read the duty by what they see themselves, as its page has it, and nothing says that something is withheld.

## Rulings (sessions, under Bob's delegation of technical questions; none of it his words)
76. **What rests on how a rule stood names one paper by which its maker knew the event behind it, where that event was joined to another.** Such an event is one at which the rule began, ended, was repealed or amended; until which another rule displaces it; from which an office adopted what displaces it; which bounds a line by which that binds an office; or on which an office relied. The paper is one by which the event was known as that was recorded, the one open to the most first. Of three events joined one after another, where the maker knew the recorded one only through the second, the paper is the second's, and not that of the one that stands. Where a paper that is named already does, none is added; where nothing was joined, nothing changes. *Tradeoff:* whoever knew the event by another limited paper alone isn't shown the table (as in ruling 71).
77. **The vote that enacted a rule is named so only where a later vote took it back.** Whoever doesn't know the first vote reads the rule as everybody does, unless it was undone. *Tradeoff:* none found; naming it for every rule would keep tables from people for nothing.
78. **Of an override that was over, no such paper is named.** Whoever doesn't know the event that ended it isn't told of the override either, and reads the same; so too where another rule displaces it still. *Tradeoff:* none; the event itself is named, as before.
79. **Of an event of which its maker sees only what was withdrawn, such a paper is named only where another event was joined to it.** *Tradeoff:* none; a withdrawn event that was never joined reads as before.
80. **A change recorded since a joining gives whoever can't see that paper their own word on the rule, and not the one that was kept with it.** *Tradeoff:* the two may differ beside one and the same change, as they do for any limited paper.
81. **A calculation measured against a rule goes by the same, and is withheld whole from whoever doesn't know the event.** One made after every paper by which the event was known was purged is shown to nobody, its maker too, as below. *Tradeoff:* whoever sees the other event alone isn't told that there is such a calculation.

## What expunging and purging do here
- The paper named stands among what a table, a calculation or a recorded change rests on. So a change that says that nothing is owed goes with that paper once it is expunged, and the next pass records it anew where it still holds. By the paper that gives the event its day it did so before any joining.
- Where every paper by which the event was known is purged, the one named is seen by nobody, and a table or a calculation made then is withheld from all, its maker too; freezing a duty's acts is then refused (`occurrences_unread`). One that is held still is taken first. That is silence, by `arfayn`; the lines that a due date is counted by do the same.
- No column and no migration: each is one more id in a list that is kept already. What was made before this names no such paper. Nobody has joined events yet.

## For the folds
| What holds | Where | What it doesn't do |
|---|---|---|
| A table made after a joining is shown to whoever knew the event as its maker did, also by an event behind how the rule stood (`2pb6vf`, `8vc2p7`): **the limit "not by the events that bound the norm behind a duty" in the row of that name falls away** | `substrate/obligations/src/force.ts:490`, `:304`, `src/event-keys.ts:127`, `src/displaced.ts:120`, `substrate/norm-binding/src/binding.ts:541` | Whoever knew the event by another limited paper alone isn't shown it. It rewrites nothing made before. |
| The same of a calculation against a rule (`8vc2p7`, `wh3v52`) | `substrate/analysis/src/stated.ts:105`, `:117`, `:130`, `:172` | It doesn't say that one is withheld. |
| The same of a recorded change's word on its source (`p80hn5`, `8vc2p7`) | `substrate/obligations/src/transitions.ts:600`, `src/rests.ts:443` | Each is told the change itself as before. |

**Text proposed** for `8vc2p7`, where it says that what was kept by an id of a joined event is told to whoever knew it by then: "What was worked out from it since, as a table or a calculation, is told only to whoever could be told that." `p80hn5` stands.

## Contracts
- `substrate/norm-binding`: new read `factEvents` (88,650 bytes).
- `substrate/analysis`: `AnalysisStart.lineSeenBy` answers `at` too (99,617 bytes); `app/plane` gives it already.
- `substrate/obligations`: the comment of `standsOn` alone (99,671 bytes).

## Old cases changed
None. Two made-up worlds changed: that of `substrate/analysis` reads what took a vote back, as the product does, and its lines may name an event; that of `substrate/obligations` may be asked to read what a body is part of (`parts`), and to declare a norm by another call than Ann's.

New: `force-joined.cases.ts` (obligations, six cases), `binds-joined.cases.ts` (analysis, two), `fact-events.cases.ts` (norm-binding, one).
