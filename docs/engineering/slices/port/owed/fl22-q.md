# `fl22-q`: `slice/answer-check`, a part of a sentence is told alone only where the rest is known to leave it whole

One contract item changed, in its comment alone: `checkAnswer`; and the head has two new rules, "a part told alone" and "what stands about a sentence".

## Met

- `slice/answer-check` `checkAnswer`: the flaw `net9gvh81`. "The city paid the vendor" no longer stands on "..., and the check bounced", "..., and the story was made up" or "..., and the witness lied"; nor as a sentence that only joins others, nor by `checkJoiningWords`.
- `slice/answer-check`: the like of it, which passed too: several acts of one doer ("paid the vendor and kept the money"); a clause at either end ("although the check bounced"); "the vendor who was invented"; "signed by an impostor", or by any name, told as "signed"; "paid the vendor $0"; "valid until 2015" and "valid in 2015"; a statement after a semicolon; and a quote given by itself, by the same measure as a sentence.
- `slice/answer-check` `checkAnswer`: the second report in `net9gvh81`, what stands outside the sentence: the next one that speaks of it ("This was a lie."), a heading that makes it no fact ("Made-up stories"), and another field of a held thing (`status: "bounced"`, a note).

## Decided

- `slice/answer-check`: what leaves a statement whole is a closed form (`src/lists/english-whole.ts`, stated in the contract's head), and nothing else is left out. The lists of what takes a statement back, of whose word it is and of where a thing may stand are gone. *Tradeoff:* a true sentence is withheld where its source says anything else beside it ("..., and the crowd cheered"), and the assistant gives the whole sentence instead.
- `slice/answer-check`: what was done stays done beside another act; what is so may have ended by it, and is so at no other date, so beside "the seat is vacant" only a figure is left out. Of a denial nothing is left out, and nothing that names again a thing that the part names ("sold the park, and the council bought the park").
- `slice/answer-check`: by whom a thing was done is left out only of an office or a body. *Tradeoff:* "The lease was signed" is withheld from "Smith signed the lease", since no code can tell "Smith" from "Forgery"; the assistant says who.
- `slice/answer-check`: a semicolon joins two statements as "and" does. *Tradeoff:* things listed on one line with semicolons are told together; on lines of their own, each by itself.
- `slice/answer-check`: a quote that says something is held to what a sentence of its words is, so a rule or a denial is quoted whole. One that ends right before what its verb is done to ("The Council approved") shows by itself that it breaks off, and stands.
- `slice/answer-check`: a sentence is told as what its source says there, and no other place of the source is searched for what says otherwise, but the next sentence where it points back or sets itself against this one, and the heading. A next sentence that points back is taken to undo this one unless it is known not to: "The clerk filed it." withholds "The council approved the lease" too, until both are told. A sentence that names what it tells of in its own words ("The check bounced.") doesn't hold back the one before it: with that, nearly every sentence of a document would be withheld.
- `slice/answer-check`: a thing whose state isn't listed as leaving it as it is, or that has a note, is told with that state or note.

## Must act

- `slice/answer-check` `checkAnswer` -> none: it withholds more parts of sentences, by a code it had; `slice/assistant`, its only user, isn't built.
