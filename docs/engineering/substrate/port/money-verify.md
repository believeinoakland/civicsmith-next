# `substrate/money`: blind verification

Verified against the canon entries the package implements (`bb0wwv`, `twykxh`, `p3t6zb` and every key cited in `contract.ts`), the contracts of its dependencies, the four standards groups (`8d8r8x`, `t0er24`, `sb2bzx`, `emxdxn`), and `src/` and `test/`. I did not read the port report.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-money` passes (34 tasks; money's 58 cases pass). `pnpm exec biome check packages/substrate/money` passes. No open notices on `bb0wwv`.

The probes were extra workerd cases run with the package's own `support.ts`, plus plain-Node probes of `found/calc`, all kept in the scratchpad. The results quoted below are what those probes printed.

Severity: **defect** means the code breaks a canon entry or a contract promise. **Gap** means a promise is untested, tested weakly, or left unsettled. **Standard** means a departure from the coding, commenting, test or words-as-codes standards.

## Findings

### V1 (defect): money fact ids are declared sequential, but the old record minted them opaque
- **Where:** `contract.ts:88-89`, `src/declare.ts:39`, `test/workers/facts.cases.ts:50`
- **What:** `MONEY_FACT_ID` is `declareIdKind("MNY", "sequential", null, false)`, and its doc says this is "the old record's form, so every id already written stays valid". In the old record, `MNY` is opaque: `bio-plane/src/record-grammar/ids.mjs` has `row('MNY', 'money', 'opaque')` among the "T33's new objects, rows of their owners' tables: opaque", and `money/index.mjs:592` mints it through `allocId`, which follows the row's form. Because no legacy form is declared, an id already written (`MNY-YYYY-<16 chars>`) does not parse under the new kind. A sequential counter also tells a reader how many facts were minted, including facts on documents they may not see. That is the reason the old table gives for making `EVT`, `MNY` and `CALC` opaque. `substrate/time` declares `EVT` as `opaque` with legacy `sequential`. `MSR` is correctly sequential.
- **Breaks:** `a7ncz0` (ids already written stay valid; opaque ids "minted only by the act that creates them"); the contract's own doc promise; `m6svhy` (counts leak what the sight withholds).

### V2 (defect): the row-kind resolver ignores the sight it is given
- **Where:** `src/start.ts:344`
- **What:** the resolver is `(id) => factRow(state, id) !== null`. `kernel/record`'s `RowResolver` is `(id, sight) => boolean`, and its contract says "an id it does not hold, and one the sight may not see, are both `false`". It is called at the gate, in cascades and in `heldAndVisible`.
- **Evidence:** a probe recorded a fact on a document restricted to project A. For Bo, `readFact` refuses `fact_unknown`, but `heldAndVisible(record, bo, id)` answers `{ok: true, value: {held: "row", owner: "@civicsmith/substrate-money"}}`. So a bundle can cite a hidden fact past the gate, and any package can learn that the fact exists. The comment at `start.ts:330-332` ("the record gives it a bare sight, which cannot judge the document") no longer matches the record's contract. `Sight` carries the projects a restricted document is judged by.
- **Breaks:** `kernel/record` `RowResolver`'s promise; `m6svhy`; `gkb9v6`.

### V3 (defect): reconcile answers "consistent" whenever `found/calc` cannot settle the comparison
- **Where:** `src/sums.ts:353-360`
- **What:** a difference in the figures is named only when `relate` answers `lower` or `higher`. An approximate figure "settles nothing" in `relate` (`approximate_unsettled`), so any approximate reading is consistent with any other figure in the same currency.
- **Evidence:** a probe reconciled "about $2 million" with "$5", with every other axis equal, and got `{ consistent: true }`.
- **Breaks:** `08rvry` ("consistent" only where the two are equal, or equal within the coarser one's precision; otherwise name each dimension that differs) and `n8e337`. "About $2 million" is not $5 within any precision.
- **Also:** a value difference that no precision covers is named `rounding` (the test at `reads.cases.ts:271-276` expects "$2.1 million" against "$2,500,000" as `rounding`). That states a cause the readings do not show.

### V4 (defect): `stateCheckParameter` throws on a check name inherited from `Object.prototype`
- **Where:** `src/checks.ts:241-242`
- **What:** `check in CHECK_PARAMETERS` is true for `constructor`, `toString`, `hasOwnProperty` and the like. The next line then calls `.includes` on a function.
- **Evidence:** a probe called `{check: "constructor", ...}` and it threw `TypeError: CHECK_PARAMETERS[check2].includes is not a function` instead of refusing `vocabulary_unknown`.
- **Breaks:** `19f91f` (an expected refusal is a code, never an exception); the contract's `VocabularyUnknown`.

### V5 (defect): the same table row is written twice under two bindings
- **Where:** `src/record.ts:236`
- **What:** the duplicate key is `${table}:${binding}:${row}`.
- **Evidence:** a probe adopted two bindings of one table and wrote row 2 under each. The answers were `written: MNY-2026-0001` and then `written: MNY-2026-0002`: two live facts for one row.
- **Breaks:** `t9qem8` ("no row is written twice"; "a repeat request writes no row whose live money fact is already held"); the contract's promise on `writeFactsFromTable` ("a row already written is listed with its held fact").

### V6 (defect): a machine-written fact whose identifier was written in another form is graded as testimony by the machine
- **Where:** `src/facts.ts:363-374`, `src/record.ts:161-166`
- **What:** `sideGrade` compares the party's identifier as written with the entity's identifiers, which `substrate/entities` holds in the space's normal form. `entityByIdentifier` resolves "v999" to the entity holding "V-999", so the row is written. Its grade then finds no exact match and falls back to `{scale: "testimony", letter: "D", author: "machine:substrate-money"}`.
- **Evidence:** the probe's row with payer "v999" was graded `from: testimony D, author machine:substrate-money`, and `weaker` was the same.
- **Breaks:** `gt5tke` and `5zrebd` (matched by an identifier at both ends); `c5jc81` (testimony is a member's firsthand account, never the machine's). A member's typed identifier in another form ("V100") is also graded D.

### V7 (defect): a fact's `concerns` answer lines and events the caller may not see
- **Where:** `src/facts.ts:397-401` and `422` (`factView`), `src/handle.ts:310` and `328` (`moneyLane`)
- **What:** `concernsOf` returns every target held. On writing, lines are checked through the line reader with the writer's sight, and events through `eventOf`. On reading, nothing is filtered by the reader's sight.
- **Evidence:** in a probe, Ann recorded a fact concerning `LIN-2026-0001`. The line was then made unreadable, and Bo's `readFact` still answered `concerns: ["LIN-2026-0001"]`. The timeline lane copies the same ids into each item's `concerns`.
- **Breaks:** the `LineReader` promise ("visible to the call's sight"); `p80hn5` and `ztmym0`'s principle that a project's thinking is hidden; `gkb9v6`. The task named this probe: "a line hidden from the caller".

### V8 (defect): a detector may be labeled and described with words the canon forbids
- **Where:** `src/detectors.ts:205-208`, `idFor` at `168-178`
- **What:** label, denominator and derivation are checked only for blank text and length.
- **Evidence:** a probe defined a detector labeled "Suspicious payments: violation" with derivation "a breach of trust". It was accepted as `suspicious-payments-violation`, and that derivation is carried into every `Noticed` it raises.
- **Breaks:** `qqdv3m` ("No result, label or text says 'violation', 'breach', 'conflict' or 'suspicious'"); `zh6z2q`.

### V9 (defect): a side of a contract's money with no fact is answered as an exact zero
- **Where:** `src/checks.ts:113-117`, `src/sums.ts:314` and `330` (`NOTHING`)
- **What:** `sumOf([])` answers `{value: "0", sign: "+", precision: "exact"}` with no currency.
- **Evidence:** a probe read a contract with no facts and got `committed` and `paid` each as an exact zero. The test at `checks.cases.ts:88-99` asserts the same, and does so for Bo even though a paid fact is held and only hidden from him. Within money itself, `contractChecks` treats the same empty side as `undetermined: no_paid_held`.
- **Breaks:** `zxxqde` ("never a default and never zero"); `zdtd89` (a side's sum or the rule's refusal, never a stated figure). `MoneySide`'s `refused: ForeignCode` could carry it.

### V10 (defect, needs a ruling to confirm): the team's own fiscal year replaces every body's fiscal year in the profile
- **Where:** `src/period.ts:477-481`, `test/workers/facts.cases.ts:188-190`
- **What:** once the team states a fiscal year, every fiscal label is placed under it, whichever body the label names. The test asserts that Town of Harbor's "FY2026" becomes 2026-01-01/2026-12-31, while the profile holds Harbor's year as July to June (2025-07-01/2026-06-30).
- **Breaks:** `xsghym` ("A body's fiscal year is read from the jurisdiction profile that holds the body"). `kernel/instance`'s doc ("so the profiles' fiscal years govern again") can be read either way, so this may need a canon question. As written, a source's "FY2026" for the City is silently moved six months whenever the team states its own year.

### V11 (defect): a declared flow's checks drop events the caller may not see instead of withholding the check
- **Where:** `src/checks.ts:418-430`, `src/flows.ts:116` and `131-133`
- **What:** `ofKind` and `eventsRelated` filter out the placed and amending events the caller cannot see. The check is then answered over the rest. `answered` withholds only on unseen facts.
- **Evidence:** reading the code, a hidden signing event makes `flow_signed_against_award` answer from the award alone. It answers `undetermined: no_signed_held`, which counts the hidden input as absent.
- **Breaks:** `flowChecks`' contract promise ("A check that read a fact or an event the call's sight may not see is withheld from the answer and not counted"); `gkb9v6`.

### V12 (defect): a bound row's amount with a scale word is refused although the row states its currency
- **Where:** `src/record.ts:193-194` and `167-170`
- **What:** `withCurrency` prefixes the currency only when the amount has no letter. "2.1M" passes the first check `readFigure(f.amount, currency)`, but the judged text "2.1M" carries no currency.
- **Evidence:** a probe row with amount "2.1M" and currency "usd" was refused `figure_malformed`.
- **Breaks:** `883tks` (facts are written from adopted column roles); `zmnmcn`.

### V13 (defect): a bound row's day is placed in UTC where the jurisdiction holds no zone
- **Where:** `src/record.ts:152`
- **What:** `state.zone() ?? "UTC"` invents a zone. `recordFact` refuses `period_malformed` in the same case (`period.ts:475-476`).
- **Breaks:** `w1n2k5` (the period is held with its precision and zone); `twx33c` (no default where the profile states nothing).

### V14 (gap): a detector run that `found/calc` refuses or leaves undetermined is dropped silently
- **Where:** `src/detectors.ts:431-438`
- **What:** `!evaluated.ok`, and any result other than `higher`, both answer `null`. In a plain-Node probe of a recipe shaped like the tests', a population spanning two periods or two currencies was refused `sum_mixed_period` or `sum_mixed_currency`. Every `pattern` or `contract` detector over facts of more than one period therefore notices nothing, and nothing is held or counted to say so.
- **Breaks:** `zxxqde` (undetermined is given with its reason and counted apart); `7078en` (the denominator is carried). No case covers a population that spans two periods.

### V15 (gap): an inclusion taken up from a proposal carries a code as the member's reason
- **Where:** `src/proposals.ts:22` and `125-130`
- **What:** the member's act is held with the reason `taken_up_from_proposal`. Neither the edited uptake nor the own-words uptake can carry a reason. The inclusion is also not checked to be in a trail (`MoneyProposal` says "a fact's inclusion in a trail"), so an attribution set takes one too.
- **Breaks:** `frem8t` ("each inclusion ... is the member's act, with a reason"); `0htwma`.

### V16 (gap): the debt-service row's date is that of the event with the lowest id
- **Where:** `src/checks.ts:149-155`
- **What:** `events[0]` comes from `ORDER BY target`, and event ids are opaque. A debt fact concerning two dated events (an authorizing resolution and a payment, say) is grouped by whichever id sorts first, not by a governing date. Debt facts concerning no dated event are dropped from the schedule and are not answered as undated.
- **Breaks:** the `contractMoneyReader` promise ("grouped by the governing date of the event each concerns"); `1h6fmx`. Untested.

### V17 (gap): `fundTypeOf` promises the basis but the type does not carry it
- **Where:** `contract.ts:878-884`, `src/funds.ts:335-340`
- **What:** the doc says "answers its type with who set it, when and on what basis". The answer type and the implementation have no basis, though `FUND_TYPE` stores it.
- **Breaks:** `xh1y8s` (the doc states the promise the type keeps); `44bnqh`.

### V18 (gap): `followFlow`'s codes are still not settled in the contract
- **Where:** `contract.ts:850-860`, `src/flows.ts:199-202`
- **What:** the contract still lists only `ArgumentsMalformed | EntityUnknown | DepthOver | KindUnregistered`, and the implementation throws on `answer_nonconforming` and on any foreign code. Throwing may be right, since the flow kind's only read is money's own `neighboursOf`, which pages consistently. But the contract does not say so, which leaves the traverse port's open item (`traverse-port.md`) unsettled. The same throw sits in `walked()` (`flows.ts:97-101`) for time's kinds.
- **Breaks:** `xh1y8s`; `19f91f`.

### V19 (gap): contract items and refusal codes that are untested or tested weakly
- **Where:** `test/workers/*`
- **What:**
  - `own_words_required` (`acceptMoneyProposal`) is never exercised.
  - Lines hidden from a caller cannot be tested: the line-reader fake ignores the context (`support.ts:378`).
  - No case shows that a money fact resolves as a citation target through `kernel/record` (`heldAndVisible` or an edge), which is the row-kind promise in `startMoney`'s doc. V2 went unseen because of this.
  - The test named "...and the hub bound names a node's set size" (`flows.cases.ts:66`) tests no hub.
  - `RowRefusal`'s `figure_malformed`, `stage_mismatch`, `period_malformed` and `entity_unknown` are untested for rows.
  - `summable`'s `phase` and `stage` axes are untested, and so are `reconcile`'s `kind`, `phase`, `stage`, `currency` and `parties` dimensions.
  - No case puts `reconcile` up against an approximate reading far off (V3), two bindings of one table (V5), an identifier written in another form (V6) or a detector population spanning periods (V14).
- **Breaks:** `2nzkzj` (a test proves each contract promise); `c5whws` (a test's name says what it shows).

### V20 (gap): eventsConcerning ignores hubs and truncation
- **Where:** `src/flows.ts:104-119`, and its use in `checks.ts:67`
- **What:** a contract concerned by more events than time's hub bound is answered with no award events. Committed is then read as nothing, and the checks answer `no_committed_held` instead of saying the walk was cut.
- **Breaks:** `r6qz6p` (an absence names the level searched); `zxxqde`. Untested.

### V21 (defect): `writeFactsFromTable` reports unlisted refusals as `vocabulary_unknown`
- **Where:** `src/record.ts:251`
- **What:** a row refused with `arguments_malformed`, `fact_unknown`, `lines_unreadable` or any other code outside `ROW_CODES` is listed as `vocabulary_unknown`, which names a fault the row does not have.
- **Breaks:** `19f91f` (a refusal carries a code its contract lists, truly).

### V22 (standard): SQL with literal values written into the statement text
- **Where:** `src/checks.ts:96` (`purpose = 'attribution'`), `145` (`f.kind = 'debt'`), `190` (`contract = ''`)
- **Breaks:** `mxqax7` ("every value is bound, never spliced in").

### V23 (standard): item docs enumerate refusal codes
- **Where:** `contract.ts:176-179` (`lines_unreadable`), `211-213` (`bindings_unreadable`), `222-224` (`hypothesis_cited`, `hypotheses_unreadable`)
- **Breaks:** `xh1y8s` ("the item's doc comment does not enumerate them").

### V24 (standard): tests without the citation of the requirement they prove, and one that proves what the compiler proves
- **Where:**
  - `detectors.cases.ts:257` ("a payee that is a person is never a subject", `qqdv3m`)
  - `checks.cases.ts:88` (`m6svhy`, `zdtd89`) and `256` (`gdeste`)
  - `flows.cases.ts:66` (`m6svhy`) and `79` (`qyacpe`)
  - `facts.cases.ts:508` (`5zrebd`, `m6svhy`)
  - `facts.cases.ts:85` asserts `"ours" in read.fact` is false, which the type already proves.
- **Breaks:** `c5whws`; `jjnbmj`; `2nzkzj`.

## Things checked that held

- **Sums across axes:** `summable` names each differing axis with its values. Periods are compared by span, so containment is refused. Transfers between funds are flagged. Withdrawn facts are refused `fact_withdrawn`.
- **Figures:** exact decimals throughout. Figures are held as `found/calc` reads them, ranges kept with both bounds, and a figure with no currency is refused.
- **Workers safety:** no module-level mutable state; every `call` is awaited; the clock is read only through the given `Clock` (`state.ts:105-118`); no randomness is used.
- **Nothing brought that the contract excludes:** no TODO, FIXME or XXX, no old ids in comments, no foreign tables named in SQL.
- **The `startMoney` rename:** the refusal detail is `kernelCode`, as item 292 asks.
- **Detectors:** on by default, switched per project by a joined contributor, and gated at no more than 20% false alarms on a named gold set (item 171; `wj61f9`, `tzr9r5`, `4ehffh`).
