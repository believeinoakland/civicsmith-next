# `b5-two`: every answer of the substrate that said less, in silence, once something in a letter went

Stands on [`b5-lastnotes.md`](b5-lastnotes.md) and `b5-slices.md`. Mends `ncxgxxaj9` and `neg6msza3`, for which the call of `registerSentLetters` waits, and `ns2gwprd0`, `nwm90013f`, `n8s85ms61` and `ngdp76rpc`. It began with a walk over every answer of the substrate that rests on something that can go with a letter's old file, and mends all that the walk found there.

## Met

- `substrate/analysis`, `substrate/obligations`: an occurrence that a measured calculation met says that the calculation went with a letter's file, and so does the list of the duty's occurrences; at once, by whatever way the calculation rested on the letter.
- `substrate/datasets`, `substrate/organisations`: an office's staffing says that a roster read in a letter went, and one of another document whose rows were matched by a crosswalk read in a letter. A note is left on each organisation that the rows named, as the matches are taken.
- `substrate/obligations`: a power, and the list of its uses, say that an act by which it was used went.
- `substrate/analysis`: the list of the calculations of a project, or over an input, says that one went.
- `kernel/dimension`, `substrate/traverse`: a walk says once of each letter that something the connections rest on went at a thing it walked on from. Each of the ten owners in the substrate tells its own: entities, ties, time, money, contracts, organisations, obligations, calendar, people, norms; and so does `slice/contradiction`, of two things in tension that it joins no more. An owner that doesn't say what went of its relationships isn't registered. So `followFlow` of `substrate/money` and `overlaps` of `substrate/ties` say it too.
- `substrate/money`: a chain of authority says it of the events the fact concerns, of those that authorize one of the chain, and of what said that they do.
- `substrate/time`: an entity's events, its statements and the timeline say that something which said what happened went; the timeline also of the money facts in its lane.
- `substrate/entities`: who holds a number says that something which said so went, by a mark of the number under a secret.
- `substrate/calendar`: the placings of an instance say that an event placed there went.
- `substrate/norm-binding`, `substrate/obligations`: whom a norm binds says that a commitment went, or the clause of one that stays.
- `substrate/policies`: a provision's discretion says what went of its norm.
- `substrate/judgments`: a citation not verified, though a judgment holds it, says what went of that judgment.

## Owed by others

- `slice/case-checks`: the timeline of a case being prepared tells of an event that stays that something of it went, and says nothing of one that a letter alone attested, which is gone. `eventsRemoved` of `substrate/time` tells it of whom the case is about.

## Decided

- `substrate/analysis`: what went counts for an occurrence only where no member's match governs, since only then is measured evidence read. *Tradeoff:* it is told too where another calculation counts now, or where the one gone was stale, since what it would have counted for is gone.
- `substrate/analysis`: a calculation is told of from the moment the file gives way, also where only another package's row (a payment, an event, a duty) was read in the letter: that package is asked whether its row was. It is asked only where a letter gave way, and till the next pass has noted it. That pass now notes such a row under the letter it was read in alone, and no longer under every letter that went since the last pass. *Tradeoff:* none that a member meets.
- `substrate/datasets`: a roster that went is told on whatever day is asked, and though it was read again from the copy, as every list does, since its days went with it. It is told as of the organisation (`party`), only to whoever saw the roster's project and what matched its rows.
- `substrate/obligations`: what went of a power's uses is told whatever days are asked for. `heldUses` says nothing, since what is made of it is kept.
- `kernel/dimension`, `substrate/traverse`: a walk does say it, once for each letter, and neither where nor which connection. This replaces what [`flb2-p1.md`](flb2-p1.md) decided for a contract's joins: a walk has room for the note now. Each owner tells it by its own list's note, in the caller's sight. It is told of the kinds asked, where the owner knows the kind still. *Tradeoff:* it is told too of a relationship of another kind where nothing says any more which it was (a line, a derived connection, a duty or a power), and whatever day is asked.
- `substrate/traverse`: nothing is told of a thing whose every kind asked is too common to walk, since nothing is listed there.
- `substrate/time`: what went of an entity's events is told on its lists too, and no longer on the letter alone. This replaces what [`flb2-p2.md`](flb2-p2.md) decided. It is told as of the entity (`party`), so of what went as confidential only to whoever could see the document removed. *Tradeoff:* it is told whatever days are asked for, and stays though the copy is read again, since an event that went gives no day.
- `substrate/time`: a timeline source may tell what went of its own items; the money lane does. The slices' lanes hold the team's own acts, which stay.
- `substrate/entities`: a number is known again by a digest under a secret, which leaves in the team's own copy for administrators alone (items 925, 936), and stays once the letter itself is expunged ([`b7-gone.md`](b7-gone.md)). *Tradeoff:* whoever sees the letter, or could see it as it was expunged, and tries a number learns whether one that stood there went; so it is for an edition of a dataset (`edition_mark`).
- `substrate/entities`: it is told whoever is found to hold the number, since one that went may have made the answer undetermined.
- `substrate/calendar`: `placingsOf` tells nothing: it is asked of an item the call sees, and every stage of that is answered; an event that went is refused as unknown, and told on its letter.
- Owed nothing, looked into last: `ranks` of `substrate/law` and `localFact` of `substrate/calendar` read the profiles and members' acts alone; `officesAsHeld` of `substrate/organisations` members' acts; `sourceLinksOf` of `substrate/people` members' word; `factsDue` lists what the deadlines held now count on.

## Must act

- `substrate/obligations` `Obligation`, `readObligation`, `PowerRead`, `powersOf`, `usesOfPower` -> `ui/subjects`: show `usesRemoved` beside how often a power was used, and `removed` beside the list, by `removedSaid`.
- `substrate/obligations` `EvidenceRead`, `OccurrenceEvidence`, `registerOccurrenceEvidence` -> none: `substrate/analysis` alone fills the slot, and is brought into step here.
- `substrate/obligations` * -> none: comments, and `matchRemoved`, which `b5-lastnotes.md` has readers hand on, tells of more.
- `substrate/obligation-forms` * -> none: a comment.
- `substrate/organisations` `RostersRead`, `RosterSource`, `registerRosterSource`, `RosterAnswer` -> none: `substrate/datasets` alone fills the slot, and is brought into step here.
- `substrate/organisations` * -> none: `Staffing.removed` tells of rosters too, in the same place.
- `substrate/datasets` * -> none: `rosterSource` answers what the slot asks.
- `substrate/analysis` `CalculationPage`, `calculationsOf` -> `ui/subjects`: show `removed` where the calculations over a table or a fact are listed, by `removedSaid`.
- `substrate/analysis` * -> none: `occurrenceEvidence` answers what the slot asks; comments.
- `kernel/dimension` `DimensionDeclaration`, `registerDimension`, `ReadMismatch` -> none: whoever has a relationship kind declares `removed`, or is refused; every owner does here, `slice/understanding` and `slice/question-reading` that nothing goes, since a hypothesis and a hunch are members' own and stay.
- `kernel/dimension` * -> none: `relationshipsRemoved` is new.
- `substrate/traverse` `Walked`, `explore`, `walk` -> `ui/find`, `ui/subjects`: show `removed` by `removedSaid`, on Explore connections and beside a person's picture.
- `substrate/traverse` `Walked`, `explore`, `walk` -> none: `substrate/money` and `substrate/ties` hand it on here; `substrate/money-sums` and `substrate/calendar` walk for what they keep, and must hold none.
- `substrate/money` `AuthorityChain`, `authorityChain` -> `ui/subjects`: show `removed` beside the chain, and where no authorizing event is held, by `removedSaid`.
- `substrate/money` * -> none: `followFlow` answers what `Walked` has, and `moneyLane` tells what went of its lane.
- `substrate/ties` `overlaps` -> none: it answers `removed`; no screen shows it yet, and the assistant is told to say it.
- `substrate/time` `Timeline`, `timeline` -> `ui/subjects`, `ui/projects`, `ui/case`: show `removed` with the lanes, by `removedSaid`: on the Timeline, on Proceeding, in the story on Project dashboard and on Case.
- `substrate/time` `eventsFor` -> `ui/subjects`: show `removed` with a person's events, and on the Timeline where events are chosen, by `removedSaid`.
- `substrate/time` `statementsOf` -> none: it answers `removed`; no screen asks it yet, and the assistant is told to say it.
- `substrate/time` `TimelineSource`, `registerTimelineSource` -> none: a source may tell what went, which `substrate/money` alone needs.
- `substrate/time` * -> none: comments.
- `substrate/entities` `entityByIdentifier` -> none: it answers `removed`; whoever asks it takes whom it found alone, and no screen shows it.
- `substrate/entities` `registerEntitiesExpunged` -> none: `app/plane` hands it the randomness here.
- `substrate/entities` * -> none: comments, and two tables more, for administrators alone in the team's own copy.
- `substrate/calendar` `placingsIn` -> none: it answers `removed`; no screen asks it yet, and the assistant is told to say it.
- `substrate/norm-binding` `CommitmentsRead`, `CommitmentsReader`, `registerCommitmentsReader` -> none: `substrate/obligations` alone fills the slot, and is brought into step here.
- `substrate/norm-binding` `WhomItBinds`, `whomItBinds` -> `ui/subjects`: show `commitmentsRemoved` with what contracts commit somebody to, by `removedSaid`.
- `substrate/obligations` `commitmentsReader` -> none: it answers what the slot asks.
- `substrate/policies` `DiscretionRead`, `discretionOf` -> none: nobody outside the package calls it.
- `substrate/judgments` `CitationsJudged`, `checkCitations`, `judgeCitations` -> `ui/subjects`: show `removed` where a judgment's citation reads as not verified, by `removedSaid`.
- `substrate/time` `eventsRemoved`, `EventsAsked` -> `slice/case-checks`: ask it, with `kind: null`, of whom the timeline of a case is about, and tell whoever prepares, as "Owed by others" says; none of it goes into the case.
