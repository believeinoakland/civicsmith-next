# The blind reading of time-paper.md (item 1400, substrate/time)
Read at cd66d4802c with the builder's work of about 22:20 UTC beside it. Nothing was run or changed. My own lists were made before I opened the paper. Paths are under packages/substrate/time/ unless named. "Bo" withdrew all that he saw of A; a hidden paper holds it; Ann joins it with B, of which he sees a paper. **(P)**: Port's package. Where this page and the paper differ, this page governs.

**Verdict: READY TO BUILD with findings 1 to 5 taken in.** The idea holds (to him A is an event apart). But as drawn it mends the reads that go through `eventOf` and leaves ten others, it takes from Bo what anybody else who reads B is told, and the "Not mended" half has a cheap mend after all. Flaw 2 is right as drawn. Leaving 3 and 4 is right, for a better reason than the paper's.

## Findings, each with its mend

**1. Weight 5. "Without that side's ids" hides from Bo what he ought to be told of B: leave out its papers, not its ids.**
Cara knows A alone, by the hidden paper. After the joining she matches it to a duty: obligations writes that under A's key (`keyWritten`, substrate/obligations src/event-keys.ts:212), since A is what she knows. Dan, who never saw A, hears of it, because `eventIdsSeen(B)` gives him A with `since` = the joining (`rowsFor`, :117). By the paper's row for `idsSeenBy`, Bo gets no A there. So B's duty reads "Overdue" to Bo and "met" to Dan: untrue of a government, and only to who withdrew something.
*Mend:* in `idsSeenBy`, asked for any id but one apart, leave out of `held` the attestations of a side that is apart, and nothing else. A then comes with `since` = the joining, just as to Dan. `ownIdsOf`, `knownAs`, `aliases` and `knownBy` come out as the paper wants, since each asks for what was known **before** any joining. Asked for an id apart: that side's ids and papers alone, as the paper has it.

**2. Weight 5. "Not mended: A is the one that is kept" has a cheap mend: the same filter, for the kept side too.**
*How likely:* as likely as the mended half. The screen keeps the page's own event, so it turns on which of two pages Ann stands on. *How bad:* worse than the paper says. The page of a determination of A shows B's day and actors under a judgment of A, and every list names Bo's event B as "A" (`named(A)` is A, as he knew it always). That is the very harm that the notice tells of.
*Mend, no function more:* a side is apart whichever of the two it was. If each paper that the call saw once of the **kept** one, as it was then, had been withdrawn or was gone before the joining, these too are left out of `held`. Then:
- `ownIdsOf` is {B}: B goes out as B, and comes in as the one that stands (`meant`, packages/app/plane src/event-names.ts). Right in every list.
- `knownBy(A, before the joining)` is none. So what was kept by A before is withheld by every package that took up 1395 (`seesEvent` in determinations: no act, day, actor or norm is shown). Nothing of B stands under A any more.

*What stays, weight 2, to be a notice and a sentence of the ruling:* the withdrawn act then reads "withheld" and not "withdrawn", Bo's own determination of it too, until he brings A back; and an old link to A opens B. No read given "A" can tell the two apart.
*Here `eventFor`, `withdrawnSeen` and `bringEventBack` stay as they are for the kept one:* else Bo could never bring A back (withdrawn-around.cases.ts:82 holds that).
*The paper's other way,* `mergeEvents` choosing the other id, stays turned down: agreed.

**3. Weight 5. Ten more ways by which A's id answers B.** `seenStanding` and `eventFor` aren't the only doors: these ask `standing` themselves, and then see B's papers.
| Where | What Bo gets by A's id after the joining |
|---|---|
| handle.ts `eventListed`, `eventDetails`, `eventOffs` | B. Calendar reads the placing of A so (src/placed.ts:22), as do case-checks, question-reading (gone.ts:70) and determinations (acting.ts:408) |
| event-reads.ts: `whoWasSentRun` (:400), `relationsOfEventsRun` (:159), `eventsOver` (:517) | who was sent B; B's relations; B's timeline |
| removed.ts: `askedRead` (:145), `atRemoved` (:275) | what went of B |
| neighbours.ts:131 | what concerns B |
| team-time.ts `eventIn`, and with it `withdrawn` | the team's A is B, so "was withdrawn" is false (calendar `isOpen`) |
| `eventForActRun` (event-reads.ts:379) | an old act's number that was A's answers B: before, `null` |

*Mend:* one function beside `standing`: the event that an id stands for **to a call**, `null` for an id apart. These places, `eventFor` and `seenStanding` take it; `standing` itself stays for what is so. `askedRead` and `atRemoved`, asked for an id apart, read that side's attestations. `eventForAct`, and the acts' numbers in B's `aliases`, leave out an alias that the apart side brought (`PIECE`, `what = 'alias'`, `event` = the one absorbed). Some 20 lines.
*In team-time:* `seenOrGoneOf` judges by the caller's sight, and `OpenToTeam` by what is open to all. So "saw once" there goes by `withdrawnSeen(open, …)` and by papers that are limited to nobody; else what one caller is told differs from another's.

**4. Weight 5. Asked for B, A's withdrawn papers are told as B's.** The paper narrows A to its side, and not B to its own. `withdrawnSeen(B)` holds A's, so to Bo:
- `eventPutRight(B)` says that B had been withdrawn, by him, with A's papers;
- `eventWithdrawn(B, beside)` gives them: `withdrawnSince` (success-records src/over.ts:44) and `addressed` (determinations src/items.ts:79) take its day and its author as B's;
- `eventsBefore(entity)` says that **B** concerned whomever A's papers name (`eachBefore`, put-right.ts: one `null` for the whole);
- `bringEventBack(B)` brings A back, where it was `event_unknown` before; `bringEventBack(A)` brings back whatever was withdrawn of B too. The paper doesn't name withdrawn.ts.

*Mend:* `withdrawnSeen` takes the id asked for: for one apart its side's rows, for any other what is left without every apart **absorbed** side. `eachBefore` goes over the standing one, and then over each apart side by `thenOf`. `bringEventBackRun` asks by the id given. Some 12 lines.
*Old case:* withdrawn-around.cases.ts:145 brings A back by the id of the one kept. It stays true only as its clock stands still between the withdrawal and the joining (see 5). Leave it, and hold the other in the new file.

**5. Weight 3. "Before the joining" has to be told exactly.**
- *Withdrawn:* `withdrawn_at` strictly before the joining's `made_at`. `stoodAt` counts a joining of the same instant as there already, so with "at or before" `thenOf` would answer B's id for A. New cases move the clock between the two.
- *Gone:* `wentBefore` alone doesn't tell it. It goes by files, so a document expunged whole needs `expungedAt` of kernel/record, at or before the joining. A file that gave way: after the attestation was made and not after the joining, so `wentBefore(one, made_at) && !wentBefore(one, joined)`, or the instant itself.
- *No instant told* (purged, or deleted with its history kept): not apart, as today. Nobody calls `purge`.

**6. Weight 3. A relation's change is told to Bo.** `isEventSeen` (relation-feed.ts) says yes as soon as he sees something of the event that stands. A joining tells every relation of both anew (`borne`, event-acts.ts), so a letter's "reverses A" reaches him at that moment. Before, `withdrawn_at` held it back.
*Mend, 4 lines:* where the end was of an apart side (`PIECE`, `what = 'relation'`, `event` = the absorbed), judge by that side's `withdrawn_at`, as for one of which he sees nothing.

**What can't be closed, and the ruling has to say:** a letter about A that Bo reads still (it concerns A, or reverses it) reads as about B once they are one: `concernsSeen` and the relation itself give the id that stands, and he sees B. Dan is told the same. To hide it from Bo alone would leave B unreversed to him, which weighs more. So a member who remembers what the letter said can work the joining out. Likewise a list asked "about B" goes by the whole record's id (success-records `listRun`, determinations' lines), so it may hold Bo's own record of A, named A. That is one flaw notice to Port, weight 3, due before the screen: to compare by `eventKnownAs` of both for the call.

**Does `apartOf` itself tell of anything? No.** Each answer about A is the one of before the joining, its refusals too, and the door leaves it: `meant(A)` is A since `eventOf` refuses, `told(A)` is A. It is asked only where something was joined, and the time that takes differs for who knows both as well.
**Does it hide from everybody, or from who ought to be told? Not with finding 1.** It goes by the call. The whole record's sight saw the hidden paper as the two were joined, so nothing is ever apart to it, nor to whoever joined them. "Withdrawn" is then told to just those to whom it was told before: what they could see was withdrawn, which is so. A case goes by its project's own sight, so its owners read of A what they read before, and no published statement of a government changes by the joining. Once A is brought back, it ends for all who see that paper.

**Does it agree with who is told and who may part? Yes,** with the paper's `sawAny`, which I agree with: whoever isn't told of a joining can't part it, and whoever made it saw a paper of each that counted, so they always can. It holds for both sides, which finding 2 needs. `isParting` follows by itself.
**With the 40 places that go by the id that stands? Yes.** They turn A into B by the whole record's sight and ask by B; what is kept by A is judged beside it by `knownBy(A)`. What is matched to B is told of B.

**Something smaller and as true?** To change `eventWithdrawn` alone is smaller and wrong: nearly all its users ask `eventOf` first. To leave papers out of `held` and `withdrawnSeen` is smaller than the paper's six rows and does more: it is what findings 1, 2 and 4 come to.

## Flaw 2: agreed, with these answers
- **Put off to a later day that is known.** Recorded as `rescheduled` with the new day held, it orders by that day (`isPutOff` is false): right. Recorded as `postponed` with a later day added, it is undetermined, as in everything else that is dated by an event. Undetermined is true there, if it says little. Canon 0sqc31 reads "until its new date is held, whatever its status says", and `isPutOff` (events.ts:680) holds it off always. That is older, is not `sequence`'s, and is to be settled for all readers at once or not at all: **not in this landing**; one line to Arch.
- **Scheduled:** orders by the planned day, as today. Right: that is what its papers say, and the status stands on the event. To make each such event undetermined would empty the op, since most are never told to have been held.
- **What breach-effects then says of a government: firmer.** A later act whose day wasn't found can't be linked as a cure by its date (`order_untold`), so the breach stands as not cured. It isn't untrue, as the refusal says that it can't be told that the act came after; and the member has a way that they haven't today: to state the order, which `relateEvents` refuses now as `order_settled`. **So the change in `relateEventsNow` is no extra: without it a true cure couldn't be linked at all.** A cure linked already stands (`followedNot`). For acts canceled or put off nothing changes by their dates: `isBefore` goes by `eventDateHeld`, which gives none already.
- **One thing for Port, a flaw notice, weight 3:** `isBefore` (breach-effects src/cures.ts:57) still goes by a day that wasn't found. If that day lies before the breach, it refuses the order that a member stated, and ends a cure that stands, so a government reads as not having cured by a day that no paper gives. Mend there: no order by such a day. It can read it by `eventListed` and `isDayUnfound`, so time's contract needs nothing for it.
- **`precedes` beside a canceled event answers the order as cited.** By tfvt4k that is right, and 0sqc31 says "until a member says otherwise". Kept.
- *"ui/subjects: the page reads the same"* is nearly so: of two on one day told by the hour, one of them canceled, it now says undetermined. Right, no line there.
- *Every reader of an order:* the op has the three that the paper names. Besides, `statedOrder` leaves out what wasn't found already, `placedInOrder` only places, with status and doubt beside, and `isPutOff` and day-moves.ts compare days of one event. None to be mended.
- *Contract:* the paper's sentence, agreed.

## Flaws 3 and 4: leave them, agreed
Item 1417's words on "all known changes of that contract at once" are the session's reading, and its reason is that a changed contract costs its users work.
- **ngmcxzp3d, second part,** changes no contract, so that order doesn't reach it. Nobody in any src/ calls `purge` (looked for).
- **ntp0jstd3** does add a code, so by the letter it belongs in. But no package calls `splitEvent` (looked for): its only users would be edge/words and time's own cases. Put in now it opens edge/words, which 1399 holds, and turns two to seven old cases. Later it opens the same one package. Nothing is saved.

Arch is to say yes to that departure from the letter, in the ruling: "left out though its contract is open, since no package uses the act". The notice gets the paper's sentence. "Nobody reaches it" is a little too much: the op answers any member who calls it past the screens.
First part of ngmcxzp3d: closed by `isParting`, agreed. With finding 5's `joiningOf`, a member who isn't told of a joining can split all that they see of one side; to them they are papers of one event, as the comment there says already.

## The three ends left open
1. *What success-records, case-checks and breach-effects keep by an A that is gone* ("to be looked for after 1399"). Where A was absorbed: as the paper says, they ask by B, so the one line in `seesEvent` (P) and its like stay due. Where A was kept: nothing is due, by finding 2. They name it only by `knownBy` and `eventKnownAs`, so no id leaks meanwhile; what is left is a fact of B under A. One notice, due before the screen.
2. *`inText` of `hiddenEvent`* (test/workers/sight.cases.ts:65). It is `null`: that world registers no day reader, and without one `daysInText` (src/dated-facts.ts:95) answers `null`. Only grade-read and in-text register one. So the case holds, "before" and "after" both.
3. *The old cases that split off the first paper.* They matter only if flaw 3 is built. Left.

And the one of ends-read.md, `foundBy`: **it isn't noted anew.** understanding takes `since` of `overdueNow`, which is worked out at each read from the moment that the due day passed (obligations src/overdue-now.ts:165), and not from the recorded transitions. A joining changes it only where it moves the day itself. So the digest's key alone opens that item again, and the mend drawn there is enough.

## The paper's own decisions
| | |
|---|---|
| A is an event apart, in time alone | agreed, by papers left out and not ids (1), for both sides (2) |
| `eventOf` refuses an id apart | agreed, with the ten others (3) |
| `joiningOf`: what went before doesn't count as seen | agreed, with 5 |
| Row reader: an id apart by its own side's papers | agreed |
| Question 1: leave the kept half | **overruled** (2); what is left of it is a notice |
| Question 2: leave 3 and 4 | agreed, said in the ruling |
| Order undetermined, no word beside | agreed |
| Contract at `eventWithdrawn` and `NotJoined` | agreed. Add: "Where the one kept is that one, what was kept by its id before is withheld instead." |

**Size:** flaw 1 is some 80 lines of code and not 40, and some 100 of cases; flaw 2 as the paper says. The contract has 95,769 bytes with the builder's lines, and some 700 come to it: it fits.
**New cases beside the paper's:** Cara's match after the joining, told to Bo and Dan alike (1); A kept: B is named B, what was kept by A before is nobody's (2); `eventListed`, `eventForAct` and the team's reading by A's id (3); `eventPutRight(B)`, `eventsBefore` and both ways of bringing back (4).
**Order:** after the builder's `ownIdsOf`, in one hand. That one goes by `seen` and `joiningOf`, so it needs no change for this.

**Not followed:** whom a cascade is told to when a day moves by the joining (`movedSince`, moved.ts), for a reader whose papers of one side had been withdrawn; by its comment it goes by what counted then.
**Not looked at:** every screen that holds an id of a withdrawn event.
