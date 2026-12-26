# `fl22-q`: `slice/answer-check`, a part of a sentence is told alone only where the rest is known to leave it whole

One contract item changed, in its comment alone: `checkAnswer`; and the head has a new rule that it names, "a part told alone".

## Met

- `slice/answer-check` `checkAnswer`: the flaw `net9gvh81`. "The city paid the vendor" no longer stands on "..., and the check bounced", "..., and the story was made up" or "..., and the witness lied".
- `slice/answer-check`: the like of it, which passed too: several acts of one doer ("paid the vendor and kept the money"); a clause at either end ("although the check bounced"); "the vendor who was invented"; "signed by an impostor", or "Impostors signed it", told as "signed"; "paid the vendor $0"; "valid until 2015"; a statement after a semicolon; and a quote given by itself, by the same measure as a sentence.

## Owes

- `slice/answer-check` `checkAnswer`: what stands outside a sentence may still take it back: the sentence after it ("This was a lie."), a heading above it ("Made-up stories"), another field of a held thing (`status: "bounced"`, a note). The rule here doesn't cover it, since neighbours are seldom of the known form and no longer quote brings them in. It was reported as a flaw and was joined to `net9gvh81`, which was open on the same item, so it is raised again once that is closed.

## Decided

- `slice/answer-check`: what leaves a statement whole is a closed form (`src/lists/english-whole.ts`), and nothing else is left out: a listed act of an office, a body or a named person, on a listed paper or place or on one of those, with a date, an event or a place; or a listed measure with its figure. The lists of what takes a statement back, of whose word it is and of where a thing may stand are gone. *Tradeoff:* a true sentence is withheld where its source says anything else beside it ("..., and the crowd cheered"), and the assistant gives the whole sentence instead.
- `slice/answer-check`: what was done stays done beside another act; what is so may have ended by it, so beside "the seat is vacant" only a figure is left out. Of a denial nothing is left out, and nothing that names again a thing that the part names ("sold the park, and the council bought the park").
- `slice/answer-check`: a semicolon joins two statements as "and" does, but before the mark of a list's next item ("; (b)"). *Tradeoff:* an answer that joins a cause to another statement by a semicolon is judged whole, as with "and", and is withheld where its source has the two apart.
- `slice/answer-check`: a quote that says something is held to what a sentence of its words is, so a rule or a denial is quoted whole. One that ends on its verb with more to follow ("The Council approved") shows by itself that it breaks off, and stands.

## Must act

- `slice/answer-check` `checkAnswer` -> none: it withholds more parts of sentences, by a code it had; `slice/assistant`, its only user, isn't built.
