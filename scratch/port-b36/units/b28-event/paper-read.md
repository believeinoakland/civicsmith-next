# ns3xty828, read against the code of 1 January (c51a3fa82, /home/user/sm-b28-joint). This file governs over paper.md.

**READY TO BUILD**, with the changes below. Nothing was run; bytes of the contract were measured, lines are judged. M = packages/substrate/money, S = packages/substrate/money-sums, U = packages/ui/subjects.

## 1. What is untrue or missing in the paper

| # | Weighs | Finding | What is built |
|---|---|---|---|
| 1 | **yes** | "Readers already take the first dated event, so they need no new rule", and after a withdrawal "the payment has no day and doesn't fall back". Two readers do fall back to an older event: the timeline's lane (`dateOf` and its call, M/src/handle.ts:154 and 191-199) and the screen (`moved`, U/src/money-figures.ts:92). Neither asks `concernsWithdrawn`. Today a figure has one event as a rule, so it is rare; with ties it is the ordinary course of a mistake put right: tied to the wrong B, then to C, C withdrawn, and the page gives B's day. That would state an untrue day | `MoneyFact.dayWithdrawn` (section 3), worked out once in M/src/facts.ts, read by the lane, by U and by nobody else. `dueOf` (S/src/contract-money.ts:208) and `factDate` (obligations/src/occurrences.ts:542) keep `concernsWithdrawn` and are right |
| 2 | **yes** | `moved` of U also passes over an event that is put off, and takes a later one; money's rule is that no other stands in (`dateOf`, `dueOf`, `0sqc31`) | `moved`: the first event of `concerns` whose `when` isn't `null` governs; put off or canceled, none does. An earlier one still waited for or unread gives no day yet (`movedUntold`) |
| 3 | **yes** | `act_standing` as "it stands so already" locks a member out. The figure names A; somebody ties it to B by mistake; whoever ties A again is refused, since A stands, and A can't come first but by being taken back and tied anew | Tying is refused only where the event is already the FIRST of the figure's events for the caller, one withdrawn for the caller counting as an event. Judged by the caller's sight alone: else the refusal, or its absence, tells of a hidden event |
| 4 | yes | Events can now be joined into one another (`mergeEvents`, `partEvents`, on the screen since sm-b27-twice). A figure may hold X, and the page name K, into which X was joined. Compared as text, X and K would both stand on one figure, and "take back" of K would do nothing | The act compares events by what `eventOf` answers (`event.value.id`), and writes the id that the figure already holds for that event, or else `event.value.id`. Taking back writes a row for every held id that answers as that event |
| 5 | yes | Four sentences say to read a figure in again for want of an event, not two: `screen.money.moved-helps`, `screen.money.moved-day` (figure-screens.ts:21), `screen.money.authority-no-event` and `screen.money.untied-to-count` | All four are reworded, keys kept (section 6) |
| 6 | no | The chain's move: "its codes move" is right (`depth` `fanout` `hub` `nodes`, `At<Money.AuthorityChain, "chains.cut">`, edge/words/src/words/codes/substrate-money.ts:63 and 123-126). Missing: U draws them by `codeWord("money", cut)` (money-figures.ts, in `authority`) | To codes/substrate-money-sums.ts, and `codeWord("money-sums", cut)` |
| 7 | no | `nextPosition` (M/src/feed.ts:23) takes the last position from `fact` alone; a tie in the same millisecond would be given a position twice | It takes the ties' last position in too |
| 8 | no | A position in the feed, and a member's tie, don't need a `seq` beside it | `position INTEGER PRIMARY KEY` orders both |
| 9 | no | `chainRemoved` uses `datesRemoved`, which is internal. `factsWent(money, ctx, { together: [fact] })` answers the same for one fact that the call sees (`togetherRemoved`, M/src/removed.ts:147), a withdrawn one too | as the paper says; checked |
| 10 | no | What an AI is told changes: `read_money_fact` answers `ties` and `dayWithdrawn`. Without a word on them it may give the day as the source's | One sentence in M/src/model-uses.ts (section 4). See "For Arch" |

Agreed as the paper has it: way 2; no reason asked; any member who sees both, never the assistant; every act kept; the latest for each figure and event governs; an event named at recording can be taken back; any figure, whatever its kind; the tie follows the sight of its event; no change in `substrate/time` and `substrate/obligations` (looked up: `factDate`, `transitions.ts:160-170` and `condition-read.ts:66` all go through the contract's reads and take the order from `concerns`).

**Not built, with the reason.** A tie to an event withdrawn since can't be taken back: the caller is told `event_unknown`. Tying the right event dates the figure again, and the event can be brought back on the Timeline first.

## 2. Every direct read of the table `concern`

All in M/src; no other package names the table. SQL can't be nested in SQL here (`kernel/store` `sql` takes tables and values only), so the second function answers ids.

| Place | What it asks | Becomes |
|---|---|---|
| facts.ts:236 `concernsOf` | the targets of a fact | **the one holder**: standing ties first, the latest first, then the targets of `concern` in `write_order` of which no tie-row speaks |
| handle.ts:166 `laneRows` | facts of a target | `factsNamed` |
| together.ts:66 `standingFactsOn` | facts of targets | `factsNamed`, bound as a JSON list |
| together.ts:85 `factsWent`, `concerning` | the same | the same |
| resting.ts:236 `factsConcerning` | the same | the same |
| resting.ts:173 `factsResting`, the facts of events that go | the same | the same, over `events` |
| resting.ts:168 `factsResting`, every event concerned | all event targets | `UNION SELECT event FROM event_tie`: one taken back does no harm, since `Outside.named` judges each fact by `concernsOf` |
| reads.ts:161 `factsNaming` | facts of an ENTITY | **unchanged**: `moneyOf` takes an id that `entityOf` answers, and ties are to events alone |
| judge.ts:552 `holdFact` | writes | unchanged |
| readings.ts:27, tables.ts:80 and 221 | declares | the new table stands beside it |

Readers through `concernsOf` and `concernsSeen`, which need no change: flows.ts:113 (moves to S), figures.ts:370, find.ts:134, resting.ts:89, removed.ts:171 and 182, together.ts:160, facts.ts:289, handle.ts:191.

```ts
/** The standing or withdrawn facts that concern any of these: what a member said last of a fact and an event goes before
 *  what the fact was recorded with. Few at any time, since no fact written from a table names anything here. */
export const factsNamed = (state: MoneyState, targets: readonly string[]): readonly string[]
// SELECT c.fact FROM concern c WHERE c.target IN (…) AND NOT EXISTS (SELECT 1 FROM event_tie t WHERE t.fact = c.fact AND t.event = c.target)
// UNION SELECT t.fact FROM event_tie t WHERE t.event IN (…) AND t.tied = 1
//   AND t.position = (SELECT max(l.position) FROM event_tie l WHERE l.fact = t.fact AND l.event = t.event)
```

**Table** `event_tie`, "exported", "mutable", key `[]`, purge as the rest: `(position INTEGER PRIMARY KEY, fact TEXT NOT NULL, event TEXT NOT NULL, tied INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`, with an index on `(fact, event, position)` and one on `(event, fact, position)`. Into `TABLES`, and into `MONEY_READINGS` as `SAYS_NOTHING`.

## 3. The contract's text

Measured: M's contract has 99,988 bytes. `AuthorityHop`, `AuthorityChain` and `authorityChain` are 2,153, and `SearchLevel` leaves the imports with them: **97,820**. Added: the act with its type, 1,325; the rest about 560. So about **99,700**. If the unit of figures needs more, `followFlow` goes to S as well (1,164); it isn't moved for this.

After `stateStanding`:

```ts
/** What a member said last of whether a fact is tied to an event (`tied`), by `tieToEvent`: whose act it is, never what
 *  the source says, and when. */
export type EventTie = { readonly event: EventId; readonly tied: boolean; readonly by: Actor; readonly at: Instant };

/** Takes a standing fact and an event the call sees, and ties the one to the other, as where an event was recorded after
 *  the fact; with `tied` false, takes that back, or an event named as the fact was recorded. It is the caller's act: the
 *  latest on the two governs, and every one is kept. The event tied last stands first in `concerns`, so it dates the
 *  fact before any other. `act_standing`: for the caller it stands so already, first of the fact's events, or not at all.
 *  An event joined into another is that one. No reason is asked. Rung: reversible, by the same act. */
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
// canon:j63jg6 — Who does what in money: the member, the system and the assistant
export const tieToEvent: Op<
  { readonly fact: string; readonly event: string; readonly tied: boolean },
  { readonly fact: MoneyFactId },
  ArgumentsMalformed | NotAMember | FactUnknown | FactWithdrawn | EventUnknown | ActStanding,
  "authored"
> = declare.tieToEvent;

```

`MoneyFact`, after `concerns`:

```ts
  /** The event that would date it was withdrawn for the call: no other in `concerns` stands in for it. */
  readonly dayWithdrawn?: true;
```
and in its comment "what it concerns (events, entities, lines)" gets ", the event that a member tied last (`tieToEvent`) first".

`FactRead`: `readonly ties: readonly EventTie[];`, and in its comment: "`ties`, of each event the call sees, what a member said last, the latest first". Required, not optional.

`FactChanged.did`: `"recorded" | "withdrawn" | "tied"`; its comment: "`tied` of a tie taken back too". `factsChangedAfter`: "each fact recorded, in whatever way it entered, each withdrawal, and each act by which one is tied to an event or parted from it, so one is told more than once". `moneyMoved`: "a fact recorded, withdrawn, tied to an event or gone ...". `moneyLane`: "or nowhere while that event is put off ..., once it is canceled, or where it was withdrawn for the call (`dayWithdrawn`)". `MoneyStart`: "`followFlow` walks through `traverse`."

Header of the contract: nothing.

**S** (52,347, about 54,700 after) takes the two types and the op with their comments as they stand, and imports `SearchLevel`, `EventId` and `RemovedNote` where it lacks them.

## 4. Where each byte of code goes

**substrate/money**
- tables.ts, readings.ts: the table.
- facts.ts: `concernsOf` new; `factsNamed`; `tiesOf(state, ctx, fact)` for `readFact` (the last row for each event, where `eventOf` answers it, by position, the latest first; `event` is the id as held, so that it meets the one in `concerns`); `isDayWithdrawn(state, ctx, fact)`: goes through `concernsOf`, events only. One that the call sees with a `when` ends it with no; one that it doesn't see, and of which `eventWithdrawn` answers something, ends it with yes. `factView` sets the field only where yes.
- **tying.ts, new:** `tieToEventRun`, shaped as `stateStandingRun` but without waiting. In this order: `arguments_malformed`, `not_a_member`, `fact_unknown`, `fact_withdrawn`, `event_unknown` (an id that doesn't begin with `EVT-`, or any refusal of `eventOf`), `act_standing`. No hypothesis fence: neither id can name one. Written by `inTransaction`, with `nextPosition`; several rows of one act take positions one after the other.
- declare.ts: `parseTieToEvent` of `{ fact: "text", event: "text", tied: "boolean" }`; the op `tie_money_to_event`, `authoredOp(..., REVERSIBLE)`. start.ts: provided.
- feed.ts: a fourth `UNION ALL` (`SELECT position, fact, 'tied', made_at FROM event_tie WHERE position > from`); `nextPosition`.
- together.ts: `moneyMoved` takes `max(position)` of the ties as a fifth value. Each team's detectors run once more after the update, and no more.
- handle.ts: `dateOf` is given no events where `isDayWithdrawn`. reads.ts: `ties` in `readFactRun`.
- flows.ts loses lines from `factEvents` to `authorityChainRun`, and its head's words on the chain; model-uses.ts loses `authority_chain`; `read_money_fact` gets: "`ties` are what members said of the events it belongs to, never what the source says; where dayWithdrawn is given, no event tells its day: say that the day isn't known."
- CLAUDE.md: a paragraph on ties, and the chain out. `canon package-keys` for both packages.

**substrate/money-sums**: authority.ts new (`chainOf`, `chainRemoved`, the run); `walked` of events.ts is exported and used. The fact by `factOf`, whose `concerns` are the seen ones already; `factsWent({ together: [fact] })` for what went. declare.ts, start.ts, model-uses.ts, CLAUDE.md.

**slice/projects** reached.ts, `amountsFeed`: where `withdrawn !== null && currency` is asked, also `tied.has(id) && currency`, `tied` being the facts of the page's changes with `did === "tied"`. The comment says why: a figure parted from an event names it no more. feed.ts:126 needs nothing, nor do `slice/contradiction` (:154 takes `withdrawn` alone) and `slice/contradiction-acts` (`takeFact` reads anew, and a tie changes nothing it keeps).

**ui/subjects**
- money-tying.ts, new: the part after `settle(view, fact)` in `panel` (money-figures.ts:536). For each event of the figure by `row.stands.ties`: "Tied by {member}", the moment, and **Take this back**; an event named as the figure was read in has the same button. Nothing for a withdrawn figure. Shown only where `offers(OPS.tieToEvent)`.
- The list of events is `itsEvent` of money-forms.ts:287, which is given the ids (`of`) instead of reading them from the form. `of`: what the figure concerns, its payer, its payee. Money that moved has the words `moved`; any other figure "its event".
- Memory: `tying: { fact, of } | null`, closed by `cleared` and by `settledAgain`; `WhomKey` gets `event`, for a figure that names nobody. money.ts `asks`: `events-…` also for `tying.of`.
- money-figures.ts: `moved` by findings 1 and 2; `dayHelps` leads to the act. ops.ts: `tieToEvent`; `authorityChain` moves to the `Pick` of money-sums. money-page.ts:8: the import of `AuthorityChain`.

**edge/words**: acts.ts `tie_money_to_event`; the codes' move; words (section 6).

No change: app/plane (neither op is named in it), export and import (the table travels by its class; the open-standards rendering gives `concerns`).

## 5. Cases

New, in files of their own. **substrate/money, test/workers/tying.cases.ts:**
1. A figure without an event, tied: `concerns` names it, the lane gives its day, `ties` says who and when; taken back, all as before.
2. Tied to B, then to C: C dates it. Then A, named at the recording and dated, tied again: A dates it, and the act isn't refused (finding 3); once more, `act_standing`.
3. An event named at the recording is taken back: it is in `concerns` no more, nor does `factsConcerning` or `standingFactsOn` find the figure by it.
4. The event tied last is withdrawn: `dayWithdrawn`, and the lane gives no day though an older event has one (finding 1).
5. Who can't see the event reads the figure as before: `concerns`, `ties`, the lane; their own act on the older event answers `act_standing`, as if nothing had been tied; the hidden event is `event_unknown` to them.
6. Joined events: X held, tied by K: `act_standing`; taken back by K: X is gone from the figure (finding 4).
7. Refusals: an assistant's or a machine's call, a withdrawn figure, an entity's id as the event.
8. `factsChangedAfter` tells `tied` for both acts, after what was done before; `moneyMoved` is another text after each.
9. `factsResting` tells the figure as left behind where the paper of the tied event is limited, and no more once the tie was taken back.

**slice/projects:** a stage's amount counts a payment by an event; the tie is taken back; the reading is made anew. **U, test/money-tying.test.ts:** the act's arguments; "Tied by"; a put-off event first gives no day (finding 2); `dayWithdrawn` gives none.

**Old cases.** To S, as they stand, with `authorityChain` from there: M/test/workers/flows.cases.ts:114-240 (four cases). M/test/workers/resting.cases.ts:718-: the line `chain` and its expected pair leave that case, and stand in S as one of their own (`expunged` of its support.ts). `readFact`'s made-up answers get `ties: []`: U/test/subjects.test.ts:1831, money-found.test.ts:57, figure-in-text.test.ts:96, 192, 246, money-aside.test.ts:54, figure-next.test.ts:47. U/test/figure-in-text.test.ts:221 and money-compared.test.ts:120 ask by key and hold while the keys stay.

## 6. Words

- moved-helps: "A passage that dates it would help, such as an entry in the accounts or a report. Record the event on the Timeline, then tie this figure to it here."
- moved-day: "If the money moved on that day, record that on the Timeline, then tie this figure to it here."
- authority-no-event: "This figure is tied to no event that you can see, so there is nothing to follow. Tie it to its event first."
- untied-to-count: "To count one, the award that it comes from has to be on the contract's timeline. Then open the figure and tie it to that award."
- New: "Tie it to this event" / "Take this back" / "Tied by {member}" / "Parted from it by {member}"; the act: "Tie this figure to an event", "The event dates it from now on, as your word and not the source's. It can be taken back."; for the back: "The figure stays as its source gives it."

## 7. Settled here, worded as rulings

1. Tying a figure to an event puts that event first, also where the figure names it already; it is refused only where it is first for whoever ties. *Tradeoff:* a second press by somebody who can't see a later tie is refused, and nobody tells them more.
2. Where the event that dates a figure was withdrawn, every read says that the day isn't known, the timeline and the screen too, though an older event has one. *Tradeoff:* a figure tied first to the right event, then to a wrong one that was withdrawn, has no day until somebody ties the right one again.
3. Of ties, the last word on each event is told, and not each act. *Tradeoff:* who tied it first is kept, and shown nowhere.

## 8. Beside the unit, not built

`concerns` names an event that was joined into another by its old id (`concernsSeen`, M/src/facts.ts:244: `eventOf` answers K for X). Whoever sees K by its own paper alone so learns that there was another event, which `nybq1g0jq` closed for time's own ops alone. And what is asked of K finds no figure that holds X: an award joined into another loses its amount from "committed" (S/src/contract-money.ts:98). Both are so today, with or without ties. To be raised on `substrate/money` `MoneyFact` as one flaw; mended by money translating ids as `substrate/obligations` does (`event-keys.ts`), about 60 lines in M, `slice/projects` and S.

## For Arch

1. Finding 10: the sentence to an AI on `ties` and `dayWithdrawn`, under the limit of item 1313. Recommended: yes, since the answer reaches it anyway, and silence would let a member's word pass as the source's.
2. Section 8: now or as a notice. Recommended: a notice, in the next unit that opens money.
