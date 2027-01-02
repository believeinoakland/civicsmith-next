# nzdvr4ere, read blind: READY TO BUILD, with what stands here
This governs over paper.md; what it doesn't name there stands. Lines are of 1d91eaa88.

## Findings
1. **It weighs: the law's or order's being in force must be answered too.** `Occurrence` (obligation-forms contract, its doc) says of `sourceInForce`: "whoever shows such a state shows that with it". The proceeding's page says "Overdue" with the mark of something to look into, and nothing of it; the due date's page does (due-date.ts:381). A flaw of its own (notice-in-force.md); its mend is taken into this unit. It fits (below).
2. **It weighs: `isDueUnfound` too.** `dueInText` speaks only of a day that the duty states itself (src/behind.ts `dayStated`). A day counted from an event whose paper doesn't give it is told by `isDueUnfound` alone, and while that duty is pending neither `reason` nor `dueInText` says anything: the gap of the notice would stay half open. `dueInText` is still needed, since only it says `null`, "can't be told". Drawing it needs one new word (notice-due-unfound.md, `ui/subjects` `dueDate`).
3. Small: paper §7's case of somebody who may not see the cited paper is proved already (slots.cases.ts:273-295). Leave it out.
4. Small: in §5 `dayDoubt` says "This day". Where the line gives no day (`due` is "nothing owed" or undetermined, as for a hearing that was canceled) it isn't said.

## The contract, word for word (counted after biome: 99,909 bytes of 100,000)
```ts
/** One obligation arising in a matter, with `dueInText` of its last version, where that has one (`ObligationVersion`); its
 *  occurrences as of the instant, as `Occurrence` has each and says what is shown with its state; and what could not be
 *  read while they were derived. */
export type Arising = {
  readonly obligation: ObligationId;
  readonly matter: Matter;
  readonly modality: Modality;
  readonly obligor: EntityId;
  readonly dueInText?: DueInText;
  readonly occurrences: readonly (Pick<
    Occurrence,
    "key" | "trigger" | "triggerRemoved" | "matchRemoved" | "due" | "isDueUnfound" | "state" | "reason"
  > &
    Pick<Occurrence["derivation"], "sourceInForce" | "sourceEnded">)[];
  readonly unread: readonly SourceUnread[];
};
```
The import of `OccurrenceState` from obligation-forms goes (the passing on of it stays); `DueRead`, `OccurrenceTrigger`, `OccurrenceKey` and `SourceEnded` are still used. `arisingIn`'s "Read by `slice/plans`" becomes "Read by `ui/subjects`".

## The code, src/occurrence-reads.ts `readArising`
- Of the obligation: `dueInText` from `held.versions.at(-1)?.dueInText`, left out where it is `undefined`, kept where `null`.
- Of each occurrence, beside what is there: `reason: o.reason`; `isDueUnfound` only where `o` has it; `sourceInForce: o.derivation.sourceInForce`, whole, its `removed` with it.
- Nothing else of the derivation, and no version number, passage or match. `everyDutyMet` is unchanged: `met` reads `due`, `state` and `sourceEnded`, which stay where they are.

## Who may be told: agreed
`seenHeld` asks every version's passages and norms, and `deriveAll` takes the call's own `ctx`, for the source's answer as for the reason. Each of the new fields is what `occurrencesOf` and `readObligation` answer the same caller. Nothing is told that they couldn't read there.

## The cases, test/workers/arising-doubt.cases.ts
A document as the matter; each compared with what `occurrencesOf` and `readObligation` answer the same call, so that no expected value is written twice.
1. A stated day, past, by the pattern of due-in-text.cases.ts: not given (`false`, undetermined, `due_day_not_found`); not told (`null`, overdue, reason `null`); given (`true`, overdue); after a revision to a day that is given, the last version's `true`. And a duty whose `due` states no day: the key `dueInText` is absent.
2. Counted from an event whose day isn't given, by day-unfound.cases.ts:41-62: at 2026-03-25 pending, `isDueUnfound` `true`, `dueInText` absent.
3. An order whose end isn't stated, by force.cases.ts:379: overdue, and `sourceInForce.answer` `undetermined` with `boundNotStated`.
Walk each through by hand first. The day reader is given by `world(s, { days })` or in `before`, never both.

## What unit 4 draws (for its builder; not built here)
In the list `due` of `ordersOn`, each line in this order: day, state, reason, doubt on the day, doubt on the source, `endedSaid`, the link.
- reason: `codeWord("obligations", reason)` where it isn't `null`.
- doubt on the day, only where `"due" in by`: nothing where `reason` is `due_day_not_found` and `dueInText` isn't `null`; else `dayDoubt(dueInText)`, and where that is nothing and `isDueUnfound` is there, the new word of notice-due-unfound.md. The table of paper §5 stands by this rule.
- doubt on the source: only beside `overdue` and `met_late`, where `"answer" in sourceInForce` and the answer is `undetermined`: "screen.due-date.force-beside" and `whyUntold(reason)`, as `doubtBeside` does. The rule that displaced it isn't named here, since its citation would have to be asked for: the link leads to the page that names it.
- `removedSaid` takes `sourceInForce.answer.removed` of each occurrence too, as `wentOf` does of those ahead: what is now shown rests on it.
- the next time, from `occurrencesOf`, is given `sourceInForce: next.derivation.sourceInForce` beside `sourceEnded`; its `reason` and `isDueUnfound` it has.
- made-up answers of test/subjects.test.ts: `next` and `come` (:1682, :1688) need `reason: null`, and `come` `sourceInForce: { heldAs: "practice" }`, or `"answer" in undefined` throws.

## The paper's own decisions
| | |
|---|---|
| §1 the page is that of a proceeding; Port has nothing to draw | agreed: `arisingIn` is asked by ui/subjects src/proceeding.ts alone |
| §3 `Pick` of `Occurrence`, `dueInText` on the obligation, `null` kept | agreed; the day is the duty's, not one time's |
| §3 the contract's text | overruled by the one above |
| §4 `obligations_arising_in`'s text left as it is | agreed: it stands in no list of tools, and 1385 doesn't lift 1313 for it. That it says "and whether all are met", which the op doesn't answer, is left with it |
| §5 drawing with no new word | agreed for `dueInText` and the source; one new word for `isDueUnfound` |
| §7 cases | changed above |
| §8 `sourceInForce`: a notice, and mended here | agreed, 1 above |
| §8 `isDueUnfound`, "a matter of that page" | overruled: `Arising` answers it now, the page draws it by its notice |
| §8 the lists of ui/question and ui/matter | flaws that a member meets, notice-question-times.md and notice-plan-times.md; not for this unit |

## Beside the code
docs/engineering/slices/port/owed/b24-late.md, "Must act": `substrate/obligations` `Arising`, `arisingIn` -> `ui/subjects`: draw the five as above, with unit 4; until then the page says what it did. pr.md: nzdvr4ere isn't closed until unit 4 draws it, nor the notice made of notice-in-force.md. left.md, "To run": substrate/obligations, and edge/words (a changed type of a contract). Types: substrate/obligations, ui/subjects, slice/plans.
