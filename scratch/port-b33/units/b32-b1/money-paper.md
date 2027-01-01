# What money tells: paper of B1 (Port B #32), stage 1

Read in /home/user/sm-b32-known (cd66d4802c with item 1400's first half as it lay there, uncommitted) and, by `git show`, origin/claude/br-joint-1399 (6749078c30). By reading alone: nothing was run, compiled or changed. **1399 changes none of `money`, `money-sums`, `contracts`**, so this paper holds on it unaltered.

The contract texts below are also ready as patches: `money-draft/money.patch`, `contracts.patch`, `money-sums.patch`, `time.patch` (never compiled; `draft.py texts.py` makes the first anew).

## 0. In short

| Notice | In the code today | Mend | Contract |
|---|---|---|---|
| `nqabjj78k` | True, of the detectors. Of a project's objective only for a day | One text from `time`, taken into `moneyMoved` | `time` +1 item; `money` comment |
| `nvfsxd2z9`, 1st report | **Met** (item 1395), but for a chain of more than 32 | The bound goes: one query | no |
| `nvfsxd2z9`, 2nd report | **Met** in `money` (item 1406). `ui/find` says nothing of it yet | B3 | no |
| `nwwkcj1y7` | **Met** in the code. The contract's words lack it | One sentence | comment |
| `nrkkjfmbe` | True: dropped on the way to `contracts` | Passed on | `contracts`: type |
| `nkzcjq4c2`, money's half | True | `factSeenSince` | `money` +1 item |
| `nd472nkfm` `nqpvcpgcg` `n47q82fds` | **Nothing lies in these three packages** (5) | none | no |
| "`moneyMoved` and `Target` first" | `nqabjj78k`, and `nkxdyawpv`, which is raised on `Target` of `norms` and is the norms paper's | as above | |

| Contract | Before | After | Left |
|---|---|---|---|
| `money` | 99,841 | 98,892 shortened, **99,783** with what is new | 217 |
| `contracts` | 51,370 | 52,014 | |
| `money-sums` | 54,595 | 54,752 | |
| `time` (for its drawer) | 95,769 | 96,302: +533 beside that drawer's own | |

## 1. Money's contract: shortened, not split

**Shortened by 949 bytes net, in 31 comments and one rule at the head.** No type, name, order of items or `// canon:` line changes, so by tools/build-cache (README, "without comments") nobody's suite but money's own is due for it. What goes is said elsewhere in the same file, or is the word "Takes the handle and". Two cuts that lost a promise were put back: that more than 500 ids are malformed, and that an assistant's reason beginning with a web address is taken. The blind reader should hold money.patch against that question alone.

**Why no split now:**
- *The five proposal items* (5,600 bytes; users: `app/plane`, `ui/projects`, `ui/subjects`) are no clean line. src/expunged.ts takes words from the proposals' table in the transaction that empties the facts; an uptake is marked in the transaction that records the fact; and the work hold is one package's.
- *The types alone* (axes, `MoneyFact`, codes, some 22,000 bytes), as `substrate/event-forms` came out of `time`, would do. But it may open all of the some 60 packages that name money, and adds a package with its entry and lists.

**What else will change this contract before long:** only `nn913fa1k` (+2,400). Arch has to settle whether it stays in D (asked-page.md, 10). If it comes, the split into types comes first, as a landing of its own. B2, P2 and B3 ask nothing more of money: B2's use of `factSeenSince` is all in `obligations`.

## 2. `nqabjj78k`: what rests on a figure's event

**Today.** `moneyMoved` (money src/together.ts:217) is a digest of five last positions and the periods not placed. None moves when events are joined, parted, withdrawn or brought back. `runHeld` (money-sums src/detector-run.ts:321) compares it, so no run is due. A run reads events through `concerns` alone: `#concernsApart` (money src/figures.ts:379) tells two figures apart by the events they name, and so whether they "may be one payment". **No detector goes by an event's day**, so a moved or canceled day needs no run.

**What is read that is untrue.** "Noticed" counts one payment twice once its two events are one; or stays undetermined once they are two again. Of an office or a payee. It lasts until any figure moves. Today nobody meets it: no page defines a detector or records its gate (`defineDetector` and `recordDetectorGate` are used by tests alone), and without a gate no result is shown.

**Of a project's objective the notice is half right.** `project-gaps` works each project out again once a day (slice/projects contract.ts:336-343, src/gaps.ts:25, 55), and its contract names "an event merged" among what is met by that alone. So an amount is at most a day behind, as promised. Withdrawing an event is offered to members today, so this one can be met now. Question 1.

**Mend.** A cascade can't tell it: a joining that moves no day and no participant sets off none (`CascadeReach`). Nor can money ask after every event that its figures name, since `due` is asked at every arming (`rw0sg1`). So `time` gives one cheap text:

```ts
/** A text that is another once events were joined, parted or split, something of one was withdrawn or brought back, or
 *  something went with its paper: for a package above that keeps what it worked out over events, to learn that it is due
 *  anew. It tells no event and has no order, and may move for what changes nothing there. Internal: shown to nobody. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const eventsMoved: (time: Time) => string = reads.eventsMoved;
```

- *In `time`* (src/put-right.ts, passed on by src/handle.ts; some 15 lines): the highest `seq` of `event_change` (tables.ts:393), where `logChange` already writes each joining, splitting, parting, withdrawal and bringing back in the act's own transaction (event-acts.ts:799, 904; parting.ts:116; withdrawn.ts:64, 96); and the position in `deletions_read`, which time's `when-expunged` moves on as papers go (phase 35, before the detectors' 60). Two lookups by key. No row of `event_change` is ever deleted, so no number comes twice.
- *The second part goes beyond the notice,* and is mine: a figure's event also ceases to stand when its only paper is expunged, with the same stale result. It can be left out without touching the rest; then "or something went with its paper" goes from both comments.
- *In `money`* (together.ts, 3 lines): `eventsMoved(state.time)` joins the array that is digested.

**Money's contract, `moneyMoved`** (558 -> 660 bytes):

```ts
/** Takes a function that gives the scheduler's own context, by which a body's names are read, and answers a text that
 *  is another once anything has moved that a pattern over facts may turn on: a fact recorded, withdrawn, tied to an
 *  event or gone with an expunged document or a file; an act on a fact in a set; what was said of facts that may be one
 *  figure; a fiscal year by which a held fact's period is placed; or an event joined, parted, split, withdrawn or
 *  brought back, or gone with its paper, whether or not a fact concerns it. Two texts have no order. Read before a run
 *  and kept with it, it tells afterward whether another is due. */
```

**`factsChangedAfter` stays as it is,** against the notice's "To do". Of its three readers, `slice/contradiction` takes withdrawals alone (src/consumer.ts:155), `contradiction-acts` reads no event of a figure, and `projects` has its day. Time's numbers have no place in money's order of positions either: a reader could pass one over. Its comment now says what it doesn't tell: "nor what became of an event that it concerns, which `moneyMoved` tells".

*Tradeoff:* a run also follows a joining of events that no figure names, each batch of a source's rows that moves a day (`source_changed`), and each document that goes. Runs are in the background, within a budget, and only where a detector is held.

**Who may learn of what:** see 7, second flaw. Nothing new is told, but a result may change soon after a hidden joining rather than later.

## 3. `nvfsxd2z9`: a doubt from any number of steps beneath

**Met for the first report.** `beneath` stands in `MoneyFact`, `FactLabel` and `FigureState` (contract.ts:659, 1131, 1337), made by `foundOf` (facts.ts:143). It is told on a figure's page, in lists and in a choice (`doubtsOf`, ui/subjects money-page.ts:433-451), beside a sum (`countedDoubt`), in a calculation (analysis src/unfound.ts:42), of an objective (projects src/amounts.ts:79) and of a duty to pay (obligations src/money.ts:41). test/workers/beneath.cases.ts holds it two steps down.

**What is left: 32 steps** (`SOURCE_DEPTH_MAX`, facts.ts:50). Nothing refuses a longer chain. Of the 33rd figure `rootOf` gives `null`, and three things are then untrue:
- no doubt is told, so silence is taken for found;
- `isUnquoted` is true, so a member is told that only members may read the words, and doesn't get them;
- `readingGrade` is undetermined.

No form makes such a chain; a program may. Weight 1.

**Mend, src/facts.ts alone, some 20 lines:** `rootOf` answers at once for a figure that cites a passage or a row. Else one recursive query follows `source_fact` to the row that has none, with `UNION`, so that it ends whatever a store put back may hold (the pattern of intake/sources src/locked.ts:275). `readingGrade` takes the same root. The bound and both loops go. The source of a figure is written before it, so a circle can't arise by an act.

**The second report is met in `money`:** `amount_unfound`, `period_unfound`, `beneath_unfound` (src/find.ts:212-215), left out where the words are kept from the call, with a case that says so. `ui/find` names none of them, so the sentence comes with B3, and the notice closes then.

Places that read `inText` without `beneath`, each another's: slice/export src/render-money.ts:61 and ui/document src/contradiction.ts:232 (`n8ac9xgrx`, `nhac29emv`, `nvxzztmsy`, P1). ui/document src/figures.ts:61 is right: a figure read from another is never listed at a passage. `case-checks` follows every step by itself.

## 4. `nwwkcj1y7` with `nrkkjfmbe`: a sum that waits for a choice

**money-sums: met in the code.** `WaitsOn.states` are whole `FigureState`s, with `inText` and `beneath`; the page marks the amount (ui/subjects money-checks.ts:127). That page doesn't mark the year (`amountDoubt` where `doubtsOf` would say both), which `n5m9qaj73` covers in B2. The contract says nothing of it. In the comment of `WaitsOn` (+157 bytes):

```
 *    than one. All its states are shown, in id order and none leading, each with what of it, or of the figure it was
 *    read from, wasn't found in the words cited (`inText`, `beneath`). Such a one can be chosen all the same.
```

**contracts: true.** `waitsFor` (money-sums src/contract-money.ts:131-137) hands on `fact`, `figure` and `standing` alone. So whoever reads a contract's money or a debt's schedule by `contractValue` or `debtService`, and has to choose between "£90,000" and "£9,000", isn't told that the first isn't in its paper. No page asks either op, and no tool of an AI does; another program may.

**Contract of `contracts`** (+644 bytes). New, above `MoneyWaitsOn`:

```ts
/** Whether the words cited for a money fact have its amount, and its year or day, as the money reader tells it; `null`
 *  where that can't be told. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export type MoneyInText = { readonly amount: boolean | null; readonly period: boolean | null };
```

In `MoneyWaitsOn`, after `readonly standing: FigureStanding;`:

```ts
        readonly inText?: MoneyInText;
        readonly beneath?: MoneyInText;
```

and in its comment: "... none leading (`found/calc`'s `StatesWaitCode`), and whether the words cited have it (`inText`; `beneath`, of one read from another figure, the same of that one), which bars none from being chosen; or that ...".

- *Code:* `waitsFor` passes both on where they are there (4 lines); it serves the debt schedule too (line 337). One sentence each in src/model-uses.ts of `contracts` (the two ops) and of `money-sums` (`summable`, the two checks), worded as money's own: "where one is false, say that it is what a member entered, never that the source states it".
- *`one_or_two_unsaid` stays ids alone.* It names no amount, and whoever shows one asks its label, which has the doubt (`figureParts`, money-states.ts:289).
- The type stands in `contracts` and not as money's `FigureInText`, since `money` stands above it.

## 5. The comments: none here

`5qbxm3` is cited at the feeds of what went under a hold, in all three contracts, in src/expunged.ts of each and in cases. Each says "though a hold stood", or "a hold may keep it a while", which is what the code does and the entry now says. None says that a hold is always asked, or that only whoever placed it hears. `0f52ww` is cited in none of the three. So `nd472nkfm`, `nqpvcpgcg` and `n47q82fds` lie whole in `organisations`, `people` and `obligation-forms`.

## 6. `nkzcjq4c2`, money's half: since when a table's row was seen

**Today.** `matchSeen` (obligations src/occurrences.ts:611) asks only whether each figure is seen now. Bo, who adopts the same roles over the same file later, reads Ann's match, her reason, and a time before his paper.

**Datasets' half is there already.** `bindingRow` (datasets src/ingest.ts:160) takes the first adoption whose declaration the call sees, and `at` is that one's (line 537). B2 has only to promise it in the comment of `bindingResolver`.

**New in money's contract,** before `standingsPlaced`:

```ts
/** Takes a fact, and answers since when the call could see it: of one that rests on a table's row, however many facts lie
 *  between, when the first adoption of its binding was made whose paper the call sees (`AdoptedBinding`), since one table
 *  may be read in several papers; `null` of one that rests on a document, seen by that alone. `null` whole where it may not
 *  see the fact. What a member kept of the fact before then tells of a paper that the call doesn't see, so nothing of it is
 *  told to the call. Internal. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const factSeenSince: (
  money: Money,
  ctx: CallContext,
  fact: Id<string>,
) => { readonly since: Instant | null } | null = handle.factSeenSince;
```

`AdoptedBinding` says: "who adopted it and when, of several the first whose paper the call sees (`factSeenSince`)".

- *Code* (src/handle.ts, 12 lines): `null` unless `factSight` is `seen`; `since: null` where `sight_document` is there; else `boundOf(state, ctx, row)?.at`, and `null` whole where no binding is answered. It never answers "always" by default.
- *Why an object:* one `null` for both "always" and "not seen" would let a caller open what it should close.
- *For B2:* a match is told where, for each of its figures, `since` is `null` or not after the match. `limitsOfMatches` needs the limits of documents gone too, as the notice says.

**Item 1400's first half** changes nothing in money: it keeps and compares by the id that stands, and `app/plane` renames at the door. `MoneyFact` says so now: "each by the id that stands (from outside, by the one that the caller knows it by: `eventKnownAs`)".

## 7. Two flaws found beside, with no notice yet (I raised none)

1. **What `nkzcjq4c2` says of a match is true of money's own acts on a row's figure.** When Bo writes the same table, the figures are held already (`alreadyWritten`, src/record.ts:296), and `readFact`, `readSet` and the states give him what Ann had done before he had the paper: her standing, her tie to an event, "these are one figure", an inclusion or a withdrawal, each with her name, her time and, but for the first two, her reason; and the figure's own time. Weight 3, and nobody reaches it until a page adopts a binding. Mended in the code alone, by `factSeenSince`: some 60 lines, 80 of cases. Question 2.
2. **A detector's result tells of a hidden event.** `seenOf` (money-sums src/detector-results.ts:50) asks whether the reader sees every figure, not every event by which the run told two figures apart. So a result goes from "noticed" to undetermined, for somebody who sees both figures and not the event, when that event is joined. It is so today; the mend of 2 makes it happen at once. Weight 2, and nobody reaches it until a version has a gate. Question 3.

## 8. Users, cases, sizes, order

**Who is opened.** By the types that change, as `canon uses` has it:

| Changed | Who uses it | What each does |
|---|---|---|
| `eventsMoved`, new in `time` | `money` | calls it |
| `factSeenSince`, new in `money` | nobody until B2 | nothing |
| `MoneyWaitsOn` (so `MoneySide`, `ContractMoney`, `DebtService`, the money reader, `contractValue`, `debtService`) | `money-sums`; by type alone `app/plane` (`registerMoneyReader`) and `edge/words` (`DebtService`) | `money-sums`: `waitsFor`. The two others nothing |
| Every comment | nobody | nothing |

Six more take the whole contract of `money` or `contracts` as one name (`edge/words`, `analysis`, `ui/document`, `ui/find`, `ui/matter`, `ui/projects`): whether their suites are due is the cache's to say. `datasets` runs by itself only if `AdoptedBinding` changed in type, which it doesn't. No op, code, word, table, column or migration is new, and no row in `app/plane`. `tools/world*` needs nothing.

**Old cases made untrue: none found.**
- `moneyMoved` is held equal to itself in money resting.cases.ts:188 and 400, and reads.cases.ts:354. In the first two a run stands between, and the one before it had read on both positions already; in the third nothing is done.
- tying.cases.ts:174 counts three texts, and still does.
- Lists of ALL of something: start.cases.ts:120 and facts.cases.ts:682 list all of the feed, which doesn't change. contracts reads.cases.ts:190 compares a made-up answer that stays valid. money-sums states.cases.ts:97 and checks.cases.ts:215 read `why` and `fact` alone.

**New cases,** each in a small file of its own:
- *time:* `eventsMoved` is another after a joining, a parting, a withdrawal, a bringing back and the going of an event's paper; the same after an event is recorded and read.
- *money, `events-moved`:* `moneyMoved` is another after each of the first four, with no figure touched.
- *money, `steps-beneath`:* of a figure 40 steps above a passage that lacks its amount: `beneath`, the grade C, and its words told to a member.
- *money, `seen-since`:* Ann's table and Bo's over one binding: each since their own adoption, a figure read from that figure too; `since: null` of a document's; `null` for whoever sees neither.
- *money-sums, `event-joined-run`:* two sources of one payment, each naming an event; noticed; joined; fired once: undetermined; parted; fired: noticed. Its detector as in states.cases.ts:31.
- *money-sums, `waits-unfound`:* a contract's paid side waits between two states of which one wasn't found: `inText` on that one alone; `beneath` on one read from another. That world needs a figure reader as an option (support.ts, 5 lines).

**Sizes:** `time` 15 + 30 of cases; `money` 40 + 120; `money-sums` 10 + 90; `contracts` 15 + 0. With the sentences for an AI and three CLAUDE.md: **some 340 lines**, and money's contract reworded.

**Order:** 1. money's comments, as a commit of their own. 2. `eventsMoved`, with `time`'s other changes (**its drawer has to take it into their opening**; src/handle.ts is open in item 1400 now, so after that is committed). 3. `money`: `rootOf`, `moneyMoved`, `factSeenSince`. 4. `contracts`, then `money-sums`. 5. Cases, types, suites due.

**Folds:** none asked. `dk2vmd` and `s9p9w3` say already what is built. By this landing `nqabjj78k`, `nwwkcj1y7` and `nrkkjfmbe` close; `nvfsxd2z9` with B3; `nkzcjq4c2` with B2.

## 9. Questions for Arch

1. **May an amount that a project asks for stay up to a day behind, once an event of its figures is withdrawn or joined?** *Recommended: yes,* as `slice/projects` promises now; then `nqabjj78k` closes with B1. Else a fourth feed there, by `eventsMoved`: some 40 lines, and one more package and suite, which none of the five landings opens.
2. **The first flaw in 7: shall it be raised, and built with B2?** *Recommended: yes,* beside the match, before a page offers a binding. It opens `money` a second time, in its code alone. In B1 it would take 140 lines more.
3. **The second flaw in 7: shall it be raised, and wait?** *Recommended: yes,* until a page defines or measures a detector. To withhold such a result, `money` has to tell cheaply which figures name an event that the reader doesn't see: some 300 bytes of its contract, where 217 are left.
