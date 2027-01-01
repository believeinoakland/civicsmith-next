# b28-event: a figure is tied to an event recorded after it

A member ties a money figure to an event, and can take that back (`tieToEvent` of `substrate/money`, `ns3xty828`). The event tied last dates the figure; where it was withdrawn no older one stands in, and `dayWithdrawn` says so. `authorityChain` is `substrate/money-sums`' now.

## Must act

- `substrate/money` `authorityChain`, `AuthorityChain`, `AuthorityHop` -> none: `ui/subjects` alone asks for it, and takes it from `substrate/money-sums` in the same pull request; the op keeps its name.
- `substrate/money` `FactChanged`, `factsChangedAfter` -> none: `slice/projects` reads amounts anew on a tie in the same pull request; `slice/contradiction` and `slice/contradiction-acts` read each fact told anew, whatever was done to it.
- `substrate/money` `MoneyFact` -> none: `dayWithdrawn` is for whoever dates a figure by its events: `moneyLane` and `ui/subjects` read it here; `substrate/money-sums` and `substrate/obligations` ask `concernsWithdrawn` as before, which agrees.
- `substrate/money` `FactRead` -> none: `ui/subjects` alone reads it, and shows `ties`.
- `substrate/money` * -> none: the rest is comments alone.

## An event joined into another

`concerns` and `ties` name an event by the id that stands now, once, and only to whoever knew the joined one when the figure was kept by it; `standingFactsOn`, `factsWent` and the money lane find a figure by any id of its event.

- `substrate/money` `MoneyFact` -> none: whoever compares `concerns` with what `concernsWithdrawn` answers has both in the same ids.
- `substrate/money` `factsConcerning` -> none: it goes by the id given alone, for entities and lines; `slice/projects` asks `standingFactsOn` for the events placed, in the same pull request.

## For the canon

- `w1n2k5`, `j63jg6`: a member may tie a figure to an event recorded after it; the act is kept with who and when, and can be taken back.
- `ctghwy`: under "Record when it moved", the event is then tied from the figure's page, which says who tied it.
- `1h5dck`, `fhgtbq`, `bh5774`: the chain's read is implemented by `substrate/money-sums`.
