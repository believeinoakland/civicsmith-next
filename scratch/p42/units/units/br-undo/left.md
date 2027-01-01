# br-undo: where it stands (pushed, fa48781920 on claude/br-undo; origin/main 397e985cb9 and claude/sm-b23-reads are in)

Built whole: time, judgments, words, contracts, both CLAUDE.md. Types and biome clean, key lists right, avoided words none. **No test has run, none of this has a second reader.**

1. **A reader** of the whole diff, above all src/pieces.ts, src/parting.ts (`partLinks`), import.ts's guard, moves-seen.ts.
2. **Runs, in this order, by `pnpm -w once`:** time test/put-right.test.ts; judgments test/entered-twice.test.ts; then one `pnpm check` each of substrate/time, substrate/judgments, edge/words (calendar: Port B's suites were green). Changed old cases: time events.cases.ts (the cascades of a merge and a split), judgments start.cases.ts (tables).
   Due above them by the record, reckoned before main 397e985cb9 came in: edge/words, substrate/analysis, ui/action, ui/ai, ui/case, ui/document, ui/find, ui/matter, ui/projects, ui/subjects. Why analysis is due wasn't traced.
3. **A reader told too little:** where a parting or joining also moves a day by a paper hidden from somebody, they aren't told of the other change either, since `eventMovesSeen` is asked without the cause. To mend: an optional `cause` in what it is asked, given by slice/determinations (flags.ts, changed.ts) and slice/success-records (successes.ts); it makes their suites due, so do it when they are opened anyway.
4. **Comments in kernel/record-declared and slice/reevaluation** still say of `participant_corrected` only "resolved again to a different entity"; it now also means somebody withdrawn and events joined, split or parted. True in part; to widen when opened.
5. **Arch:** section 11 of design.md (aef3q8, rxzg3q, vydbpq, p3dmzw, the screens).
6. **The pull request** isn't opened (body.md).

## For Port B, ui/subjects (design.md, section 8)
- Event's page: `mergeEvents` may now be offered, with "They are two events after all" (`partEvents`) where `eventPutRight.joined` has an entry; `since` listed with a tick "Belongs to the other one". The form says beforehand that whoever sees something of both reads the reason.
- "They took no part" (`withdrawParticipant`), and a fold "What was put right" (`eventPutRight`).
- Case's page: "This case was entered twice" (`withdrawProceeding`), links both ways (`proceedingPutRight`; names and numbers from each case's own read).
- Refusal codes: `events_not_joined` (the paper says `not_joined`, a name that words has for projects), `proceeding_withdrawn`.

## Ids
Met by the code, once the runs are green: nrsnf3mcc, ntzdaa84m, nk57g0z00. **nxcq6f9rx is met in part:** the untrue sentence is gone, but the notice asks for a code of its own for a role given twice, naming the column, which the paper declines; the refusal's detail already names both. The coordinator settles whether it closes.
