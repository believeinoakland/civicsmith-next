# `substrate/judgments`: blind verification

Verified against the canon entries the package implements (q71nkk, the group ksdhaj and every entry under it), the entries cited in `contract.ts`, its dependencies' contracts (norms, entities, organisations, time, found/court-citations, found/passages) and the four standards groups (8d8r8x, t0er24, sb2bzx, emxdxn). Commit verified: `3ab2d37`.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-judgments` passes (27 tasks, 44 judgments tests). `pnpm exec biome check packages/substrate/judgments` is clean. `canon stale packages/substrate/judgments` lists no stale citations. There are no TODOs, old ids, process words or foreign SQL. The only table reached is `proceeding_facet`, through declared handles with bound values.

Probes were run in workerd from `/tmp/claude-0/s/637556212764/scratchpad/judgments/` (`probe.cases.ts`, `run.test.ts`) over the package's own `test/workers/support.ts`.

Items owed at this port, confirmed:
- `startJudgments` refuses with the `kernelCode` detail (item 292).
- `ReporterCitation` carries `edition`, and `F.2d` never verifies `F.3d` (item 284, dnz3wt). This is tested and was probed.
- A judgment's detail names its passages through `namedDetail` (item 298).
- `canon notices q71nkk` shows no open notices.

## Findings

### V1: defect. An expired stay is taken as the outcome of a pending rehearing, so the read answers "standing"
- **Where:** `packages/substrate/judgments/src/standing.ts:233-247`
- **What:** A rehearing granted counts as resolved once any later treatment of another kind is held. A stay, including one that has already ended, therefore clears it. Neither a stay nor an unrelated modification is an outcome of the rehearing.
- **Evidence (probe):**
  1. An agency decision is affirmed (2010-06-01), then rehearing is granted (2011-01-01). On 2011-06-01 the answer is `undetermined / rehearing_pending`, which is correct.
  2. A stay is then recorded, effective 2011-02-01 until 2011-03-01.
  3. On 2011-06-01 the answer becomes `standing / affirmed`, though no outcome of the rehearing is held.
- **Breaks:**
  - The contract's `StandingReason`: "Standing: an affirmance ... with nothing that ends or stays it and no rehearing granted after it whose outcome is not held."
  - b8a7g7: "Standing is never a default."
- **Note:** The contract's undetermined clause ("has no later treatment held") is looser than its standing clause and should be made to match. The code already treats one kind (a second rehearing granted) as not an outcome, so it does not follow the loose reading either.

### V2: defect. `CITED_TEXT_MAX` is counted in UTF-16 code units, not characters
- **Where:** `packages/substrate/judgments/src/citations.ts:288`
- **What:** The check is `text.length > CITED_TEXT_MAX`. The contract says "The longest text judged, in characters". The package's own `memberText` (`src/shapes.ts:207-211`) counts characters as code points.
- **Evidence (probe):** A text of 60,000 characters outside the Basic Multilingual Plane (120,000 code units) is refused `text_malformed`.
- **Breaks:** The contract's `CITED_TEXT_MAX` doc comment. The package also counts "characters" two different ways.

### V3: gap. A stay's detail rests on a passage and an event that are never named to the core, so they are answered to every viewer of the two ends
- **Where:**
  - `packages/substrate/judgments/src/detail.ts:177-192` (`judgeRelation` answers the bare `StayUntil`)
  - `src/acts.ts:158`
  - `src/standing.ts:186-191` (`stayEnd` uses `until.date` whatever the viewer's sight of `until.cites`)
- **What:** A stay's `until` holds either `{ date, cites }` or `{ event }`. Neither the passage nor the event is named.
  - The core's `relationSeen` checks only the relation's own `cites` and `effective` event, never its detail.
  - The event id of a stay "until an event" is therefore answered, in `readJudgment.treatedBy` and in `StandingAnswer.treatments`, to a viewer who may not see that event. Events have sight: `substrate/time` refuses `eventOf` for one "the call's sight may not see".
  - For a date-ended stay, the date stays in use even where its stating passage would be withheld. The core reads a norm's period bound resting on an unseen passage as "not stated".
  - `DetailValidators.relation` returns `JsonValue` only, never a `NamedDetail`, so the layer cannot name these as item 298 requires. Item 298 also says the layer must not filter sight itself.
- **Breaks:**
  - Item 298 ("a layer names the passages its detail rests on through norms' `namedDetail`").
  - The norms contract's `NamedDetail`: "A layer names every passage its detail holds".
  - qzdqd7 / p80hn5, for the stay's event.
- **Needed:** A notice to `substrate/norms` for a named relation detail, or a contract statement that a stay's end is held outside the detail.

### V4: gap. A `requires` link is accepted from a judgment of any form
- **Where:**
  - `packages/substrate/judgments/src/acts.ts:87-102`
  - `contract.ts:352-357` (`LinkKind`'s doc comment)
- **What:** 0n8ye2 says `requires` "runs from a decree paragraph or a court's or agency's order to a portion of a held policy". `linkJudgment` never reads the judgment's `form`. A `decision` or a `ruling` may therefore record `court_requires`, and the contract does not say whether that is allowed.
- **Breaks:** 0n8ye2. The contract is silent where the canon names the source form. The fix is either a refusal (with a code) or a contract statement of why any form may require.

### V5: gap. `readProceeding` refuses a well-formed date as `date_malformed` when the profile holds no time zone
- **Where:** `packages/substrate/judgments/src/proceedings.ts:252-253`
- **What:** When the jurisdiction view has no `time_zone`, a valid calendar date `at` is refused `date_malformed`.
  - The date is not malformed; the profile lacks a fact.
  - The contract's `readProceeding` names no such case.
  - Reusing the code misreports the cause.
- **Breaks:** g518jn ("A fact the profile does not supply is answered undetermined, never by a default"), and the meaning of norms' `DateMalformed`.

### V6: gap (tests). The paths that hide V1 to V3 are untested, or tested weakly
- **Where:**
  - `packages/substrate/judgments/test/workers/standing.cases.ts:207-221`
  - `test/workers/standing.cases.ts` (whole file)
  - `test/workers/citations.cases.ts:70-78`
- **What:**
  - The rehearing case only records an affirmance after the grant. No case puts a non-outcome treatment (a stay or a modification) after the grant, which is how V1 passes.
  - qzdqd7 is tested only through a withdrawn treatment. No case shows two viewers answered differently, for example a stay until an event one viewer may not see. The file's header claims "read as the viewer may see the treatments".
  - The `CITED_TEXT_MAX` bound is tested with ASCII only, which is how V2 passes.
- **Breaks:** 2nzkzj / gjgwft (a contract promise proved by a test). The contract's `StandingAnswer` promise that "two viewers may be answered differently".

### V7: standard. A policy entry is cited on judgments' validators
- **Where:** `packages/substrate/judgments/src/detail.ts:196`
- **What:** `validators` cites jppjc8 ("A policy captured from confidential material keeps that material's sight ..."). That entry governs policies. A judgment is never restrictable (`start.ts:45-51`, tested in `start.cases.ts:80-82`). A change to jppjc8 would not require a change to this code.
- **Breaks:** jjnbmj (cite where a change to the entry would require a change to the code). The citation should be dropped, or replaced by p80hn5 if a passage-sight entry is meant.

## Probed and found sound
- **Treatments:**
  - A treatment to a law is refused `not_a_judgment`.
  - A judgment treating itself is refused `relation_self`.
  - A stay with an extra key, or an `until` on a non-stay, is refused `detail_refused` (`until_malformed`).
  - A stay until an unknown event is refused `event_unknown`, and a stay date of no calendar `date_malformed`.
  - The agency-only treatments to a court's judgment are refused `relation_ends_refused`.
  - A `requires` link to an ordinance is refused `relation_ends_refused`.
- **Sight:** A judgment whose text rests on restricted material is refused `restriction_refused`. A judgment's own stating passages therefore cannot be withheld from a viewer of the judgment, and the verdict's sight follows the norm's.
- **Pagination:** `judgmentsIn` paginates correctly under a proceeding filter at limit 1, with no item skipped or repeated. `proceedings` and `readProceeding` answer as documented.
- **Workers safety:** No module-level mutable state in `src/`. The clock comes only through `JudgmentsStart.clock`, and there is no randomness. Each op's run is awaited by `provideOp`.
