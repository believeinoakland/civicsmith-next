# Unit `act-named`: a case says exactly which act it speaks of

Item [1157](../../../../harvest/rulings/1157.md) (Bob's words, and what is only read); canon `s4een1`, `bcw5xd`, `jehzrp`, `cg6zej`. Cut in two. **A** is all beneath and beside the case, and is built. **B** is what the case takes of it and prints, once the branches on the case's packages have landed; it stands before a first case is published.

## What names an act

| Detail | Where it comes from | Who may be told it, outside the team |
|---|---|---|
| kind, day | the event (`substrate/time`), the days by the outcome | where a paper that gives it goes; as before |
| office | the determination | always |
| what it concerned | the entities that the event `concerns`, but for the office itself | where a paper that states that the event concerns it goes |
| the other party | who took part as `party` or `recipient` | the same |
| the larger event | `within`, by its own kind and day | the same, and a paper of the larger event's day |
| a register's number | the event's row (`{system, key}`) | always: the register publishes it |
| a number of an office, a thing or a party | `SchemeIdentifier` of the entity, read by the profile's forms | where the passage it was read from goes |

`eventDetails` of `substrate/time` says by which attestation each is stated. What only a member's word gives is told outside only where no paper attests the event at all, as its kind and day are. A number without a passage isn't told outside. A private or public person is told as "a person": who may be named in a case is for the people rules (`277yj4`), and no number of theirs is given.

One place fills it, `actNamed` of `slice/determinations`, by what the project sees; whoever asks says which passages may go. `actCalled` makes the words.

## What is said

- **All held:** "An award of 2041-05-03 to Acme Paving, concerning Harbour resurfacing (contract 2041-17), at a meeting of the same day".
- **Missing, or not to be told here:** the same words for both: "An award of 2041-05-03 (what it concerned isn't given here)". Said of the kind, the day and what it concerned, without which two acts read alike; another party or larger event is only given.
- **In dispute:** days that papers give otherwise read "of 2041-05-03 to 2041-05-04", as before. Larger events that papers give otherwise are told as none.
- **Two acts still alike:** `alike` names, for the team alone, each other act that the project sees and that holds all that is told, with the details that would part them (`lacks`). `settles` is then false, and never says why.

## How two are compared

`isSameAct` of `found/rule-questions`, pure, for the program and for a stranger's checker. The same only if one register gives both one number; or both settle and all of this holds: one kind that happens once to a thing (`award`, `adoption`, `enactment`, `renewal`, `termination`, `expiry`); one certain day, the same; an office with a number in common; the same things concerned, each by a number in common; no party, larger event or row numbered otherwise in the same scheme. No name, amount, shared document or likeness counts.

## Decided, with the reason

- **`ActNamed` stands in `found/rule-questions`,** not in `slice/case-facts` as first drawn: the checker needs it, and `setBeside` there already leaves "is it one act" to its caller.
- **`Event` stays as it is.** `eventDetails` and `eventsOfDays` stand beside it: a changed `Event` would run nearly every suite again and tell no more.
- **A register's number alone is enough,** though one side doesn't settle: `bcw5xd` says so.
- **A register's entry is keyed by the proceeding's own number** (`slice/follow-readings`). Where the page states none, the entry is left out (`no_identifier`): a key by this copy's id would look like a register's number and be none.
- **A contract's number is held in the space `contract`,** with the forms of the city's purchase orders and the county's contracts as the profiles' `standard_sources` write them.

