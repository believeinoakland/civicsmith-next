# `flb2-q1`: what five packages read out of a letter's old file goes too

Once a letter's file gave way, since a passage of it was removed, `substrate/entities`, `substrate/ties`, `substrate/money`, `substrate/organisations` and `substrate/people` hide what was read in the old file from that moment, remove it, and tell a member where it stood. With `flb2-k` beneath, and `flb2-q2` beside it for five more.

## Met

- `nyvvgkc2t` (`kernel/passages`), for these five: each states `files: true`.
- `nak4cnqct` (`substrate/organisations` `linesRemovedOf`) and `n3svbmjgc` (`substrate/people` `removedOfPerson`): what is kept of something removed names no document that was purged already, so a team's copy put back tells nobody of it. The like in `substrate/entities`, `substrate/ties` and `substrate/money`, which took a document only purged for gone in such a copy, is mended with it.

## Owed by others

- `ui/subjects`, `ui/document`: no page shows any of the notes yet ("Must act").
- `substrate/interest-checks`: a kept result judges the sector acts it rests on by the sight of their document alone (`sectorHolds`, `actsSince` in `src/told.ts`, `countedFor` in `src/checks.ts`). The letter stays, so an act read in its old file counts until the next pass, which `linesMark` sets off. It must ask `readBefore` of `kernel/passages` with the act's own time too.
- `substrate/datasets` (`flb2-q2`): `substrate/money` hides each fact written from a table before the file of the document its binding names gave way, though the same binding is adopted over the copy. So it must call `expungeTableFacts` with the file for each such binding, even where an adoption over the copy stands, but not where the resolver names another document; else those facts keep their words, hidden. It calls with `null` first, as now.
- `slice/projects` (`amountsFeed` in `src/reached.ts`): its amounts are read again by `factsChangedAfter`, which tells of no fact that went, with a document neither. Seen by reading, not tried: whether a condition on an amount is looked at again soon enough is to be checked.

## Owes

- `substrate/people`: an identity claim that a line of the letter alone corroborated is hidden as that line goes, and says nothing of the letter, so nobody is told. It waits for Arch #16. *Recommended:* people marks it on both records in its own run, which comes before that of `substrate/organisations`, while the line's row still says what it was read in.

## Decided

What is told and to whom is `kernel/passages`' (`removedNotes`); these are the places and what follows.

- `substrate/entities`, `substrate/ties`, `substrate/organisations`, `substrate/people`: every note is about a `party`, but those on the letter itself, on a theme and on a proceeding's links. *Tradeoff:* of an entity that is an ordinance or a fund, what went as confidential is told to as few as of a person.
- `substrate/money`: a note on a fact is about a `party` where the fact names an entity on either side, and on a set always, since a payment joins two; on a fund's type and on the letter it is `other`. *Tradeoff:* whoever may not have seen the removed document isn't told that such a figure's standing fell back.
- `substrate/entities`, `substrate/ties`: a caller that is no member is told nothing of the documents that concern an entity, nor of connections, since what went may have rested on a text kept inside the team, which nothing says any more; `membersOnly` tells it always that the list may lack some. *Tradeoff:* the assistant is told of an identifier, a relation, a payment and a line, and not of these two.
- A list read by pages tells on its first page. *Tradeoff:* a reader that begins later isn't told; else each page would ask of every document again.
- What answers a bare list has a read of its own beside it: `referencesRemoved`, `factsRemoved`, `sectorRemoved`, `personFactsRemoved`. *Tradeoff:* a page asks twice; no caller of the lists had to change.
- `substrate/organisations`: which date a line that went covered is known to nobody once its row is gone, so an office tells that one went whatever date is asked, until a line that covers the date is recorded after. *Tradeoff:* it may be told of a date the line never bore on.
- `substrate/organisations`: a line bounded by an event that went with the same file is told to nobody, since what it takes to see it can't be known. *Tradeoff:* the reader has the letter's own word alone.
- `substrate/ties`: `asserted` and `stepSourcesOf` say nothing, since `connectionsOf` tells it of the same ends. A member's chosen mention that goes is told by that note and not as theirs (Arch #16 to confirm).
- `substrate/money`: other states of a figure that went are told on the entity and on the letter, and not in `StatesHeld` (Arch #16 to confirm).
- `substrate/entities`: a reference's key takes in when the present file took its place, so the same words read in the copy are held anew. A membership in a file, a placement and an identity claim read in the old file are likewise not taken up again. *Tradeoff:* a member confirms or places it again.
- `substrate/ties`: under a hold, a derived connection's old row gives its id and its pair to the one derived from the copy. *Tradeoff:* the preserved row's id differs by an ending.
- `substrate/money`: a fact gone withholds no check or sum that others give, as a withdrawn one doesn't. *Tradeoff:* one that was withheld from some comes up; it would else be withheld from everybody for good.
- `substrate/organisations`: how many lines led from an entity and went with a file is kept, to administrators' copies alone, so that no mark of `linesAboveMark` comes again. *Tradeoff:* a count stays.
- A document held no more, of which neither the record nor the package's mark says that it was expunged, is taken for purged, and what it said stays as it did.

## Must act

- `substrate/entities` `Entity`, `DeclaredRelation`, `concerns`, `namingDocuments` -> `ui/subjects`: say on the entity's page what `removed` tells went from its identifiers, its documents and what a relation cites.
- `substrate/entities` * -> none: `Removed`, `entitiesExpungedUnderHold` and what belongs to it are new, and `app/plane` gives the feed on here; `referencesRemoved` is for `ui/document`, below; the other words are comments, and the rest of the users of `Entity` read a field that is as it was.
- `substrate/ties` `connectionsOf`, `readTheme` -> `ui/document`, `ui/subjects`: show `removed` with the connections and the theme; and `ui/document` asks `referencesRemoved` of `substrate/entities` and `factsRemoved` of `substrate/money` of the document it shows.
- `substrate/ties` `connectionsOf` -> `slice/question-reading`: where what a question earns rests on these connections, hand `removed` on with it.
- `substrate/ties` * -> none: comments, and answers with one field more.
- `substrate/money` `AdoptedBinding`, `expungeTableFacts` -> `substrate/datasets`: where a table's standing was read in a file that gave way and nobody said one after, give what the call is told of it as `standingRemoved`, so that a fact of the table tells it; and let go of a binding's facts for each file (above).
- `substrate/money` `MoneyFact`, `FigureState` -> `substrate/money-sums`, `substrate/analysis`, `slice/determinations`, `slice/contradiction`, `slice/contradiction-acts`, `slice/projects`, `substrate/interest-checks`: an answer that takes a figure's standing as its premise hands `standingRemoved` on to its reader, and never keeps it: it is one call's.
- `substrate/money` `MoneyFact`, `FactRead`, `FigureState`, `moneyOf`, `MoneySet`, `FundTypeRead` -> `ui/subjects`, `ui/find`: show `removed` and `standingRemoved` where the facts, the standing, the set and the fund's type stand.
- `substrate/money` * -> none: `factsRemoved` and `moneyExpungedUnderHold` are new, the second given on by `app/plane` here; `unseen` of `FactsGiven` and `StatesAnswered` no longer counts a fact gone for everybody, and `substrate/money-sums` withholds by it as before; the rest are comments.
- `substrate/organisations` `LinesConcerning`, `HolderAt`, `linesOf` -> `slice/escalation`, `slice/action`, `slice/action-keeping`, `substrate/interest-checks`, `substrate/obligations`, `slice/follow-readings`: where who holds an office, or a line, is a premise, hand `removed` on with what is built on it; and `substrate/obligations` and `substrate/interest-checks` ask `sectorRemoved` where a sector is one, the second by a read within its own work, which it then asks of `substrate/organisations`.
- `substrate/organisations` `ProceedingParties` -> `substrate/judgments`, `substrate/contracts`: hand `removed` on beside the parties.
- `substrate/organisations` `Structure`, `HolderAt`, `Staffing`, `careerOf`, `proceedingLinks`, `linesOf`, `ProceedingParties` -> `ui/subjects`, `ui/settings`, `ui/entry`: show `removed`, and that of `sectorRemoved` beside the sector.
- `substrate/organisations` * -> none: `ExpungedDespiteHold.over` is optional and `app/plane` hands it on already; the rest are comments, or say by the title they cite what they said twice.
- `substrate/people` `IdentityCluster`, `PersonAt` -> `ui/subjects`: show `removed` and `linesRemoved`, and that of `personFactsRemoved` beside the person's facts.
- `substrate/people` * -> none: comments, and answers with one field more.
