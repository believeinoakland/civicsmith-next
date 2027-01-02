# nzdvr4ere: `Arising` says why a time is undetermined, and whether the duty's paper gives its day
Lines are of 1d91eaa88 (claude/br-case-holds). Nothing of this is built.
## 1. Which page it is
- "A case's page" in notices-order.md is the page of a PROCEEDING, a case in court: `ui/subjects` src/proceeding.ts, `ordersOn`, the section "Orders, held as obligations". It reads `arisingIn` (:565). It alone shows "Overdue" from `Arising`.
- It is not `ui/case`, the case that the team prepares. That one shows no state of a duty: src/imported-reasons.ts:100 and `ui/published` src/findings.ts:105 tell only whose duty it is and when it fell due, from the signed text, and `slice/case-evidence` (src/duties.ts:64-78) and `slice/case-checks` (src/cited.ts:302-322) take `isDueUnfound` into account already. **Port has nothing to draw.**
- Who draws what: unit 1 the answer (`substrate/obligations`), unit 4 the page (`ui/subjects`). Nobody else.
## 2. What is said now
For each time of a duty (src/proceeding.ts:383-390): the day, " · ", the state, the law's end if any, " · How was this worked out?". So:
- cited words that can't be told to give the day: "March 1, 2026 · Overdue · How was this worked out?"
- a day not found in them: "March 1, 2026 · Undetermined · How was this worked out?"
The due date's own page says both (src/due-date.ts:200-206, 430, 604-607).
## 3. The contract, `Arising` (substrate/obligations contract.ts:1305-1323)
**Before:** "One obligation arising in a matter, with each occurrence's key, trigger, due date and state as of the instant, where its source ended before it was due that (`Derivation.sourceEnded`), and what could not be read while they were derived, as `Occurrences` states it." Seven fields of an occurrence are written out, without `reason`.
**After:**
```ts
/** One obligation arising in a matter, with `dueInText` of its last version, where that has one (`ObligationVersion`);
 *  its occurrences as of the instant, each as `Occurrence` has it, with why it is undetermined, and, where its source
 *  ended before it was due, that (`Derivation.sourceEnded`); and what could not be read while they were derived. */
  readonly dueInText?: DueInText;   // new, after `obligor`; obligation, matter, modality, obligor, unread stay
  readonly occurrences: readonly (Pick<
    Occurrence,
    "key" | "trigger" | "triggerRemoved" | "matchRemoved" | "due" | "state" | "reason"   // `reason` is new
  > &
    Pick<Occurrence["derivation"], "sourceEnded">)[];
```
- The file has 99,984 bytes of the 100,000 allowed. With `Pick` it has 99,948 (counted, before biome): the import `OccurrenceState` goes, being used no more, and `arisingIn`'s "Read by `slice/plans`" becomes "Read by `ui/subjects`", which is so (`slice/plans` asks `everyDutyMet` alone).
- Code, src/occurrence-reads.ts `readArising`: `reason: o.reason` beside `state`; and `held.versions.at(-1)?.dueInText`, left out where it is `undefined`. `null` is kept: it means "can't be told", and absent means that no day is stated by a passage.
## 4. Who may be told
- `dueInText`: a duty is answered only through `seenHeld` (src/held.ts:214), which asks that EVERY version's passages, norms, facts and matter be seen (`restsOnSeen`). So whoever gets a row may see the last version and its passage, and reads the same answer from `obligationOf`, by the same gate. Whoever may not see one gets no row, and `arisingIn` says nothing of it. No version number, passage or document goes along.
- `reason`: made by the call's own sight in `deriveAll(state, ctx, …)`, as `occurrencesOf` answers it to the same caller. `amount_not_held` is said "as the call sees it".
- `everyDutyMet` reads `Arising` inside with the system's sight and answers one boolean: unchanged.
- An AI: `obligations_arising_in` has a text in src/model-uses.ts but stands in no list of tools (app/plane src/tools.ts), so nothing new reaches one. That text says "and whether all are met", which the op doesn't answer; what an AI is told is held (1313), so it is left.
## 5. What unit 4 draws, word for word (no new words in edge/words)
In the list `due`, after the state: `codeWord("obligations", reason)` where `reason` isn't `null`; then `dayDoubt(dueInText)`, except where `reason` is `due_day_not_found` and `dueInText` is `false`, since the reason says it then (the rule of src/due-date.ts:607).
| `dueInText` | state, reason | said between the day and "How was this worked out?" |
|---|---|---|
| `null` | overdue | Overdue · Undetermined, because it can't be told from the words cited whether they give this day |
| `false` | undetermined, `due_day_not_found` | Undetermined because a day that it goes by wasn't found in the words cited for it, as they were read |
| `false` | pending | Not due yet · This day wasn't found in the words cited, as they were read |
| `null` | undetermined, `due_day_not_found` (an event's day) | the reason, then the doubt of the first row: they are two days |
| `true` or absent | overdue | Overdue |
| any | undetermined, another reason | Undetermined, that reason in its words, then the doubt if there is one |
The next time still to come, asked beside by `occurrencesOf`, has its `reason`; the duty's `dueInText` serves it too.
## 6. Who else uses it, and made-up answers
- Product code: `ui/subjects` alone (src/proceeding.ts, src/proceeding-page.ts:81, src/ops.ts). `slice/plans` names it in a comment only.
- Tests of `ui/subjects`, test/subjects.test.ts: `next` and `come` (:1682, :1688) need `reason: null`, or the page would word `undefined`; `duty` (:1677, :1701) and :3756 have no occurrence or no stated day and stay. On origin/main the same stand some 19 lines further down.
- Tests of obligations: slots.cases.ts (:273, :310, :353, :380) reads single fields; none becomes untrue.
## 7. Cases
- New test/workers/arising-doubt.cases.ts, by the pattern of due-in-text.cases.ts with a document as the matter: a day past not given; not told; given; a due date with no stated day (`dueInText` absent); after a revision the LAST version's. Each equals what `readObligation` and `occurrencesOf` say. Somebody who may not see the cited paper gets no row.
- Unit 4: the first five rows of the table, in a file of its own.
## 8. Left out, for the reader to decide
- **A like gap:** `Occurrence`'s contract says that whoever shows "overdue" where the source's being in force isn't known shows that with it. The due date's page does (`doubtBeside`, due-date.ts:381); `Arising` has no `sourceInForce`, so this page can't. No notice names it. I advise a flaw notice on `Arising`, and to mend it in this same opening if it fits the 52 bytes left.
- `isDueUnfound` (an event's day not found, before the due day comes) is drawn by no page of `ui/subjects`, the due date's own included. That is a matter of that page.
- `ui/question` src/citing.ts:397 and `ui/matter` src/plan-laying.ts:221 list a duty's times to choose from, with "Overdue" or "Undetermined" and no why, though `occurrencesOf` gives them `reason`. Lists for choosing, not this notice; they'd go with unit 3.
