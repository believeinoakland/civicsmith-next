A figure is tied to an event that was recorded after it, by a member's act that can be taken back

A member reads a payment in before anybody recorded it as an event, and until now had to read it in again and withdraw the first. Now they tie it to the event from the figure's page (`tieToEvent`, `tie_money_to_event`). The figure keeps its id, source, grade and all that rests on it. Every act is kept, with who and when; the latest on a figure and an event governs. Meets `ns3xty828`, and with its screen what is left of points 1 to 5 of `nsexq9g6s`.

Also: `authorityChain` with its two types, run, model use and cases goes from `substrate/money` to `substrate/money-sums` (money's contract: 99,988 bytes before, 99,595 after).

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

Who may: a member in their own session who sees both; never the assistant or the machine. A figure from a table may be tied too. Whoever can't see the event reads the figure as before, and is refused as if nothing were tied.

## Notices met
`ns3xty828`.

## Old cases changed
- `substrate/money` flows.cases.ts: the four cases of the chain went to `substrate/money-sums` test/workers/authority.cases.ts as they stood; resting.cases.ts: the chain's part of one case went there as a case of its own.
- `ui/subjects`: `ties: []` in the made-up answers of `readFact` (five files). Four sentences are reworded, their keys kept.

## For the folds
- `w1n2k5`, `j63jg6` ("a member may tie a figure to an event recorded after it; the act is kept and can be taken back"): packages/substrate/money/src/tying.ts (`tieToEventRun`), facts.ts (`concernsOf`, `concernsTold`), contract.ts (`tieToEvent`, `EventTie`). It does NOT ask for a reason, does NOT let the assistant propose a tie, does NOT check that the event is a payment or concerns whom the figure names, does NOT tie many figures at once, and a tie to an event withdrawn since can't be taken back (`event_unknown`) till the event is brought back.
- `ctghwy` ("the event is then tied from the figure's page, which says who tied it"): packages/ui/subjects/src/money-tying.ts. It does NOT show earlier acts, and offers the events of whom the figure names alone (of one that names nobody, of whom the member chooses), as many as one page of them holds.
- `1h5dck`, `fhgtbq`, `bh5774`: packages/substrate/money-sums/src/authority.ts. Nothing of what it answers changed.
- The open-standards export shows the event through `concerns`, and does NOT say who tied it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eo5CjfpWZeyZy99WDQ
