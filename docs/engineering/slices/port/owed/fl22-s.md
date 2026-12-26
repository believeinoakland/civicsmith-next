# `fl22-s`: the assistant is given no words of a text kept inside the team

The flaw notice `n41ymbjzx` (`slice/content`), and its like in every read of a document's words (`5cajqx`, `thhz5q`).

## Decided

- `substrate/norms` `keptTexts`: the one holder of where a kept text lies. A place counts as in it unless both are known to stand apart; a passage whose place could not be told as it was cited keeps the whole document. A superseded standard's text stays kept, since the entry is of the text; but of a passage that the correcting declaration holds too, the last of the line says (`d369t4`), or a wrong mark could never be undone. A place that no later norm of the line holds stays kept: nothing in the record tells a correction of the place from a new edition or a newer capture, which supersede in the same form, and to free the older text for those would break `5cajqx`. Bob was asked (`qprj4920v`) and answered: Civicsmith is to tell a correction from a new edition (item 882), which a later unit builds. A standard is neither withdrawn nor expunged by anything here. *Tradeoff:* a part beside the body, or a table against a paragraph, is withheld from the assistant though it may be none of the standard's.
- `intake/text` `keptFrom`, `registerKeptTexts`: one slot, filled by `app/plane`, and one rule on who reads: a member, signed in or away, and the scheduler's own call, which answers nobody. Unfilled, everything is kept. A second filling throws, so there is no code for it.
- `slice/content` asks through `keptFrom` and not `substrate/norms` itself: it starts before the norms, so it would need a slot of its own, which unfilled would refuse the assistant in some twenty other packages' tests.
- Words are judged by the places they are of, not by the place asked for: for a part of a page with no lines read inside it the whole page's text is given, so `passageText`, `readContent`, `contentNamed` and `proposeCitable` ask of each piece of the text. The words of a piece from an earlier reading are withheld wherever anything of the document is kept, since nothing tells where they stand by the current one.
- `keptFrom` sets together the documents of the same bytes: what was declared from one is kept in every other. `keptTexts` knows a document by its id alone. The norms give the assistant no passages of a kept text either, so it can't tell from this that another document is held.
- No new code. A refusal is `not_a_session`; an answer that stands without words says `held` with `membersOnly`, or `part` with `membersOnly` in "find in this"; a list that left something out says `membersOnly`.
- `intake/text` `passageParts`, `besideOf` give all whatever the call: `compareCaptures` would otherwise find two empty texts alike, and an AI reading that a member asked for would be refused. Who answers a call from them asks `keptFrom`.
- `slice/content` `proposeCitable` refuses a place in a kept text, since its check of the quote would confirm a guess.
- What a record states of a passage (a figure, a date, a name, a duty), a member's own quotation, a document's title and addresses are not the text, and are told as before.

- `slice/contradiction` tells a side whose words are kept as `held`, and with `readInPart`, since its contract says that of a side where more stands than is given: so no caller that was refused the words takes the side's silence for agreement.

## Owed by others

Each is in a flaw notice of its own; none waits for this unit but for `keptFrom`.

- `intake/interpretation`: `cellsIn`, `contentOf`, `statedReadings` (with `openReadingProposals`), `compareCaptures`.
- `slice/citing`: `narrowerParts`.
- `substrate/entities`: `resolutionsFor`, with `concerns`.
- `substrate/datasets`: `readTable` (with `readDraw`, `spotCheck`).

## Must act

- `substrate/norms` `keptTexts` -> none: it is new, and `app/plane` takes it up here.
- `intake/text` `keptFrom`, `registerKeptTexts`, `KeptTexts` -> none: new, and taken up here.
- `intake/text` `readText`, `besideText`, `linesOf`, `unitsNamed` -> none: a member's call is answered as before; `ui/document` and `ui/subjects` ask as a member, and `slice/find` is in step here.
- `intake/text` `passageText` -> none: it now refuses a place in a text kept inside the team as `not_a_session`, to a caller that is no member. `slice/contradiction` takes it up here; `slice/case-checks` asks as a member in their own session, or as the scheduler, and is answered as before.
- `intake/text` `passageParts`, `besideOf` -> none: they answer the same; who gives a call words by them has a flaw notice.
- `slice/content` `ContentWords`, `WordsAbsent`, `readContent`, `proposeCitable`, `ContentSought` -> none: words held back read `held`, which every user of them has; a member's call is answered as before.
- `slice/find` `TextTally`, `FoundInThis` -> none: the new fields are given to no member, whom alone `ui/find` shows them to.
