# `flb2-x`: the references read in a text kept inside the team are given to members alone

The flaw notice `nmsnp2n9k` (`substrate/entities`), by `5cajqx`, over what [`fl22-s`](fl22-s.md) brings. Built on `claude/sm-22-j`, whose own page is [`fl22-j`](fl22-j.md).

## Decided

- `substrate/entities` has a slot of its own, `registerKeptReader`, which `app/plane` fills with `keptFrom` of `intake/text`; a second filling throws, as there. Unfilled, every reference is kept from everybody but a member, signed in or away, and the scheduler's own call: whom nothing is kept from is told by the call itself.
- `resolutionsFor` is asked by a document: it says by `membersOnly` that something was left out, and where that leaves nothing it refuses as `not_a_session`, as every other read of this family does. No new code. It answers a list, with no place of its own for the mark, so each reference given carries it. *Tradeoff:* the same word is said once for each. Another shape of answer would have changed two screens and two packages' tests for a mark that no member is ever given.
- `concerns` answers a document by its references that are not kept alone: the strongest of them, in the order of that one, and since when they have named the entity. A document with none is left out.
- `namingDocuments` counts no kept reference: what it matches is the text's own words, so its answer would confirm a guess at them. The walk of relationships counts none either, in its hops, its grades and the size of a hub, or it would tell what the other two leave out.
- `concerns` and `namingDocuments` are asked by an entity, and say `membersOnly` to every caller that is no member, whether or not anything was left out, and refuse nothing for it: said only where something was, one page of one document after another would tell which kept text names whom (`8vc2p7`). What the assistant is told of the two ops says what the mark means. *Tradeoff:* the assistant hears the caution where nothing is kept too.
- A page of the walk has no place for the mark (`kernel/dimension`), so its answer leaves out in silence, as it does a document that the call may not see. What `explore` of `substrate/traverse` tells a model says always that such references were not counted, as the texts of the two ops do.
- `entitySeen` counts no reference that is kept from the call, since its answer is a yes or no that is given on as it is. A document that names the entity by such references alone is to that call as a hidden one. *Tradeoff:* a row about an entity that only a kept text names is withheld from the assistant, though the document itself is not hidden from it.
- A reference that a later reading no longer gives is kept wherever anything of its document is, since its place is by the earlier reading.
- The passage that an identifier (`basis`) or a declared relation (`cites`) rests on is given in a kept text too: a member's own act states it, and it is a document and a place, with no quote and no name as read (a name in the registry cites nothing). *Tradeoff:* the assistant learns that this place of the kept text is cited for this identifier, whose value stands beside it, or for this relation. The place's printed form (`ref`) is as the member who cited it gave it, and nothing checks it; a cell's place holds its sheet's name.
- The other reads through the handle: `referencesIn`, `mentionsOf`, `mentionAt` and `strongestByDocument` give all whatever the call: `substrate/money`, `substrate/organisations`, `substrate/ties` and `substrate/calendar` work out grades by them, which would come out lower for the assistant than for a member. Their comments say who asks `keptFrom`: whoever answers a call with the words, or with whether or how many there are.
- `edge/words` lists `CandidateNamed` of `substrate/organisations` among the types nobody meets: `claude/sm-22-j` added it, and the list lacked it.

## Owed by others

- `slice/find`: a search by what a document is about (`concerns` and `#concerned` in `src/facts.ts`) finds and counts documents by `referencesIn` whole, for the assistant too, so it tells which kept text names an entity. It asks `keptFrom` for the words it shows, and not here.
- `slice/contradiction`: `concernsOf` (`src/facts.ts`), by which candidates are listed about an entity and two sides are compared, reads `referencesIn` whole for the assistant too.
- `slice/contradiction-acts`: `concernsOf` (`src/reads.ts`), by which `pairsToCompare` and `pairsToJudge` tell the assistant which documents are joined through an entity, reads `referencesIn` whole too.
- `substrate/ties`: `connectionsOf` and `asserted` give the assistant such references. It has a flaw notice of its own, and needs a slot like this one.

## Must act

- `substrate/entities` `registerKeptReader`, `KeptReader`, `LeftOut` -> none: new, and `app/plane` takes the slot up here.
- `substrate/entities` `resolutionsFor`, `concerns`, `namingDocuments`, and its read for traversal -> none: the screens, which alone ask them, ask as a member in their own session, and are answered as before; the mark and the refusal are for a caller that is none.
- `substrate/entities` `entitySeen` -> none: a member and the scheduler are answered as before; to the assistant an entity that only kept references name is as one that only hidden documents name, which each user handles already.
- `substrate/entities` `referencesIn` -> `slice/find`, `slice/contradiction`, `slice/contradiction-acts`: ask `keptFrom` where the assistant is answered by whether a document names an entity.
- `substrate/entities` `mentionsOf`, `mentionAt`, `strongestByDocument` -> none: they answer the same. `slice/citing` has its own flaw notice (`nb58f9g8b`) and `substrate/ties` too; every other user takes grades from them, or answers members or the scheduler alone.
