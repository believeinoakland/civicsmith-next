# br-cure-why: left. Head 0aaafe328c, pushed; on b429c7dc6c, origin/main had nothing newer
**Read by nobody but its writer:** all of it (one commit).

## For Port B (claude/sm-b26-cure; merges with it cleanly)
1. **slice/breach-effects src/above.ts, `undoingOf`.** So that a cure linked before gives the better line by itself:
   ```ts
   const fact = datedBy(state, cure.by);
   return fact === null ? null : { shows: cure.by.undone, dated: fact.passage, on: fact.value.value };
   ```
   in place of its last two lines; import `datedBy` for `dayOf`, drop `datedFactOf` if unused. Without it nwxwey0n8 isn't closed: a cure linked before needs the link ended and made anew (the page says so).
2. **Its new `event_withdrawn`.** A cure's `because` falls to "it doesn't hold any more" by itself. A HARM of a withdrawn event reads `breachReads: "undetermined"`, and `whyOver` (slice/success-records src/why-out.ts) would say `breach_no_more`, which isn't so. At the joint, before its last line: if `stirred` has `event_withdrawn`, return `outFor("over")`. `undoneNot` there takes a ctx; nothing here calls it.
3. **ui/matter src/carrying.ts `waitingRow`:** draw `it.out` beside the outcome (also where `holds`): `codeWord("case-checks", it.out.why)`, `cannotGo` alike, the link to `it.out.paper`. ui/case `outWhy` is the pattern. That is Arch's "beside it in Matter"; without it nwz2hvms2 isn't closed. Before the cure is carried Matter has no `out`.

## For the lander
- claude/br-signed and claude/br-hold-follows merge cleanly with this, but for br-signed's own conflict in ui/published src/docket.ts, which comes from br-case-links. br-signed had uncommitted work in slice/case-checks contract.ts when I looked.
- BUILDERS.md's lists: no branded type, no new op, no screen asks a new owner. New codes have their words (`case-checks`).
- Contracts: case-check-forms 88,765 bytes, case-checks 78,887, success-records 46,314.
**Must act:** slice/case-check-forms, slice/case-checks: "Must act: slice/success-records, edge/words, ui/case" (all done here). slice/success-records: "Must act: ui/matter" (draws `out`).
**Suites due, lowest first:** slice/breach-effects, slice/case-check-forms, slice/case-checks, slice/success-records, slice/case-preparation, slice/case-signing, edge/words, ui/case, ui/matter (type of the answer), ui/interface, app/plane by the record; the rest as the record says from the three contracts.

## Open
- Not vouched for: see account.md. Arch to say whether a case should want it; then a want, not a cause here.
- Corner: two lines both found to give the day, the first with another day beside it: the first is kept, and the case says "don't give that day by themselves". Mended only by a document brought in anew. It needs `undoingOf` to offer each such line: a contract change in slice/breach-effects.
