A figure is tied to an event that was recorded after it, by a member's act that can be taken back

A member reads a payment in before anybody recorded it as an event, and until now had to read it in again and withdraw the first. Now they tie it to the event from the figure's page (`tieToEvent`, `tie_money_to_event`). The figure keeps its id, source, grade and all that rests on it. Every act is kept, with who and when; the latest on a figure and an event governs. Meets `ns3xty828`, and with its screen what is left of points 1 to 5 of `nsexq9g6s`.

A figure kept by an event that was joined into another is read by the one that stands. Until now whoever saw only the other event was told of the figure's tie and its day, the figure was not found by the event that stands, so what was committed or paid lost it, and two sources of one payment, one naming each event, were both counted.

Also: `authorityChain` with its two types, run, model use and cases goes from `substrate/money` to `substrate/money-sums` (money's contract: 99,988 bytes before, 99,618 after).

## Rulings
1. Tying a figure to an event puts that event first, also where the figure names it already; it is refused (`act_standing`) only where it is first for whoever ties. *Tradeoff:* whoever can't see a later tie is refused, and nobody tells them more. They read the day of the event that they named all the same.
2. Where the event that would date a figure was withdrawn, every read says that the day isn't known, the timeline's lane and the screen too, though an older event has one. *Tradeoff:* a figure tied first to the right event, then to a wrong one that was withdrawn, has no day until somebody ties the right one again.
3. Of ties, the last word on each event is told, and not each act. *Tradeoff:* who tied it first is kept, and shown nowhere.
4. On the screen an event that is put off or canceled gives no day, and a later one never stands in for it, as money's lane has it already.
5. Arch #43, 1 January 2027: an AI that reads a figure is told: "`ties` are what members said of the events it belongs to, never what the source says; where dayWithdrawn is given, no event tells its day: say that the day isn't known, and not why."
6. To a member the page does say why: "because an event that this figure was tied to was withdrawn", only where they could see that event (`dayWithdrawn` is of the call's sight). Else the page would say that no event tells the day, beside an older one that gives one. *Tradeoff:* the paper had no such sentence; it is this unit's.
7. The event that dates a figure already isn't offered to tie it to, since that is refused.
8. Of an event under two ids, one joined into the other, `ties` tells the last act by which the figure stands to it as it does (`tiesOf`): one said of each before they were joined could say the opposite. *Tradeoff:* the other act isn't shown.
9. Any tie moves an amount that a project follows in that currency (`slice/projects`), as any withdrawal does, since a figure parted from an event names it no more.
10. An event joined into another is told once, by the id that stands, and only to whoever knew the joined one when the figure was kept by it (`knownBy` of substrate/time); this goes for what a figure concerns, its ties, its day, what is found or counted by an event, what is told of a removal, and a refusal. *Tradeoff:* whoever first saw the joined event by a paper added after the joining reads nothing of what was kept by it before.
11. That a tie was taken back is told to those alone who were told of the tie. *Tradeoff:* a member may see an act in the feed's effect (an amount read anew) and no act that explains it.
12. What a member writes, a figure's event or a tie, is kept by the id by which they knew the event, so that it is theirs still once the two are parted. *Tradeoff:* a figure may be kept by two ids of one event, and reads as one.
13. Two figures that name two events joined into one may be one payment: a sum that holds both waits until a member says so, and never adds them up. *Tradeoff:* a sum that stood before the joining waits after it.
14. Beneath a withdrawn figure the page no longer says to record an event and tie the figure to it, since a withdrawn figure can't be tied.

Who may: a member in their own session who sees both; never the assistant or the machine. A figure from a table may be tied too. Whoever can't see the event reads the figure as before, and is refused as if nothing were tied.

## Notices met
`ns3xty828`.

## Old cases changed
- `substrate/money` flows.cases.ts: the four cases of the chain went to `substrate/money-sums` test/workers/authority.cases.ts as they stood; resting.cases.ts: the chain's part of one case went there as a case of its own.
- `substrate/money` tying.cases.ts: what it shares with the new joined.cases.ts stands in test/workers/ties.ts; no case changed.
- `ui/subjects`: `undone: []` in the made-up answers of `eventPutRight` (four files), as substrate/time has it since the joint; `ties: []` in the made-up answers of `readFact` (five files). Four sentences are reworded, their keys kept.

## For the folds
- `w1n2k5`, `j63jg6` ("a member may tie a figure to an event recorded after it; the act is kept and can be taken back"): packages/substrate/money/src/tying.ts (`tieToEventRun`), facts.ts (`concernsOf`, `concernsTold`), contract.ts (`tieToEvent`, `EventTie`). It does NOT ask for a reason, does NOT let the assistant propose a tie, does NOT check that the event is a payment or concerns whom the figure names, does NOT tie many figures at once, and a tie to an event withdrawn since can't be taken back (`event_unknown`) till the event is brought back.
- `ctghwy` ("the event is then tied from the figure's page, which says who tied it"): packages/ui/subjects/src/money-tying.ts. It does NOT show earlier acts, and offers the events of whom the figure names alone (of one that names nobody, of whom the member chooses), as many as one page of them holds.
- `1h5dck`, `fhgtbq`, `bh5774`: packages/substrate/money-sums/src/authority.ts. Nothing of what it answers changed.
- Joined events: packages/substrate/money/src/facts.ts (`eventTold`, the one place; `concernsKept`, `factsNamedTo`), together.ts (`concernsWithdrawn`), removed.ts (`datesRemoved`), find.ts (an event is found by every id the call knew). It does NOT read a pattern or a project's amount anew because two events were joined: `moneyMoved` and the feed tell what was done to figures alone, so each is read anew when a figure next moves.
- The open-standards export shows the event through `concerns`, and does NOT say who tied it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5en3Cer3S7AAxNCyXrW
