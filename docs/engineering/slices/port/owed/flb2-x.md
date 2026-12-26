# `flb2-x`: the references read in a text kept inside the team are given to members alone

The flaw notice `nmsnp2n9k` (`substrate/entities`), by `5cajqx`, over what [`fl22-s`](fl22-s.md) brings. Built on `claude/sm-22-j`, whose own page is [`fl22-j`](fl22-j.md).

## Decided

- `substrate/entities` has a slot of its own, `registerKeptReader`, which `app/plane` fills with `keptFrom` of `intake/text`; a second filling throws, as there. Unfilled, every reference is kept from everybody but a member, signed in or away, and the scheduler's own call: whom nothing is kept from is told by the call itself.
- What is left out is said by `membersOnly`, and where that leaves nothing the op refuses as `not_a_session`, as every other read of this family does. No new code.
- `resolutionsFor` answers a list, with no place of its own for the mark, so each reference given carries it. *Tradeoff:* the same word is said once for each. Another shape of answer would have changed two screens and two packages' tests for a mark that no member is ever given.
- `concerns` answers a document by the strongest of its references that are not kept, and in the order of that one; a document with none is left out. `since` stays what it is, the first day any reference named the entity: a day is not the text's words.
- A reference that a later reading no longer gives is kept wherever anything of its document is, since its place is by the earlier reading.
- `namingDocuments`, the walk of relationships and `entitySeen` give ids and grades, and stay as they were: that a document names somebody is what the record states and not its text. So does the value of an identifier, with its passage, and a relation's.
- `referencesIn`, `mentionsOf`, `mentionAt` and `strongestByDocument` give all whatever the call: `substrate/money`, `substrate/organisations`, `substrate/ties` and `substrate/calendar` work out grades by them, which would come out lower for the assistant than for a member. Their comments say who asks `keptFrom`.
- `edge/words` lists `CandidateNamed` of `substrate/organisations` among the types nobody meets: `claude/sm-22-j` added it, and the list lacked it.

## Owed by others

- `substrate/ties`: `connectionsOf` and `asserted` give the assistant such references. It has a flaw notice of its own, and needs a slot like this one.

## Must act

- `substrate/entities` `registerKeptReader`, `KeptReader`, `LeftOut` -> none: new, and `app/plane` takes the slot up here.
- `substrate/entities` `resolutionsFor`, `concerns` -> none: the screens, which alone ask them, ask as a member in their own session, and are answered as before; the mark and the refusal are for a caller that is none.
- `substrate/entities` `referencesIn`, `mentionsOf`, `mentionAt`, `strongestByDocument` -> none: they answer the same. `slice/find` asks `keptFrom` already, `slice/citing` has its own flaw notice (`nb58f9g8b`) and `substrate/ties` too; every other user takes entities, places and grades from them, and no words.
