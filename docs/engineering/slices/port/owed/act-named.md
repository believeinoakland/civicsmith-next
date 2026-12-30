# Unit `act-named`: a case says exactly which act it speaks of

Item [1157](../../../../harvest/rulings/1157.md) (Bob's words, and what is only read); canon `s4een1`, `bcw5xd`, `jehzrp`, `cg6zej`. Built in two halves: **A**, all beneath and beside the case (pull request 1264), and **B**, what the case takes of it and prints.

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

`eventDetails` of `substrate/time` says by which attestation each is stated. What only a member's word gives is told outside only where no paper attests the event at all, as its kind and day are. A number without a passage isn't told outside. A private or public person is told as "a person": who may be named in a case is for the people rules (`277yj4`), and no number of theirs is given. The same goes for a thing or a party in whose name a person's stands whom the project's registry knows ("Loan to Jo Marsh's kiosk"): it is told by its number alone, or as missing. A person whom the registry doesn't hold isn't found so.

One place fills it and makes the words, `actNamed` of `slice/determinations`, by what the project sees; whoever asks says which passages may go. The words are made by `actCalled` of `slice/case-facts`, of the data alone, so that whoever reads a case can make them again.

## What is said

- **All held:** "An award of 2041-05-03 to Acme Paving, concerning Harbour resurfacing (number 2041-17), at a meeting of the same day".
- **Missing, or not to be told here:** the same words for both: "An award of 2041-05-03 (what it concerned isn't given here)". Said of the kind, the day and what it concerned, without which two acts read alike; another party or larger event is only given.
- **In dispute:** days that papers give otherwise read "of 2041-05-03 to 2041-05-04", as before. Larger events that papers give otherwise are told as none.
- **Two acts still alike:** `alike` names, for the team alone, each other act that the project sees and that holds all that is told; `lacks`, each detail that isn't told, which could part them; `mayBeMore`, that not all were looked through. An act that its papers put within several larger events holds each of them, and "a person" fits only another act that has one there. Days are told and compared in the zone of the outcome, that of its list's place, though the team is in another. `settles` is then false, and never says why. It is true only of an act that another case could be known by without a register's number: an award, a renewal, a termination or an expiry on one day, of an office with a published number, each thing numbered and a contract among them. Of any other it settles nothing, and true or false would only tell a reader whether the team holds something that it doesn't tell.

## How two are compared

`isSameAct` of `found/rule-questions`, pure, for the program and for a stranger's checker. The same only if the offices judged have a number in common, since one vote may be judged of two; and one register gives both one number, or both settle and all of this holds: one kind that happens once to a contract (`award`, `renewal`, `termination`, `expiry`); one certain day, the same; the same things concerned, each by a number in common, a contract among them, since many are awarded in an evening out of one fund; no party, larger event or row numbered otherwise in the same scheme. No name, amount, shared document or likeness counts. An adoption is the same by a register's number alone: several ordinances that amend one, such as a city's salary ordinance, are adopted in one evening, and what an event concerns doesn't say whether it was adopted or amended.

What this leaves out: an act of an office of which neither or only one team holds a published number, by a register's row either, and few but the city's bodies have one; and an act of which one team recorded a thing more than the other, or a contract without its number.

## Decided, with the reason

- **`ActNamed` stands in `found/rule-questions`,** not in `slice/case-facts` as first drawn: the checker needs it, and `setBeside` there already leaves "is it one act" to its caller.
- **`Event` stays as it is.** `eventDetails` and `eventsOfDays` stand beside it: a changed `Event` would run nearly every suite again and tell no more.
- **A register's number alone is enough,** though one side doesn't settle: `bcw5xd` says so.
- **A register's entry keeps its key** (`ns5wn875m`). The key holds this copy's id of the proceeding, and must: courts add letters to a docket's number, and a key made of the number would then write every entry anew. `actNamed` tells the entry under the proceeding's published number instead, and not at all where none is held; the copy's own id never leaves. Whose number it is goes with it as data, since a kind of register (`docket`) names no court and two courts give one number.
- **A contract's number is held in the space `contract`,** with the forms of the city's purchase orders and the county's contracts as the profiles' `standard_sources` write them.

## How another team's case serves

`caseStating` of `slice/action-keeping` gives the team's own published case first, then its own held one, then another team's. That one is given only where `isSameAct` says that the act is the same, by all that the team's own record holds of it (sight outside the team doesn't matter to a comparison that is shown to nobody), and the outcome is by the same published list, by its digest, on the same part.

`slice/import` (`outcomesAccepted`) says which outcomes count: of the newest edition that this team knows of, held here and not withdrawn; each finding that the outcome rests on accepted, the acceptance in force; and none of another edition's beneath it, which no acceptance of this one covers. A withdrawal that a publisher's page only lists, unsigned, moves nothing, as everywhere.

A letter and an action that stand by such a case name that team, the case, the edition and the stake it declares (`hy2tqr`): `another_teams_case` of `DisclosureHeld`, and in a letter's file the lines `another_team`, one for each finding.

## Where it stands

**Built:** all of A. The space `contract` (`found/jurisdictions`); `eventDetails`, `eventsOfDays` (`substrate/time`); `ActNamed`, `isSameAct`, `fitsToo` (`found/rule-questions`); `actNamed` (`slice/determinations`), and by it a page's statement, a case's `what` (`slice/success-records`) and a letter's statement (`slice/filings`), which also withholds a kind or a day that only a paper which can't go gives, and goes with the documents that its details were read in; `outcomesInHand` (`slice/import-keeping`); the accepted case, as above. A thing whose name accuses somebody and that has no number is told as missing: before, it read "a person".

`eventNamed` of `ui/matter` (`src/things.ts`) tells an event by its kind, what it concerned with its numbers, the other parties and the larger event, the day beside it; and where the act is chosen from an office's events, `whichEvent` tells them apart by names, with the numbers of what two of one kind and day concerned.

`eventSaid` of `ui/subjects` (`src/timeline-page.ts`), by which all of that package's pages tell an event, says the same: an event read by its id brings the names, the numbers and the larger event with it (`askEvent` of `src/parts.ts`, for the first twenty of an answer; the rest by kind and day), and one in a list the names, with the numbers of what two of one kind and day concerned.

**B, the case (30 December 2026)**

1. **The data and the words.** `act.named` stands beside `act.what` in a case (`CaseAct` of `slice/case-document`), and `actCalled` moved down to `slice/case-facts`. It goes by the data and nothing else. So the data now has a day only where the words have it: before, a doubtful day, and a larger event's hour by another zone, stood in the data though the words said that no day is given. A larger event is told by its day in the zone of the outcome. Whole months and years are written as such.
2. **More than three things.** The words name three of a part and count the rest. The page of a case, the published page and a review copy's file name these beside them (`thingsUnnamed`).
3. **The checker** makes the words again (`act_words_differ`), and tells which acts of two cases are one (`sameActs`; in the program `--other <case document>`), naming the office that each case gives. An act that either case calls otherwise than its details make is taken for none, since the other case isn't checked. A number that is only a part of one in the thing's name is told beside it, so that the data can't give another than the words show. *What is left to the reader:* the page tells no number of the office and not whose a number is; a file that gives another office's number under its own name is believed only as far as the team whose case it is. The specification says both, so that somebody else's checker can.
4. **Another team's case** gives the act as its text has it (`outcomesInHand`), and so serves for a letter. Which outcomes count is asked of `slice/import` (`outcomesAccepted`), where it moved from `app/plane`, so that a test can go from a case file brought in and accepted to the letter that stands by it (`slice/filings`, `imported.cases.ts`).
5. **Before signing** (`slice/case-checks`): where a case states an outcome of an act and what it says of that act fits another that the project sees, or not all could be looked through, the case waits (`act_told_apart`), and its owners are told which details are missing, which acts it would fit too, and the ways on. Of an act without an outcome they are told, and nothing waits (`act_fits_another`).
6. **A prepared case is void** once what the record gives of an act changes, or what the case tells of it comes to fit another act of the record, or no more does. Another act that a detail told tells apart changes nothing. The case is asked by its own text (`acts` of `movedAfter`), and keeps in which zone each of its acts was told and which fitted another as it was prepared.
7. **In a review copy** an act is told by its office alone where any detail of it, a contract's number or the larger event's day among them, was read in a document that wasn't public and that nobody has looked through.

**Judged by the session:** outside the team a person who is another party, or whom an act concerned, is told as "a person", without a number. Who may be named in a case is for the people rules (`277yj4`), and an act told so never settles that it is another case's. A contract whose terms are held as an instrument, but which has no number as an entity, is told by its name alone.

## Must act

<<<<<<< HEAD
- `found/rule-questions` `ActNamed`, `ThingNamed`, `fitsToo` -> none: `settles` promises less; `isSameAct` compares as before.
=======
- `found/rule-questions` `ActNamed`, `ThingNamed`, `fitsToo` -> none: `settles` promises less; `isSameAct` compares as before; a person told as one fits only another held so, and `slice/determinations`, which alone asks `fitsToo`, holds them so.
>>>>>>> origin/claude/ui-action
- `slice/determinations` `ActTold`, `actNamed` -> none: the same but for the days in the data (1) and when `settles` is true; all users are in step.
- `slice/determinations` `actHeld` -> none: new, used by `slice/success-records`.
- `slice/case-document` `CaseDetermination` -> none: every package that makes or reads one is in step.
- `slice/import-keeping` `OutcomeInHand` -> none: `slice/import` hands it on.
- `slice/import` `outcomesAccepted` -> none: new, used by `app/plane`.
- `tool/case-checker` * -> none: a new difference and option, with their words.
- `slice/case-check-forms` `Wanted`, `CaseWant`, `CaseNotice`, `CHECKED` -> none: `slice/case-checks`, `ui/case` and `edge/words` are in step.
- `slice/case-checks` `DeterminationsForCases` -> none: `slice/success-records` gives `acts`, and is asked by them whether they moved.
