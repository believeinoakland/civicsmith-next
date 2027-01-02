# Tying a figure to an event that was recorded later (`ns3xty828`)

**Approved by Arch #43 on 1 January 2027: way 2.** Technical, none of it Bob's words. Built by Port B with unit 5 of [`notices-order.md`](notices-order.md).

Drawn from the code of claude/br-next, 36bc2970. Nothing was run; line counts are judged, not measured.

## What happens today

Ann reads £36,000.00 from `payments-2026.csv`, Paid, in a row that gives 4 September. Nobody has recorded the payment as an event, so the figure says "When it moved: Undetermined". She records it on the Timeline and comes back: nothing has changed. What a figure concerns is written once, as it is recorded (`holdFact`, table `concern`). So she reads the figure in again, naming the event, and withdraws the first, for every payment. A figure written from a bound table can name no event at all.

A duty to pay isn't blocked: it already counts such a payment by its period's first day (`rqr2w3`). What stays undated is the money trail, the timeline and a debt's schedule.

## The ways

1. **The screen reads the figure in again and withdraws the first, in one press.** About 60 lines, no contract. But the new figure has a new id, so trails, payments counted to a contract, matched duties and findings keep naming the withdrawn one. A second member's attestation is lost. A table's figure becomes a member's typing, and since a withdrawn figure doesn't stop its row being written again, one payment can come to stand twice.
2. **A member ties the figure to the event, and can take that back.** One act, about 220 new lines with its screen. The figure keeps its id, source, grade and all that rests on it. A member can name the wrong event; that is taken back.
3. **A period of one day is taken as the day the money moved.** Fewest lines, no act. But it breaks `w1n2k5`: a ledger's day may be the day of booking, so the record would state a day that no source gave for the payment. It does nothing for a month or a year.

**Recommended: 2.** It alone mends the cause without breaking what rests on the figure or saying more than the paper does.

## The act

`tieToEvent`, given `{ fact, event, tied }`; `tied: false` takes the tie back. It asks no reason, as `stateStanding` doesn't, so no words about a hidden paper are kept that could be read later.

- **Who:** any member who sees both. Never the assistant or the machine.
- **What holds:** the latest act for each figure and event; all are kept, with who and when. An event named at recording can be taken back too.
- **Which day counts:** the event tied last comes first in `concerns`. Readers already take the first dated event, so they need no new rule.
- **What is told:** `readFact` lists the ties whose event the call sees, as that member's act, never as what the source says.
- **Which figures:** any, since a contract's amount whose award is recorded later has the same gap (`4f0xx6`).

It refuses by codes that exist: `arguments_malformed`, `not_a_member`, `fact_unknown`, `fact_withdrawn`, `event_unknown` (also where the call can't see it) and `act_standing` (it stands so already).

## What could go wrong

- **Hidden papers.** Whoever can't see the event isn't told of the tie, and reads the figure as before. The reader that says what is left behind when a paper is limited (`factsResting`) must count ties. If the event later gets an open paper, everyone reads the tie and who made it, as with an event named at recording.
- **An event withdrawn.** If the event tied last is withdrawn, the payment has no day, and doesn't fall back to an older one (`concernsWithdrawn`). Tying another dates it again.
- **Duties.** A tie can turn "met" into "met late", or the reverse. Where a duty runs only for amounts within limits, it can start or stop it. That is right, and the hourly pass takes it up.
- **Two readings of one payment,** tied to two events, no longer show as "may be one payment". What members said of them stands.
- **Signed cases.** A published edition isn't touched, and I found no place where a case tells a figure's event. A duty that reads otherwise is recorded as any change of it, and reaches findings through the existing feed.
- **A team's copy.** The ties are a new exported table and travel. An older copy has none. The open-standards export shows the event through `concerns`, but not who tied it.

## The full contract

`substrate/money/contract.ts` has 99,988 bytes of 100,000; this needs about 1,300. Move **`authorityChain`** with its two types (2,153 bytes) to `substrate/money-sums` (52,347). It only reads, `ui/subjects` alone calls it, and money-sums already depends on money, time and traverse. The op keeps its name. To mind: what it tells of removed events must come from `factsWent`, since `concerns` leaves out an event that is gone. `followFlow` (1,164) can follow when room is next needed.

## What changes

| Package | Change | Lines |
|---|---|---|
| `substrate/money` | Table `event_tie` and the act; one function each for "what a figure concerns" and "which figures concern these", in place of direct reads of `concern`; ties in `factsChangedAfter` (`did: "tied"`) and `moneyMoved`. | 150; 130 out |
| `substrate/money-sums` | Takes `authorityChain`, its cases and the assistant's use of it. | 130 in |
| `slice/projects` | On `tied`, amounts are read again as on a withdrawal, since the figure no longer names an event taken back. | 5 |
| `ui/subjects` | The act on the figure's page. | 60 |
| `edge/words` | New words; the two sentences that say to read the figure in again go; the chain's codes move. | 20 |

Cases for the act: about 120 lines. `substrate/time` and `substrate/obligations`, both full too, don't change.

## What members see

On the figure's page, where the day is missing:

> **When it moved:** Undetermined, because no event you can see says when. Its period is one day: 4 September 2026.
> **The event in which it moved:** [events of who paid, who was paid and what it is about] **[Tie it to this event]**
> Record when it moved, on the Timeline

The list is the one the form for reading a figure has now; for a figure that names nobody, the member first chooses whose events. Once tied: "4 September 2026, Payment. Tied by Ann, 3 January", with **Take this back**.

Each payment then takes two acts, record the event and tie it. A table of 200 payments still takes them 200 times.

## Canon entries

- `w1n2k5`, `j63jg6`: a member may tie a figure to an event recorded later; the act is kept and can be taken back.
- `ctghwy`: under "Record when it moved", the event is then tied from the figure's page, with who tied it.
- `1h5dck`, `fhgtbq`, `bh5774`: the chain's read is implemented by `substrate/money-sums`.
- `s9p9w3`: unchanged. The day is held against the event's own passage, as now.

This closes `ns3xty828`, and with its screen what is left of 1-5 of `nsexq9g6s`.
