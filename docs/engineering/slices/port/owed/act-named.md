# Unit `act-named`: a case says exactly which act it speaks of

Item [1157](../../../../harvest/rulings/1157.md) (Bob's words, and what is only read); canon `s4een1`, `bcw5xd`, `jehzrp`, `cg6zej`. Cut in two. **A** is all beneath and beside the case, and is half built (below, "Where it stands"). **B** is what the case takes of it and prints, once the branches on the case's packages have landed; it stands before a first case is published.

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

One place fills it and makes the words, `actNamed` of `slice/determinations`, by what the project sees; whoever asks says which passages may go. It takes the place of `actCalled`, which knew kind and day alone.

## What is said

- **All held:** "An award of 2041-05-03 to Acme Paving, concerning Harbour resurfacing (number 2041-17), at a meeting of the same day".
- **Missing, or not to be told here:** the same words for both: "An award of 2041-05-03 (what it concerned isn't given here)". Said of the kind, the day and what it concerned, without which two acts read alike; another party or larger event is only given.
- **In dispute:** days that papers give otherwise read "of 2041-05-03 to 2041-05-04", as before. Larger events that papers give otherwise are told as none.
- **Two acts still alike:** `alike` names, for the team alone, each other act that the project sees and that holds all that is told; `lacks`, each detail that isn't told, which could part them; `mayBeMore`, that not all were looked through. `settles` is then false, and never says why.

## How two are compared

`isSameAct` of `found/rule-questions`, pure, for the program and for a stranger's checker. The same only if one register gives both one number; or both settle and all of this holds: one kind that happens once to a thing (`award`, `adoption`, `enactment`, `renewal`, `termination`, `expiry`); one certain day, the same; an office with a number in common; the same things concerned, each by a number in common; no party, larger event or row numbered otherwise in the same scheme. No name, amount, shared document or likeness counts.

## Decided, with the reason

- **`ActNamed` stands in `found/rule-questions`,** not in `slice/case-facts` as first drawn: the checker needs it, and `setBeside` there already leaves "is it one act" to its caller.
- **`Event` stays as it is.** `eventDetails` and `eventsOfDays` stand beside it: a changed `Event` would run nearly every suite again and tell no more.
- **A register's number alone is enough,** though one side doesn't settle: `bcw5xd` says so.
- **A register's entry keeps its key** (`ns5wn875m`). The key holds this copy's id of the proceeding, and must: courts add letters to a docket's number, and a key made of the number would then write every entry anew. `actNamed` tells the entry under the proceeding's published number instead, and not at all where none is held; the copy's own id never leaves.
- **A contract's number is held in the space `contract`,** with the forms of the city's purchase orders and the county's contracts as the profiles' `standard_sources` write them.

## Where it stands (29 December 2026)

**Built:** the space `contract` (`found/jurisdictions`); `eventDetails` and `eventsOfDays` (`substrate/time`); `ActNamed`, `isSameAct`, `fitsToo` (`found/rule-questions`); `actNamed`, and a page's statement of a norm by the call's own sight (`slice/determinations`); a case's `what` (`slice/success-records`) and a letter's statement (`slice/filings`) by it. A letter's statement now also withholds a kind or a day that only a paper which can't go gives, which it told before, and goes with the documents that its details were read in.

**Tested:** `isSameAct`, `fitsToo`, the words, `eventDetails`, `eventsOfDays`. **Not tested:** what `actNamed` tells of a held record (a paper that can't go, a hidden project, a person, a proceeding's entry, two larger events, `alike`), and the letter (`slice/filings`, whose suite hasn't run on this). `found/rule-questions` and `slice/determinations` passed whole. Of `slice/success-records` all passed but three cases that held the old words; these are mended and not run since. `substrate/time` and `found/jurisdictions` passed, and then two comments of `substrate/time`'s contract were shortened. That contract stands 4 bytes over 100,000: shorten it before the check.

**Left of A, in this order**

1. Tests of `actNamed` over a held record, and of a letter on two awards of one evening. `slice/filings` first run: tests that hold the old words.
2. `slice/import-keeping`: hands out what an edition held states of each act and rule: the list with its digest, the part, the outcome, the findings it rests on, and the act as `ActNamed`, which doesn't settle until a case carries one (B).
3. `slice/action-keeping`: `RuleInCases.in` gets the arm `accepted`, by a slot that `app/plane` fills from `slice/import` (acceptances in force) and 2; `caseStating` gives it where `isSameAct` says so and the list's digest and part are the same, after the team's own. `slice/action`, `slice/filings` (`statedBy`; an accepted case is seen by every member, so not `onHeld`) and `slice/action-dates` follow, with `ui/action`'s words for it.
4. The screens: `eventNamed` of `ui/matter` (`things.ts`) and of `ui/subjects` (`standard.ts`, `calculation-draw.ts`) name an event by its kind alone.

**B, the case's packages**

1. `slice/case-document`: `act.named: ActNamed`. `actTold` of `slice/success-records` has it already from `actNamed` and drops it. `tool/case-checker` asks `isSameAct` and works the words out again: for that `actCalled` of `slice/determinations/src/called.ts`, which is pure, moves down to `slice/case-facts`.
2. `slice/case-checks`: `act_not_told_apart`, before signing, where a case states an outcome and `alike` isn't empty or `mayBeMore`: it names the other acts and the details of `lacks`. `ui/case` shows it, with the ways on: a document that gives the detail; merging the two events; taking the act out.
3. A case's `what` is longer already, with names of things and parties in it: the case's checks of names and accusing words read it as a member's text, as before.

**To judge:** a person who is another party, or what an act concerned, is told as "a person" outside the team. A contract whose terms are held as an instrument, but which has no number as an entity, is told by its name alone.
