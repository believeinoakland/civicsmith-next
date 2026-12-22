# Blind verification: `substrate/obligations` level-4 follow-up (V12 revised, event triggers, contracts' `periodOf`)

Branch `claude/l4fix-obligations`, change `4490d4f` (with its report `e8e0101`). Judged against the canon entries the package cites (8ghvb1, zwe76n, pb1xbd, m2h4y2, smaexf, dwgb6w, 0f52ww, 5zj7n7, 6t0dsw, 4ahvgz, p80hn5, vehp3e, sdy0jj, 7knp8b, 0b5p2p), `contract.ts`, the contracts of `substrate/time` (`eventsConcerning`, `placeOf`'s when), `substrate/norms` (`binds`, `Binding`) and `substrate/contracts` (`periodOf`), and the standards groups 8d8r8x, t0er24, sb2bzx, emxdxn.

## Checks

- `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-obligations --filter=...@civicsmith/substrate-contracts`: 35/35 tasks pass (obligations 72, contracts 53, organisations 79, judgments 46, money 82).
- `pnpm exec biome check packages/substrate/obligations packages/substrate/contracts`: clean.
- Citation titles in the diff all match the canon; no TODOs, old ids or process text in the diff.
- Probes: `/tmp/claude-0/s/637556212764/scratchpad/l4fix-obligations/probe.cases.ts`, run in workerd with the package's own test world (`probe.test.ts` beside it).

## Findings

### V1 (defect): a transition shows an event's date from an attestation the reader may not see

- **Where:** `packages/substrate/obligations/src/rests.ts:74-79` (`triggerSeen`); recorded at `src/transitions.ts:83-92`.
- **What is wrong:** the consumer runs with full sight, so it records `trigger.when`, `derivation.triggerDate` and `derivation.dueDate` from the event's governing attestation. A member's sight check looks at only two things: whether `eventOf` succeeds, and whether a participant or concern they can see names the entity. It never checks that the member can see the governing attestation that gives the when. Time shows an event's when only where the call sees its governing attestation (`placeOf`, `src/events.ts:379-380` in time), but the recorded transition gives the date to everyone.
- **Evidence (probe P1):** Ann's public testimony with no date names the clerk. A dated fact from a document restricted to project A then attests the same event, and it governs (it is the first dated attestation). After one firing, Bo's `transitionsOf` answers triggerDate `2026-02-09` and dueDate `2026-03-09`, the same as Ann's. Bo's own `occurrencesOf` derives nothing for the event, but `liveDeadlines` still lists the occurrence for Bo.
- **Breaks:** p80hn5 (a fact from a public document follows that document's visibility); time's when rule (rxzg3q, when shown only through the governing attestation); obligations' `transitionsOf` promise at `contract.ts:893` ("answered only to a call that may see all it rests on"), which also covers `overdueNoticed` and `liveDeadlines`. No test covers this case. The sight case in `events.cases.ts` uses only events whose date and concern come from the same attestation.

### V2 (defect): the consumer's cut drops the newest events, and old events outside the window fill it

- **Where:** `packages/substrate/obligations/src/occurrences.ts:130-138`; `src/transitions.ts:83-92` (`derived.unread` is dropped); the cut is described at `contract.ts:158`; the test `test/workers/events.cases.ts:153` asserts that the newest event gets no transition.
- **What is wrong:** `eventsConcerning` has no window and answers the oldest `EVENTS_CONCERNING_MAX` (500) events first. The window filter (`inWindow`) runs only after the cut. The result:
  - events from before the obligation's window still count toward the 500;
  - once an entity has more than 500 events of the kind, no newer event ever gets a transition, a Noticed item or a live deadline, and this is permanent;
  - the `truncated` unread is pushed but `recordFor` ignores it, so nothing records that the cut happened. The cut is "stated" only in a doc comment, never to a member at run time.
- **Evidence (probe P2):** 500 communications dated 2020-01-10 (before the window), then an obligation declared, then one communication on 2026-02-20. After a firing there are 0 transitions, while the member's `occurrencesOf` derives 1 occurrence.
- **Breaks:**
  - 5zj7n7 (each change of an occurrence's state is recorded);
  - 6t0dsw (an overdue occurrence reaches members once);
  - the task's "bounded, with a stated cut": a cut that silently and permanently excludes the live end is not a stated bound on work.

  The port report's question 1 names the cause. Until time takes a window or a position, the consumer could at least record or surface the truncation, and should not count events from before the window.

### V3 (gap): only obligation reads state a person's binding, not "every read"

- **Where:** the promise is at `packages/substrate/obligations/contract.ts:566` (`declareObligation`: "every read states that binding undetermined with why"); `obligorBinding` is set only in `src/held.ts:204` (`obligationView`).
- **What is wrong:** `occurrencesOf`, `transitionsOf`, `overdueNoticed`, `liveDeadlines`, `arisingIn` and `powersOf` carry no binding. A Noticed item for a person under a law whose binding of them is undetermined does not say so. After a member declares the law a benchmark for that person, the consumer keeps recording "overdue" and `overdueNoticed` keeps raising it. Meanwhile `readObligation` says `benchmark` and `bindingReader` leaves the obligation out.
- **Evidence (probe P3):** a person obligation is held undetermined, then `declareBenchmark` is recorded for the person. `readObligation` then gives `obligorBinding` `{answer: "benchmark", ...}`, yet after a firing on 2026-03-20 `overdueNoticed` answers `["overdue"]`.
- **Breaks:** 8ghvb1 ("stated with its reason") as the contract promises it; the spirit of 7knp8b and sdy0jj (against a benchmark, or an undetermined law, the result is a comparison with the reason). Either narrow the promise to the obligation reads, or carry the binding into the occurrence or derivation and the consumer's reads.

### V4 (gap): a person's obligation whose law later becomes a benchmark can no longer be revised

- **Where:** `packages/substrate/obligations/src/fields.ts:597-604` (`judgeObligor`, which runs on every revision).
- **What is wrong:** once the norms core answers `benchmark` for a person already held as obligor, every `reviseObligation` is refused `obligor_refused`, even one that does not touch the obligor. Only withdrawal, or renaming the obligor, remains. Neither the doc comment on `reviseObligation` nor `ObligorRefused` says this, and no test covers it. The test at `acts.cases.ts` revises the obligor to a benchmarked person, a different case.
- **Evidence (probe P3):** `reviseObligation` with `changes: { exceptions: [] }` is refused `obligor_refused`.
- **Breaks:** xh1y8s (every contract item has a doc comment with its promise); jv1xs8 and nee22w, the member's acts on a held obligation. State the rule in the contract, or judge the obligor on a revision only when the revision names it.

### V5 (gap): contract items tested weakly

- **Where:** `packages/substrate/obligations/test/workers/events.cases.ts`, `acts.cases.ts`.
- **What is wrong:** these paths have no case:
  - the consumer's path when `eventsConcerning` refuses (`src/occurrences.ts:132`, unread `refused`);
  - `obligorBinding` under a court's source (`src/fields.ts:569`, `s.kind === "court"`);
  - `obligorBinding` taken on the read's date rather than the declaration's day, for example an imposition that starts later. `obligationView` passes `day`, and nothing tests that a read before and after the change differ;
  - the when sight in V1;
  - the cut's statement in V2. The case named "an event past the cut is left to members' reads" asserts the drop but never that anything states it.
- **Breaks:** sb2bzx 2nzkzj (each promise proved by a test); a test failing without the change, as the task asked.
