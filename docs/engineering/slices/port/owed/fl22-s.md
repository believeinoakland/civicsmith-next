# `fl22-s`: the assistant is given no words of a text kept inside the team

The flaw notice `n41ymbjzx` (`slice/content`), and its like in every read of a document's words (`5cajqx`, `thhz5q`).

## Decided

- `substrate/norms` `keptTexts`: the one holder of where a kept text lies. A place counts as in it unless both are known to stand apart; a passage whose place could not be told as it was cited keeps the whole document. A superseded standard's text stays kept, since the entry is of the text; but of a passage that the correcting declaration holds too, the last of the line says (`d369t4`), or a wrong mark could never be undone. A standard is neither withdrawn nor expunged by anything here. *Tradeoff:* a part beside the body, or a table against a paragraph, is withheld from the assistant though it may be none of the standard's.
- `intake/text` `keptFrom`, `registerKeptTexts`: one slot, filled by `app/plane`, and one rule on who reads: a member, signed in or away, and the scheduler's own call, which answers nobody. Unfilled, everything is kept. A second filling throws, so there is no code for it.
- `slice/content` asks through `keptFrom` and not `substrate/norms` itself: it starts before the norms, so it would need a slot of its own, which unfilled would refuse the assistant in some twenty other packages' tests.
- No new code. A refusal is `not_a_session`; an answer that stands without words says `held` with `membersOnly`, or `part` with `membersOnly` in "find in this"; a list that left something out says `membersOnly`.
- `intake/text` `passageParts`, `besideOf` give all whatever the call: `compareCaptures` would otherwise find two empty texts alike, and an AI reading that a member asked for would be refused. Who answers a call from them asks `keptFrom`.
- `slice/content` `proposeCitable` refuses a place in a kept text, since its check of the quote would confirm a guess.
- What a record states of a passage (a figure, a date, a name, a duty), a member's own quotation, a document's title and addresses are not the text, and are told as before.

## Owed by others

Each is in a flaw notice of its own; none waits for this unit but for `keptFrom`.

- `intake/interpretation`: `cellsIn`, `contentOf`, `statedReadings` (with `openReadingProposals`), `compareCaptures`.
- `slice/citing`: `narrowerParts`.
- `substrate/datasets`: `readTable` (with `readDraw`, `spotCheck`).

## Must act

- `substrate/norms` `keptTexts` -> none: it is new, and `app/plane` takes it up here.
- `intake/text` `keptFrom`, `registerKeptTexts`, `KeptTexts` -> none: new, and taken up here.
- `intake/text` `readText`, `besideText`, `linesOf`, `unitsNamed`, `passageText` -> none: a member's call is answered as before; `ui/document` and `ui/subjects` ask as a member, and `slice/find` is in step here. `slice/contradiction` reads a rule's words by `passageText`, says of a refusal it has no word for that they were not read, and is not told of a kept norm's portion at all.
- `intake/text` `passageParts`, `besideOf` -> none: they answer the same; who gives a call words by them has a flaw notice.
- `slice/content` `ContentWords`, `WordsAbsent`, `readContent`, `proposeCitable`, `ContentSought` -> none: words held back read `held`, which every user of them has; a member's call is answered as before.
- `slice/find` `TextTally`, `FoundInThis` -> none: the new fields are given to no member, whom alone `ui/find` shows them to.
