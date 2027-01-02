# Each member knows a joined event by their own id, and what norms and money tell with a figure or a vote (item 1418)

Two pieces land together, since the second rests on the first: the first half of item 1400 (events that were joined), and B1 (norms and money). Beside them, two flaws of `substrate/time`, whose contract is open for the first, and one small mend of `app/plane`.

### What changes for a member
**Events that were joined.** No screen joins events yet, so this is what a screen will find in place.
- An event is named to each member, and to the assistant, by the id by which they knew it, in every answer of Civicsmith's. A file that is handed out, an export and a team's copy name the id that stands, as ruled; and an id within a sentence that somebody, or an AI, wrote stays as it was written. Before, answers named the id that stands, which told whoever knew only the other that the two had been joined.
- An event that was withdrawn for somebody, or whose papers went, before it was joined to another stays its own event to them: nothing of it is told as the other's: not what an office said of it, what was paid at it, nor that a duty was met by it. Where its id is the one given up, it reads by that as it did then. Where its id is the one kept, that opens the other from then on, on whose page its withdrawal is told, and the number of an old act that it had. A duty that it had met stays "undetermined", and a stage in which it stood isn't overdue for that, with no word of which event it was.
- That two events were parted again is told to who had read them as one. Before, whoever read one of them alone was told of it, and so of the other.
- A frozen table that shows an office's words, or names an event, is shown after a joining or a parting only to who knew that event.

**Norms and laws**
- "Response time 12 minutes: the limit of 8 was missed" was told of an office though its paper said 18. The limit typed for a target is now looked for in the passage cited for it, once, and the assistant is told to call one that wasn't found its declarer's word. No page says it yet, and a calculation held against such a limit still says "missed" without it: both come with B2.
- Where a later vote had reversed or amended a law and was then withdrawn as recorded by mistake, "in force" says so to whoever could see it, naming the event and when it was withdrawn: the assistant tells it now, the pages with B2. Before the withdrawal the same read said "undetermined", and nothing told why it no longer does.

**Money**
- A figure read from another tells what was found of the one at the end of its chain, however many lie between. Beyond 32 it told no doubt.
- Each amount that a contract's side or a debt's schedule waits between says whether the words cited have it: "£90,000" and "£9,000" stood side by side with no word that the first isn't in its paper. The assistant tells it; no page shows such a choice yet.
- What a detector noticed is shown only to who sees what told its payments apart. Two payments to one payee, tied to two events of a project that Bo isn't in, were "noticed" for him.
- A detector runs anew once events were joined, parted, split, withdrawn or brought back: one payment read twice went on being counted twice until some figure moved.

**Which of two events came first**
- "Before" and "after" were told by a day that the words cited were found not to give, and by the day of a meeting that was canceled or put off. Such a day orders nothing now: the answer is "undetermined", and a member may state the order with a source, which was refused before as settled by the dates.
- So a later act whose day wasn't found cures a breach only once a member has stated that order. Before, it was taken by a day that no paper gives.

**What must not be done.** "Overdue" stood beside a prohibition for good once its day had passed, as if an office were late with what it must not do. It reads "Undetermined" now, with why.

**The assistant** takes no request to say whether two records are of one person. Nobody could make one yet.

`substrate/norm-forms` is new: what a norm says, 29 types, beneath `substrate/norms`, which passes them on; word for word, but that `Norm` has `targetInText` besides. No user changes a line.

### Rulings
**An event is told by the id by which each member knew it**

1. **An event is named to whoever asks from outside, member or assistant, by the id by which they knew it, in every answer of an op (ruling 2 has the one exception), and taken from them by it.** Packages speak among themselves by the id that stands; `app/plane` turns the one into the other at its door (src/event-names.ts). *Tradeoff:* two members may have two addresses for one event (each opens for both), and every call from outside is admitted twice, once for these names (a few indexed reads).
2. **What is an event's id is told by its form, in any text without a blank, however long.** A text with a blank is somebody's words and stays. *Tradeoff:* a note that is nothing but an id is rewritten too, and leads to the same event.
3. **The caller is admitted for the names before the request is served, never after:** what they are answered was made in that sight, and no act that was done is answered as refused. *Tradeoff:* a call that names no event pays for it too. Admitting only once an answer names one would refuse an act that stands, and would name the other id to who lost sight of the event meanwhile.
4. **Of a joining that a member is told of, they have one id for each side:** the one they knew there before any joining, else the one that side had as the two were joined. They part the two by it, also where theirs had been joined to a hidden event before. Of several beneath one event, it is told by the first that came to it. *Tradeoff:* "the last joined first", as the papers had it, would read more simply, but then a later joining couldn't be parted by the id that was answered.
5. **`aliases` of an event that an op answers leaves out the id it is told by, and `unreached` names an event once.** *Tradeoff:* the same event's list differs from one reader to the next, so that two answers can't be held against each other by it.
6. **A table of acts rests also on the event that its cell names.** After a parting it is withheld from whoever never knew that one, its maker too, without a word why, and a calculation over it likewise. *Tradeoff:* they freeze it anew; the other way, cells by the maker's id, would make two colleagues' tables differ.
7. **What a table shows of an office's words rests on a way by which its event was known as they were said** (`statementKnownBy`). *Tradeoff:* whoever came to know the event by a paper added later doesn't see that table, and freezes their own.
8. **An AI is asked about an office's act by the id that its run knows, and about one act once.** A proposal on an act is kept by the id that its maker knows, and is taken up with an edit by either. *Tradeoff:* a request kept from before names the id that stands still.

**An event that was withdrawn for somebody before it was joined**

9. **To who saw nothing of an event any more as it was joined to another, because all that they had seen of it was withdrawn or gone before, the two are two still.** By its own id it reads, and is refused, as before the joining, in every read and act of `substrate/time`; nothing of it is told as the other's. It ends once they, or anybody who could, bring it back. *Tradeoff:* a letter about the first that they read still is read as about the other (`7tkt9r` before `8vc2p7`, as item 1399 has it), and by what it says they may work the joining out.
10. **Where the one kept is the one withdrawn, its id is the other's from then on:** the other goes by its own id to them, and what was kept by the first's before is withheld. *Tradeoff:* it is withheld, and no longer told as withdrawn, until it is brought back, but for what rulings 44 and 45 keep; an old link to it, and an old act's number that it had, open the other; what was withdrawn is told on the other's page, since else nobody could bring it back. The other way round, what was kept by the withdrawn one's own id is told of the other only from the joining on (ruling 40).
11. **That half of ruling 10 holds only where they read something of the one joined in as the two were joined.** Else nothing changes for them. *Tradeoff:* two cases to tell apart, where the paper had one; by that one, a joining to a hidden event, with an open paper added later, would have withheld what they kept, and so told of the joining.
12. **"Before the joining" is told by instants:** withdrawn strictly before, gone at it or before. *Tradeoff:* where the record tells no instant (a purge), the event isn't apart.
13. **What was withdrawn or gone before a joining doesn't count as having been seen "as they were joined":** whoever had no more than that isn't told of it and can't part it. *Tradeoff:* they have to ask somebody who can; whoever joined the two always can.
14. **What the whole team is told goes by what was open to all, never by who asks.** *Tradeoff:* a member who knew more by a limited paper, since purged, is told no more there than the others.
15. **`eventsUndone` tells a package which events that had reversed or amended another count no more,** to just whom `eventPutRight` would tell it as what had undone the event. **`eventsMoved` is a text** that is another after a joining, a parting, a split, a withdrawal or a bringing back; it tells no event. *Tradeoff:* whoever rests on the second works some things out anew for nothing.
16. **Flaws ntp0jstd3 and the second half of ngmcxzp3d stay open,** though the contract was opened. *Tradeoff:* it is opened once more for them, when a package uses the act.

**What the norms tell**

17. **The core holds a target's limit against its passage; the layer only names which part is the target.** A layer's check answers at once and can't wait for a text. *Tradeoff:* the core knows the shape of a target, which it owned already.
18. **What was found is kept with the part of the detail it belongs to, and nowhere else,** so that it is withheld, and goes at an expunging, by the same test as the target. *Tradeoff:* a norm declared before has no such word; it reads as never asked, and its limit stands as it did.
19. **It is asked after every refusal but two, and again where the paper was revised meanwhile.** A norm taken as superseding another, or limited to a project, can still be refused as it is written. *Tradeoff:* a reading for nothing then, and one more in the rare case of a revision.
20. **One judge for all figures:** the limit's reader is the amount's half of the reader for money and calculations. So a percentage is never told as found, and a unit isn't judged. *Tradeoff:* "8 hours" has the figure of "8 minutes".
21. **A limit that the paper may state in another unit is told as not known, never as missing:** "1 hour" of 60 minutes, "6:30" of 6.5, "3 months" of 90 days, "9 of 10" of 90%. It holds of every figure typed with a unit, in a calculation too. *Tradeoff:* a wrong limit that is by chance 5, 7, 12, 24, 30, 52, 60, 365 or 3,600 times a counted number there reads as not known, and so may one of 100 or more beside a number in words.
22. **`InForceAnswer` itself doesn't tell of a withdrawn vote; the op alone does, and `undoneOn` for whoever hands an answer on.** Packages above keep and compare that answer, and a word about the vote is no part of the judgment. *Tradeoff:* each of them stays silent until it asks.
23. **A withdrawn vote is told only as far as it bears on what was asked:** one that had reversed the override of section 9 isn't told of section 5, nor of the whole. It is found by the walk, and judged on its day by the rule, by which a standing vote makes the answer undetermined. *Tradeoff:* one that had also enacted the next version may be told too, and one that bore on another version that competes. The answer doesn't say which version it bore on, and the contract and the assistant's instructions say so.
24. **`undoneOn` takes events too,** not only a norm, for the vote by which a body adopted a standard, which is no norm's. *Tradeoff:* one form more in the contract.
25. **`bindsAt` tells it, `binds` doesn't,** since determinations and checks above keep what `binds` answers. *Tradeoff:* whoever asks `binds` learns nothing of such a vote.
26. **A reading of a provision tells apart what bore on the provision (`undone`) and on its exceptions and definitions (`relatedUndone`),** as it does for what was removed. *Tradeoff:* two fields where one would hold all.

**What money tells**

27. **Money's contract is shortened (99,841 bytes to 99,032), not split.** Two of its sentences were untrue and say now what the code does. *Tradeoff:* the next large addition has to split it first.
28. **The chain from a figure to the one that it was read from is followed by one query without a bound.** *Tradeoff:* none seen; a circle in a store put back ends it with "undetermined".
29. **A detector's run keeps with each result what its facts concerned, and the read asks it in the reader's own sight.** The run's view isn't narrowed, since one result serves every reader. *Tradeoff:* a member who sees all the payments and not one of their events sees no result, even where the event changed nothing. Of a detector that measures a share of a whole population, one such event in the same period hides every result of that part from them.
30. **Payments of the same payee, contract or set that the run left out count too,** where they might be one with those it took but for what they concern. Which these are goes by kind, phase, currency and period alone. *Tradeoff:* some results are withheld that gave nothing away.
31. **What is withheld there is said nowhere,** not in the count of undetermined ones either, and its place to read on from is refused as one never made. *Tradeoff:* somebody who works the rule out by hand over what they see can notice that a result is missing; not what is hidden.
32. **A result held before this is shown to nobody until the detector's next run,** which ruling 34 brings on by itself. *Tradeoff:* none today: no page defines or measures a detector.
33. **What waits since nobody said "one or two" stays ids alone,** and **an amount that isn't in its words can be chosen all the same:** a member decides, and is told. *Tradeoff:* whoever shows such ids asks the label of each, which has the doubt.
34. **A detector runs anew after a move of any event,** whether or not a figure concerns it. To ask after the events of every figure at each arming would slow everyday work (`rw0sg1`). *Tradeoff:* some runs change nothing.

**Two people's records**

35. **The assistant takes the first two kinds of work of `substrate/organisations`, a person and a line, and not the third, the match of two records** (`m3dd1t`). The kind itself stays declared, and its proposals may be made by a member. *Tradeoff:* a request of that kind, should a package ever make one, waits for a member, and nothing tells them that no AI will take it.

**When an event was known, and what puts two in order**

36. **`knownByEach` answers the attestations that `knownBy` lists, for the same call, id and instant, each with its documents and the instant at which it was withdrawn** (`null` where it wasn't, or was brought back). `knownBy` is that list without the instants, so the two can't come apart; both take `as` alike (ruling 40). It isn't a field in `by` of `eventIdsSeen`, as the notice proposed: that is empty for an event of one paper, and isn't picked by an instant, so that each user would have to do both again. *Tradeoff:* one more read in the contract, some 800 bytes.
37. **The instant is told once the paper is removed too,** to whoever `knownBy` lists that paper for: not by whom, nor why, and nothing to whom it lists none for. While the paper stood, `eventWithdrawn` told the same people all three, and it stays as it was. *Tradeoff:* two reads tell of a withdrawal, and the one for packages tells it longer.
38. **Two events aren't ordered by a day that the words cited for it were found not to give, unless another paper gives it** (`s9p9w3`), **nor by that of an event canceled or put off** (`0sqc31`). A standing "precedes" answers then, as cited (`tfvt4k`). *Tradeoff:* the answer doesn't say which of these left it open.
39. **`relateEvents` goes by the same days,** so a member may state the order where it was refused as settled. *Tradeoff:* a cure is refused by its dates alone (`order_untold`) until a member states the order, where it was taken before; and where the day that wasn't found lies before the breach, it is refused after that too, as until now, until `slice/breach-effects` goes by the same days (n1xy9wm8w).

**What was kept of an event that was withdrawn for somebody, once it is joined**

40. **Whoever gathers what was kept by all the ids of an event asks `knownBy` with the event that it is told as (`as`).** Where one of these ids is another event's to the call still (ruling 9), what was kept by it before the joining is told of that one alone, and what was kept since is of both. What an office said (`substrate/office-acts`), what a figure concerns (`substrate/money`) and what measured a duty (`substrate/analysis`) go by it. Asking instead whether the kept id still opens the event would need no contract, but would hide what was kept by that id since the joining, which everybody else reads. *Tradeoff:* who gathers and forgets `as` tells too much, and nothing in the type says so; and what is kept since by the withdrawn one's id reads, by that id, as of a withdrawn event to who withdrew it.
41. **A parting is told to who saw something of each of the two that counted as they were joined, and to nobody else,** in the cascade (`eventMovesSeen`) and by `eventPutRight`; to who reads their event as withdrawn, only one from before the withdrawal. *Tradeoff:* whoever saw one side alone isn't told that an event of theirs was joined and parted, though to them nothing changed by it.

**The day that a reader found in a paper**

42. **`daysStated` takes, optionally, the day that a reader found in each paper's text, and counts it as one more date that the text gives,** judged by the one rule for those held: where it differs from one held of the same standing, no day is told. Nobody hands it on yet; `app/plane` does with `n69k9gkve`. *Tradeoff:* a right date of a member's can go unsaid because a reader misread.
43. **A held date that is stale, or that its passage wasn't found to give, doesn't stand against a found day,** so that a paper is told by the same day whether or not somebody cited it; and a found day of a kind by which no paper is told is passed over. *Tradeoff:* a day is told though a doubtful date beside it says otherwise, and a policy whose only found day is the one on which it takes effect stays without one.

**What met a duty, once its event was withdrawn for somebody and another was joined into it**

44. **`eventLost` of `substrate/time` says whether what was kept by an event's id is of one that the call knew and saw nothing of any more as another, which it reads, was joined into it: "withdrawn" or "gone".** Ruling 10 withheld it, so that a duty which that event had met turned from "undetermined" to "overdue" for who had withdrawn the event: untrue, of a government, and a sign of the joining. Now the duty stays "undetermined" (`event_withdrawn`), and so does one paid at such an event. The match itself isn't told, since its event's id names the other to them now. *Tradeoff:* who made the match, and why, goes from their sight with the joining, and they can't take it back; they can match another event, which corrects it. The contract of time has 99,627 of 100,000 bytes, so its next addition has to split it.
45. **A stage of a progression that such an event stood in is "undetermined" still, and the scan raises nothing for it.** *Tradeoff:* they may place another event there, where the stage counted as full before.
46. **What goes by an event that was lost to the call so stays, and can't be told, with no day and no event named:** a norm's bound reads "not stated" with `withdrawn`, a repeal or an override is there without its event, and so are an adoption and a reliance. In force reads "undetermined", by the norm alone (`noVersionDecides`), since "end not stated" is read elsewhere as a law that began and stands. A duty under it is undetermined, never overdue. *Tradeoff:* a page shows such an adoption or repeal without saying at what.
47. **A calculation that rests on such an event stays, and says of no duty that it was met; a frozen table stays too, but where one of its rows is that event.** That id names the other event to them since, and a table's key is the hash of its rows, so no row can be shown with its event left out. *Tradeoff:* such a table, and a calculation that counts it, are withheld.
48. **An office's line bounded by such an event stays, with that bound not stated.** *Tradeoff:* who held the office reads "its end isn't stated" where it read "can't be told"; neither names a holder.

**A prohibition**

49. **A prohibition is never owed, met, late or overdue (`nbgpdm772`).** What set it off, with its day, is told still, and it reads "Undetermined, because it says what must not be done, and nothing here shows whether that was kept to" (`kept_untold`), by whatever day, match or calculation; or that nothing is owed any more, as of a duty. It is in no list of what is overdue, is no live deadline, and nothing is noticed of it; a plan isn't told that it was kept. Of a duty and of a power nothing changes. *Tradeoff:* a prohibition that a calculation shows was kept isn't called met; and a change to "overdue" recorded before stays in the record, with "undetermined" recorded after it. Giving no time at all, as a power, would have taken from it the reasons an office gave and the tables of its acts.

### Not built
- A screen on which events are joined.
- A frozen table of acts one of whose rows is an event that was withdrawn for somebody is withheld from them once another was joined into it, and so is a calculation that counts that table. A duty that it measured can then still read "overdue" to them, where it read "undetermined" (raised on `eventLost`; before a screen joins events). A proposal, or a part of a norm's detail, that names such an event is withheld too.
- A finding that was decided reads "more found since" once an event behind it was joined, though nothing was found (raised on `slice/understanding`).
- Events of one day are listed in the order of the ids that stand, which aren't always those told (raised on `substrate/time`).
- Nobody is told where it couldn't be told whether a passage has a target's limit (raised on `substrate/norms`).
- `eventWithdrawn` tells nothing of an event whose withdrawn paper was then expunged or gave way: a member reads it as never held. Packages alone learn when it was withdrawn (ruling 36), to judge by, and show it to nobody.
- A timeline asks for the order of neighbors alone whose days may leave it open. So it still lists an event at a day that wasn't found, or of a meeting put off, and doesn't offer there to state the order; the form that links two events does.
- A target's metric and period are a member's words too, and nobody holds them against the passage; `s9p9w3` covers them by its letter.
- What is recorded of a withdrawn event after it was joined, by who knows that one alone, reads to who withdrew it as of a withdrawn event, and to others as of the one (raised on `knownBy` once this landing's notices are closed, so that it doesn't close with them).
- A link withdrawn alone (the "reverses" recorded by mistake, the vote standing) is told by no read.
- Words for a payment's side that are kept inside the team still tell two payments apart for the assistant in what a detector noticed.

### Notices closed
Fifteen: nv8yn4h1j, nn53yvfg3, nd1payden, nw5v4k0g4 (events); nmmpxp948 (events: the half that is `substrate/time`'s; `slice/determinations`' is under `p80hn5` below); nd472nkfm, nqpvcpgcg, n47q82fds, nz1gv0k33 (norms); nrkkjfmbe, nwwkcj1y7, nqabjj78k, nt210x3x5 (money); nh4hxj49x (the match of two people's records); nbgpdm772 (a prohibition).

Partly met here, and open still: nkxdyawpv until B2 (`substrate/analysis`); nqc1my2ee until B2 (`substrate/analysis`, `substrate/obligations`), for which `normEvents` tells packages by which ids a norm, a relation or an override keeps its events, and when that was recorded; nkzcjq4c2 until B2, nvfsxd2z9 until B3 (`ui/find`). nn913fa1k (nobody can ask for such work) waits as Arch decided. nc33tqa2x stays open: a postponed event whose new day is held gives no day until a status other than that is stated. Its mend is over the bound that Arch set, and a smaller one would tell duties as overdue by days that nobody gave as new.

### Tests run that weren't needed
Two tests and three type runs in the first part of the events, all by faults in the writer's own made-up data or a missing import; two tests in the norms; three type runs in the third part of the events.

### For the folds (item 1408)
One entry has a sentence that is now untrue, and five may gain one.

- **`8vc2p7`**, hidden and absent. The sentence "(Not built yet: the Timeline itself names an event that was joined to another by the id that stands.)" goes: every answer of an op names it by the id that the reader knew, but for an id within a sentence that somebody, or an AI, wrote. To "So it is with a table or a calculation made since, where it goes by what was matched to a duty or linked to a power, by an office's line," add "by what was said of an office's act, by the event that one of its rows names,". To add behind it: "To whoever saw nothing of an event any more as it was joined to another, since all that they had seen of it was withdrawn or gone before, the two are two still: it reads to them by its own id as it did, until it is brought back. Where that id is the one kept, it opens the other to them from then on: what was kept by it before is withheld, and what goes by it, a duty that it had met, a law that ended at it, an adoption or a calculation, can't be told." *Not done of it:* files handed out, an export and a team's copy name the id that stands, as ruled. *Owes:* `substrate/datasets` and `substrate/analysis` (a duty measured by a table one of whose rows is an event so lost: raised on `eventLost`, b33-raised/lost-rests.md); `slice/determinations` (`seesEvent` asks the id kept too: n7pnp0178; and the event in what it asks an AI to compare); `slice/success-records` and `slice/determinations` (a list asked for by an event compares by `eventKnownAs`: n2a95kbv7); `slice/success-records` (`eventIs` asks `knownBy` too, for the event kept that was the one withdrawn: nym3gzt75); `slice/norm-answers` (`wasTold`: nxm5d7z1r; and `knewPair` asks `knownBy` without `as`, so that what was laid for a withdrawn event is told of the one it was joined to: to be raised, b33-raised/knew-pair.md). All of it before a screen joins events, and nobody meets any of it before.
- **`hwv8dh`**, two joined events are parted again (rulings 4, 13, 41). To "To anybody who sees nothing of one of the two, no joining is told" add: ", nor to who had seen something of it once, where all of that was withdrawn or gone before the two were joined". To add behind "under its own id": "A member parts them by the id that they knew on each side." *Not done of it:* no screen offers it. *Owes:* none.
- **`s9p9w3`**, held against its text. Built now of the limit of a rule's target, asked once as the rule is declared, and of each amount that a contract's side waits between. To its first paragraph's list add "the limit of a target in a rule". And `sequence` goes by no such day now: after "it puts no documents in order" add ", and tells of no two events which came first". *Not done of it:* a target's metric and period; what Find lists, as its text says; a timeline still lists an event at such a day. *Owes:* `substrate/analysis` counts a limit that wasn't found as it counts a typed figure (B2); `ui/find` says it of a figure found (B3); `slice/breach-effects` orders a cure by such a day still (n1xy9wm8w).
- **`v51cs6`**, `substrate/norm-forms`. Built as it says. To add: "It says of a norm's target whether the passage cited for its limit has that figure, as the text was read when the norm was declared, or that this can't be told." *Owes:* none.

The others that this landing changes something of, each without a change of text:
- **`c8rw4e`**, a wrong match is corrected forward, with notice: cited now for a withdrawn vote. *Owes:* `substrate/obligations` and `ui/subjects` say it of a duty (B2).
- **`0sqc31`**, nothing is owed for a meeting that did not happen: its "dates nothing" holds of the order of two events now. Its text promises more than is built: beside it belongs "(Not built yet: once a postponed event's new date is held, it dates nothing still until a status other than postponed is stated.)" (nc33tqa2x). *Owes:* none besides.
- **`tfvt4k`** and **`rbda4a`**, a stated order where the dates leave it open: built as they say, the dates being those of ruling 38. *Owes:* none.
- **`gkb9v6`**, a detector's result only to who sees every input: built for what its facts concern too. Its text promises more than is built: beside it belongs "(Not built yet: words for a payment's side that are kept inside the team still tell two payments apart for the assistant.)" *Owes:* `substrate/money-sums`, before a page defines, measures or shows a detector.
- **`3xddsj`**, periodic work: a detector follows the events too. *Owes:* none.
- **`2hwcny`** and **`dk2vmd`**, one payment or two, and the sources that differ: built as they say. *Owes:* none.
- **`xcrk91`**, `substrate/norms`, and **`5qbxm3`**: their texts say it already; the comments of two contracts were behind the second. *Owes:* none.
- **`m3dd1t`**, people, roles and lines alone are proposed: kept now by what the assistant takes. *Not done of it:* the op by which an AI proposes a person or a line has a match among its forms still, though no work asks for one. *Owes:* none.
- **`p80hn5`**, a fact follows its document: what is told of a joined event goes by the papers by which it was known, and what was kept of one of two that are two still to the reader, by that one's alone. *Owes:* `slice/determinations`, before a screen joins events: `wentAt` takes of each paper that `knownByEach` lists the earlier of its withdrawal and its removal, and of these the last (nmmpxp948).
- **`tkkqcg`**, the states of an occurrence. To add: "One of a prohibition is undetermined, or discharged, and never any other." *Not done of it:* nothing. *Owes:* `ui/matter` offers a phase that waits until a prohibition is met or overdue, which never comes.

### Old cases changed
- slice/understanding overdue: of a prohibition past its day nothing is told, where an item without what is owed was. A new case: `prohibition` (substrate/obligations). No other old case derives a time of a prohibition.
- substrate/time known-by: an alias that is the event itself is no longer named. substrate/datasets event-joined: the table after a parting.
- app/plane names and edge/words `TOLD_AS`: one package more. app/plane tools: one case more, of the two kinds of work.
- The made-up world of substrate/law reads what took a vote back, as the team's own start does; that of substrate/money-sums takes a reader of figures, and a day held as another member.
- No old case asks for an order by such a day; those that do ask for one were read.
- None for rulings 40, 41, 44 and 45; the new cases are `lost` (substrate/time), `met-lost` (substrate/obligations) and `placed-lost` (substrate/calendar). The case of `substrate/analysis` on a duty's evidence once its event was joined was walked and holds; of the packages above `substrate/time`, a search found no case that asks who is told of a parting.
- Every other old case that joins, parts or withdraws events, in all packages that are due, was held by reading against what joined events tell now: none is made untrue.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emx3MQYzRVYUWQzNnZ
