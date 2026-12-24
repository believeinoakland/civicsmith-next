# What p11-docket-signing leaves for others

1. **Met:**
   - `OWED.md`, `slice/docket`, `slice/case-signing`: `dropCarried` is called for each file of a placing that stopped, after its open upload is abandoned. `slice/case-signing`'s half stands.
   - `p10-capture.md`, "Must act": `documentsGone` -> `slice/docket-signing`: each edition and entry that carries the document, or one of `stillHeld`, is told of; nothing is on the confidential ground.
   - `p11-orders.md`, "Owed by others", the five lines that name `slice/docket-signing`: `letMaterialIn` keeps the reason and only then calls `letInAgain`; an owner is told of the entries, other forms and copies apart; a receipt brings no document; an order without its copy says nothing of an archive.
   - `p11-docket.md`, "Owes" and "For the canon": the package's code, its start and timeline lane in `app/plane`, its words in `edge/words`, and its entry `7j5xwa` beside `4wkpe7`, folded as `ck2gak7bn`.
   - `p11-docket.md`, "Owes": where `filingFor` states nothing, a placing is refused as `filing_barred` and an item names nobody; neither says that words were expunged.
2. **Owed by others:**
   - `slice/publication`: `foreseeEntry` doesn't say which documents the parts of an order name, so `slice/docket-signing` finds them again to tell an owner of redacted copies that the order doesn't reach (`copiesApart`), and before a deletion which files the order requires deleted. It only tells by it, and never withholds or refuses. It blocks nothing.
   - `slice/publication`: nothing there tells, by the case, which questions a deleted edition published as its findings, so `slice/docket-signing` keeps them with the deletion it signs, for the timeline's lane. An edition deleted by no act of its own tells none. It blocks nothing.
   - `intake/capture`: nothing leads from a document that is gone, or that the caller may not see, to the redacted copies made of it that are still held and that they may see (`redactionsOf` refuses the original; `arrivalsOf` leads only from a copy to its original). So before an order is signed its owner is told that such copies could not all be looked for (`EntryTold`'s `copiesUntold`), and not which there are. A read of the copies by the original's id, under the call's sight, would let `copiesApart` name them. It blocks nothing.
   - `slice/publication`: `unlawfulOver` tells a refusal by the document alone, though `clearEntry` refuses by the file too. So `letMaterialIn` looks for a deletion by the file among those signed here. It blocks nothing.
   - The screens: `screen.docket.*` in `edge/words` are said before an owner signs, each by a field of `EntryTold`, `CopyTold` or `DeletionTold`; no screen says them yet.

## Must act

- `slice/docket-signing` `PrepareRefused`, `FilingNotFitting`, `OrderAsked` -> none: an order's filing that the owner sees and that isn't of that order is refused with a code of its own, where `filing_unknown` said that it doesn't exist. `edge/words` has its words here.
- `slice/docket-signing` `EntryTold` -> none: `copiesUntold` is new. `edge/words` has its sentence here (`screen.docket.order-copies-untold`), for the screen that will say it.
- `slice/docket-signing` `Owed`, `startDocketSigning` -> none: comments. What states one side of a conflict alone discloses only one that stood as it was signed, and an entry that names none answers no later one.
- `slice/docket-signing` `expungeReasons` -> none: it now says that why is kept for good and travels with an export, as it always did. The words of `edge/words` say so.
