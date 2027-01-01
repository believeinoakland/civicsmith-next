# The reading of paper.md, part A (n52y6r719). THIS GOVERNS OVER THE PAPER; build from this page alone

Read blind at claude/sm-b27-old-rest 41c8738001: my own list was made from the notice, the canon and the code before the paper was opened. Nothing was run, no code changed.
`O` = packages/substrate/obligations, `F` = packages/substrate/obligation-forms. Line numbers are of that commit.

**Verdict: READY TO BUILD with finding 1 mended. About 45 lines of code and doc, 75 of cases. Part B isn't built.**

## 1. The rule, as it is to be built
A payment meets a duty only where no amount of it was found to be missing from the words cited for it. Where one was:
- the duty reads as without it until it was due ("pending");
- after that it is "undetermined", with the reason `paid_amount_not_found`; never "met", "met late" or "overdue" by it;
- a calculation that shows the duty met **in time** still meets it; one by which it would be **late** calls nobody late (finding 1);
- where the money is still to come by its own day, all stays as today: the duty stands as without it, so "overdue" after its day;
- whoever doesn't see the payment is told what they are told today.
"Can't be told" (`inText.amount` null: a scan, a table, an older fact) changes nothing.

## 2. Findings

**1. WEIGHS. The paper would call an office late that is not called late today.** O/src/occurrences.ts:902, 907.
Today a payment made in time governs, and the duty reads "met". The paper has the unfound payment treated "as for unsure (only while no calculation meets the duty)". Take a duty due on the 8th, a payment of the 5th whose amount wasn't found, and a calculation that shows the rule met on the 9th. `matchCame` no longer says "yes", so `countedOf` takes the calculation, `metState` gives "met_late", and line 903 answers that. But the payment may have been true (a slip of a key), so nobody knows that the office was late.
*Must change:* treat "unfound" as line 902 and 907 treat "withdrawn", not as "unsure". **Both lines together:** with 902 alone it falls through to "overdue" at 921, since the calculation meets and `isUntold` is false.

**2. Small, in the same place. The recorded change must follow.** O/src/rests.ts:372 (the paper says 377). `lateStands` keeps any change that rests on a calculation for a reader in more than four projects, so a "met_late" by a calculation would still be told to one whose own match is now unfound (`6t0dsw`: told nothing false). The same gap is there for "withdrawn" today. One condition mends both; see 4.

**3. Small. The order of reasons in the paper's section 4 is wrong for a due day that wasn't found.** `by` (occurrences.ts, `isByUnfound`) replaces only a state that is "met", "met_late", "overdue", or "pending" once the source ended. An occurrence that is already "undetermined" keeps its own reason. So with both faults the reason is `paid_amount_not_found`, not `due_day_not_found`, as it is with `match_unsure` today. Both are true, and the page says the due day's doubt beside it (`isDueUnfound`). **Nothing to build; write no case or sentence that says otherwise.** The event's condition (`why`) does come first.

**4. Small. The words.** "...in the words cited for it" is not so of a figure read from another figure, which cites none itself. Use the words in 4.

**5. Small, no change.** An unfound payment without a day reads today "undetermined, `match_undated`" even before the duty is due; it will read "pending" until then and `paid_amount_not_found` after. True, and simpler.

**6. Small, no change.** Beside an undetermined duty the page says of a calculation that meets the rule late "which hasn't met it so far" (due-met.ts:117). That is what it says for `event_withdrawn` already. Leaving the code out of `UNSETTLED` would hide calculations, which is worse.

**7. Small. The paper's case 6 (ui/subjects) proves nothing new:** matched-to.test.ts:32 has the same path with `match_unsure`. Leave it out. ui/subjects then needs its types and the suite once, for the one changed line.

## 3. The questions of the prompt, each answered

| Asked | Finding |
|---|---|
| Is anything untrue said of an office? | Only finding 1. "Pending" and "undetermined" are both true where the payment was real and where it wasn't. |
| Does the difference tell of a hidden paper? | No. `inText` is kept with the fact and seen with it. A figure read from another has that one's very sight (money/src/judge.ts:309 to 325), so whoever sees the first sees the chain. Before the due day seers and others now read the same "pending", less of a difference than today. After it the others read "overdue", as today. |
| Met in part; two payments, one found | One match names them together, and nothing compares the sum with what is owed, so it can't be told whether the found ones were enough. Undetermined is right. A member who holds that the found one is enough matches the duty to it alone: "met". |
| Found later, or put right | The passage is asked once (item 1390, 3). The figure is withdrawn and read in again, and the duty matched to the new one. Meanwhile `match_unsure`, then "met" by its day. Agreed. |
| No machine could read the passage | Null, so it meets as today (`s9p9w3`: "not found" only of a text read whole). Agreed. |
| A rate or limit measured by it | By a calculation: `countsUnfound` of analysis does it already. By a trigger's condition: `liesTo` does it. Neither is touched. |
| A step that follows once it is met | A plan's phase waits on the recorded "met" and doesn't start. Right: nothing shows that it was met. |
| Alarms, "Noticed" | `overdueNow` passes over all but "no" (overdue-now.ts:157). The seer gets no alarm; a told "overdue" ends by the change to "undetermined". |
| Calendar | `liveDeadlinesRead` goes by the last recorded state that the call sees; the deadline stays live. Right. |
| A case | states no "met" (case-checks). Where the law ended before the due day it now says so, which is true whether it was paid or not. |
| A letter | no `met` day, so no sentence rests on one (filings/worked-out.ts). |
| What rested on "met" before | The next pass records "undetermined", cause `source_changed` (`isDoubted`, rests.ts:522). The old row stays in the order, as it was told. |

**Does the notice's wish ("met", with the doubt beside it) do better? No.**
- "Met" is the claim that the payment met the duty in time. With its amount not borne out by its only paper, that rests on a member's entry alone; `s9p9w3` lets the same figure settle nothing when a calculation counts it, or when it would set a duty running.
- "Met" travels without its doubt: into recorded changes, tables, plans, letters and the assistant's answers. Each would need the doubt added. That is many more lines, and the first one forgotten says something untrue.

**What is smaller, and as true?** I looked at three:
- *`match_unsure` for it, by one more condition in `isDoubted` (came.ts:70), some 8 lines.* Not as true: its words say that it isn't known whether the payment has **happened**, and `s9p9w3` and `8ghvb1` want the reason itself. Put there it would also come before the day is asked, and hide an "overdue" where the money is still to come. Its own code costs about ten lines more. **Overruled.**
- *Only the figure's own passage, not the figure it was read from, 6 lines fewer.* Then the same number would meet a duty by being read from the unfound one, though a calculation that counts it settles nothing. **Overruled.**
- *Fewer cases:* three in place of six (see 5). **Taken.**

## 4. What to build

**O/src/came.ts**
- `Came` gets `"unfound"`, with a line of doc: a figure of the payment was found not to be in its passage. `cameBy` answers `Exclude<Came, "withdrawn" | "unfound">`.
- A helper, citing `s9p9w3`:
```ts
const isAmountUnfound = (state: ObligationsState, by: CallContext, { inText, source }: MoneyFact): boolean => {
  if (inText?.amount === false) return true;
  const from = "fact" in source ? factOf(state.money, by, source.fact) : null;
  return from?.ok === true && isAmountUnfound(state, by, from.value);
};
```
- `matchCame`, payments only, in this order: a figure that isn't paid → "unsure" (as now, first); then the days as now, giving "no", "withdrawn", "unsure" or "yes"; then **"yes" or "unsure" becomes "unfound"** where any figure `isAmountUnfound`. "No" and "withdrawn" stay. Read the facts once, by the sight `by`.

**O/src/occurrences.ts**
- 902: `const isWithdrawnLate = (came === "withdrawn" || came === "unfound") && met?.state === "met_late";` Rename it (`isUntoldLate`, say).
- 907: `const isUntold = came === "withdrawn" || came === "unfound" || (came === "unsure" && measured === undefined);`
- 911: the reason is `paid_amount_not_found` for "unfound"; the other two as now.
- `matchRests(match, true)` and `dated` stay: `isUnsure` is what keeps the change from whoever doesn't see the payment, and gives its cause.
- One sentence in the doc of `deriveOccurrence`, one in that of `datesBy`.

**O/src/rests.ts:372**
```ts
if (came !== "yes")
  return rests.match === null && rests.evidence !== null && (came === "unsure" || text(row.state) !== "met_late");
```
("No" has returned on the line before.)

**F/contract.ts**
- `UndeterminedReason` gets `"paid_amount_not_found"`, after `"due_day_not_found"`; its doc: "it was due, and an amount of the payment that it was matched to was found not to be in the passage that it comes from (`substrate/money`'s `MoneyFact.inText`)".
- On `Match`, after the paragraph on when a payment has happened: "Where an amount of it, or of the fact that it was read from, was found not to be in its passage, the occurrence is pending until it is due, and undetermined after (`paid_amount_not_found`), unless measured evidence meets it in time."
- Say nothing in O/contract.ts: it has 42 bytes left and passes the type on.

**packages/edge/words/src/words/codes/substrate-obligations.ts**, beside `due_day_not_found`, that line alone:
`paid_amount_not_found: "because an amount that it was said to be paid by wasn't found in the words that it was read from, as they were read",`

**packages/ui/subjects/src/due-met.ts:99**: the code joins `UNSETTLED`.

**O/CLAUDE.md:57**: one sentence: a payment with an amount that its passage was found not to have is "unfound", and is treated as a withdrawn one is, with its own reason.

**Touch nothing else.** Right as they are: neighbours.ts:144 (events only), stands-on.ts:37 and its `takeFacts`, overdue-now.ts:157, transitions.ts, `causeOf`, money, time, analysis, and every package of Port's. No field on `Occurrence`, no migration.

## 5. Cases: one new small file, `O/test/workers/unpaid.cases.ts` with `O/test/unpaid.test.ts`
Each duty is a pay duty: `performance` names a payment ("$1,000.00"), as in figures-in-text.cases.ts:88. Team as `lacking` in figures-in-text.cases.ts, which lacks `"90000"`: that is how `figure.value` has "$90,000" there. "$1,000.00" then can't be told (null). The payments need a period at or before the day asked; `payment()` gives 1 March if none is passed.
1. **Before and after.** Due 20 February, paid 16 February by "$90,000". On 17 February: `["pending", null]`, `match` answered. On 20 March: `["undetermined", "paid_amount_not_found"]`, `met` null, `overdueNow` has no item. At that day also: matched to "$1,000.00" and "$90,000" together, the same; to a figure with `source: { fact: <the unfound one> }` and another number, the same; to "$1,000.00" alone, `["met", null]`; to "$90,000" with a period in April, `["overdue", null]`.
2. **Nobody is called late by it (finding 1).** The unfound payment of 5 February, due 8 February, with a calculation that meets the rule (`fakes.evidence`, as ahead.cases.ts:193 to 205) on 9 February: on 10 February `["undetermined", "paid_amount_not_found"]`. With the calculation on 6 February instead: `["met", null]`.
3. **Who is told.** Its paper limited to project A (`restricted` true), due 15 February, matched on the 10th, passes on the 10th and the 16th. Ann: "pending first_derived", "undetermined due_passed". Bo: "pending first_derived", "overdue due_passed".

Old cases: I agree that none becomes untrue. figures-in-text lacks days alone where it matches a payment; every other case that matches one has no reader of figures, so `amount` is null.

**To run, once, by the reader, after all mends:** substrate/obligations, substrate/obligation-forms, edge/words, ui/subjects. The writer runs the types and the new file alone.

## 6. The paper's rulings

| Ruling | |
|---|---|
| "Pending" until due, then "undetermined" with a new reason, never "met" | **Agreed**: the nearest like in `s9p9w3`, and `8ghvb1` |
| "Overdue" only while the money is still to come | **Agreed**: by nobody's word was it paid |
| A calculation that meets the duty counts as it does beside `match_unsure` | **Overruled** (finding 1): in time yes, late no |
| Whoever doesn't see the paper is told what they are told today | **Agreed** |
| Can't be told: stays "met" | **Agreed**: else no scanned payment meets anything |
| A reason of its own | **Agreed**; its words changed (finding 4) |
| The chain down to the first figure, by amount alone | **Agreed**. The year or day has its own rule already |
| Any one unfound figure holds back all | **Agreed** |
| A payment that is only planned, or withdrawn, says `match_unsure` first | **Agreed** |
| A due day that wasn't found is the reason first | **Overruled** as a statement of fact (finding 3); nothing to build |
| No doubt shown beside "pending" | **Agreed**: the page says "matched to", never "met by", names the member, and links to the figure, whose page says it. It belongs to the form that will match payments |
| The case in ui/subjects | **Overruled** (finding 7) |

For Arch, in place of the paper's fold under `s9p9w3`: "A duty matched to a payment whose amount its passage was found not to have is not due yet until it is due, and undetermined after that, with that reason, unless a calculation shows that it was met in time. Nothing calls it late meanwhile. Where the payment itself is still to come, the duty stands as without it." For Bob: nothing.

## 7. Part B, read only for whether its account is right
It is. A fact from a document has one sight that no act widens; for a table, `bindingRow` (datasets/src/ingest.ts:160) answers the first adoption that the call may see, and `adoptBindingRun` (ingest.ts:236) appends one more row of the same key for whoever saw none, so a later open adoption opens the fact and, by `matchSeen` (O/src/occurrences.ts), the match and its reason. Left to the notice the coordinator raises; I raised none.
