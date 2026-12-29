# Port report: `substrate/money` (level 2)

Mode RESHAPE from the old `bio-plane/src/money` and `src/money-checks`. Branch `claude/sub-l2-money`.

## What was done

- `src/declare.ts`, `tables.ts`, `state.ts`, `start.ts`, `handle.ts`: `MONEY_PACKAGE` (14 tables, meaning scope), `MNY`/`MSR`, the closed lists, 27 ops, `MONEY_WORK_KINDS`, the three slots (closed at the first call served); `startMoney` registers `MNY` as a row kind with `kernel/record`, `money_flow` and its read with `kernel/dimension`, `money-detectors` with `kernel/scheduler`.
- `judge.ts`, `record.ts`, `period.ts`, `facts.ts`, `funds.ts`: one write site judging figure (`found/calc`, currency required), axes, period, parties, balance class, buys, concerns, one source, adjusts, inquiry, hypotheses; withdrawal, attestation, rows from a bound table; grades earned at each read.
- `reads.ts`, `sums.ts`, `sets.ts`, `flows.ts`, `checks.ts`, `detectors.ts`, `proposals.ts`: every read and act of the contract; contracts' money reader and debt schedule; the money lane.
- Not brought: ingest markers (G55), the jurisdiction-view cache, listeners (R23), `checkConstant`, `factBySource`, trail rows (R25), set neighbours (R35), promotion projection (R5), scheme codes (`money_codes`, D14), words, ops maps, declared-op tables, the shipped detector.

## Tests

All 173 old tests (`test/m/money`, `test/m/money-checks`) pass on the old code (`node --import ./test/platform-sqlite.mjs --test …`, 173/173); every kept test is among them.

- **Kept, behaviour re-expressed (82):** money record 16, reads 7, rules 9 (R10, R11, R14, R15), sets 5, moneysets 6, connections 3, recorded 2, found 2 (inquiry), refusal-codes 2, t52-w8 2, trail 1 (adjustments beside); checks amounts 10, detectors 6, noticed 6, run 4, sight 1.
- **Assertions changed on purpose (not weakened):** codes replace reasons; a repeat withdrawal is `fact_withdrawn`; a detector with no switch is on (`wj61f9`), not off; a period states its zone; an unknown field is `arguments_malformed`.
- **Dropped (91):** ops maps, declared ops, fixtures, words and sentences, refusal catalogue rows (checks, declared-ops, fixtures x2, ops, refusals x2, refusal-census, hint, notice), ingest markers and the view cache (g55), team zone, `checkConstant`/`factBySource`, trail rows and set neighbours, listeners, budget slices and cursors, the read-contract table (R19), calc's own figure parsing (mm1).
- **Added:** 58 workerd cases (`test/workers/*.cases.ts`, seven files) over a real store, record, ops, registry, scheduler, work, entities, traverse, time, `kernel/instance` (the team's fiscal year set through `setTeamFiscalYear`) and `kernel/authority` (its contribute reader, beside a fake): every contract item and every refusal code the code can reach, sight on every read, the slots with fakes of their exact types. `tools/workers-test` not extended.

## Contract changes (users from `grep` of `packages/*/*/contract.ts` and `src`)

1. `MONEY_WORK_KINDS` added: `startMoney` is given a `WorkHold` already bound, so the composition root must bind the kinds (as time's `TIME_WORK_KIND`). Users: none.
2. `startMoney`'s detail `code` renamed `kernelCode` (item 292). Users: none.
3. `AuthorityHop.attestation` replaced by `cites`: traverse's hop carries the content cited, not the attestation's id. Users: none.
4. Docs: `recordFact` says its rules are kept at its one write site (a row never reaches the record's gate); `BoundRow` names the fields it reads, `payerSpace`/`payeeSpace` among them (user: `substrate/analysis`, which builds rows); `authorityChain` states that traverse's hops carry no direction.

## Notices taken

`nfhdy62jd` (`xsghym`: the team's own fiscal year read first, else the profiles'; `TeamFiscalYearReader` and `AccountingPeriod` already said so) and `nv7w0j0d9` (traverse's `Walked`: no field changed; money's flows are never timeless). Taken with `--take`; to close with `notices-done` on the pull request. `followFlow`'s codes settled: `answer_nonconforming` or a foreign code from a walk over money's own kind alone is a defect of money's read and throws; no contract change.

## Decisions (technical)

1. **Reading grade:** every single reading (typed, reader, OCR, table) is capture C; a typed figure a second member attests is B; a fact on a fact takes its source's. **Parties' grade:** A where the side's identifier is one its entity holds, else the entity's strongest resolution in the fact's document, else the recorder's testimony D. *Tradeoff:* conservative letters, against no provenance read.
2. **Sight:** a fact follows its root document's sight (copied from the fact it rests on); a table fact follows the binding resolver's answer, so none sees it while the resolver is absent. The row resolver answers a held fact for any sight (as time's V5).
3. **Period:** given as `{ period, fiscal }`; a fiscal label is placed under the team's statement when stated, else the profile's year for the body (by label or alias), as an EDTF band in the period's or the jurisdiction's zone. Sums compare spans, so `2026-03` and its days differ.
4. **Empty side:** a sum of no fact is `0` with no currency. **Committed/paid:** award events are found through time's `concerns` kind, change orders through `amends`, one hop either way.
5. **Checks:** `share` is the one parameter (proportion or percent); derivations are `key=value` codes; a check over an unseen fact is withheld. Flow checks read award and signing events placed in the instance.
6. **Detectors:** ids from the label; subjects per fact, set, contract or payee (never a person); none ships (a shipped detector would need a stated threshold, `g5cxf1`); the run stops at 1 s and stays due.
7. **Table rows** are attributed to `machine:substrate-money`; a row's identity is table, binding and row; fund and account roles are not read.

## Questions (none raised; recommendation followed meanwhile)

1. Technical, `5zrebd`/`883tks`: `entityByIdentifier` admits interface and assistant only, so rows written by `substrate/analysis`' consumer (the scheduler's class) never resolve a party. Recommend entities admit the scheduler to it, or offer a synchronous read for packages.
2. Technical, `bh5774`/`qe1kkf`: traverse's hops state no direction, so the chain of authority and committed's change orders also walk the downward relation. Recommend `Hop` carry the relationship's own direction (time's question 4).
3. Technical, `3ztqd4`: rows never pass the record's gate; money keeps its one-home rules at its write site. Recommend the canon say a row kind's owner keeps them in its transaction.
4. For Bob, `08rvry`: two exact figures that differ, all else equal, have no dimension; money names `rounding`. Recommend adding "amount" to the list.
5. Technical, `xsghym`: whether a team's own fiscal year governs every body's facts or only the team's. Money reads it for every body, as the contract says; recommend the canon say so.
6. Technical, `1h6fmx` (l23a Q2): debt facts on no dated event have no schedule row; recommend contracts' `undated` list.
7. Technical, `BoundRow`: analysis's fund and account roles have no place on a side; recommend analysis give `payerFund`/`payeeFund` with their spaces.

## Fixes

From the blind verifier's report (`money-verify.md`): 21 fixed, 3 rejected. Every fix has a workerd case that would have caught it; 68 cases pass (58 before).

- **V1 fixed.** `MNY` is declared `opaque`, the old record's form (`ids.mjs` row `MNY` opaque, minted through `allocId`), so a counter no longer tells how many facts were minted on documents a reader may not see.
- **V2 rejected.** `RowResolver` gets a bare `Sight`; a fact's sight follows a document's restriction, which no item of `kernel/record` applies to a bare sight, or a binding, which analysis's resolver judges only for a call's context. Owed by `kernel/record` (harvest map §6 item 292, as time's V5); the comment at `startMoney` now says so. A case shows a held fact resolving through `heldAndVisible`.
- **V3 fixed.** An approximate figure is read, as the old record did, as standing for half a unit of its last stated digit, so "about $2 million" against "$5" names `rounding` and against "$2,400,000" is consistent. A difference of two exact figures is still named `rounding` until port question 4 (an `amount` dimension, Bob's) is answered.
- **V4 fixed.** `stateCheckParameter` tests the check with `Object.hasOwn`; `constructor`, `toString` and `__proto__` are `vocabulary_unknown`.
- **V5 fixed.** A row's identity is its table and row, whatever adopted binding names it (`t9qem8`: no row is written twice).
- **V6 fixed.** A side is graded A where its identifier resolved through `entityByIdentifier` to the entity it names when written (held per side), so "v999" or "V100" grade as "V-999" and "V-100" do, and a machine-written fact is never testimony. Found with it: identifiers were looked up at an instant with milliseconds, which civil time cannot place against a day-long holding, so a row with a fiscal label never resolved its parties; the lookup now names the local day.
- **V7 fixed.** What a fact concerns is filtered by the reader's sight (events through time, lines through the line reader, entities through the registry) in `readFact`, `moneyOf`, `factOf` and the money lane; the line-reader fake now judges the caller.
- **V8 fixed.** A detector's label, denominator or derivation saying "violation", "breach", "conflict" or "suspicious" in any form is `text_malformed` (`qqdv3m`; the code's doc says so).
- **V9 fixed.** A contract side with no fact the call may see is the refusal `no_committed_held` or `no_paid_held`, never an exact zero, as the checks already said (`zxxqde`); `sumOf` has no sum of nothing.
- **V10 rejected.** The approved contracts read the team's statement as governing every body's fiscal label (`kernel/instance`: "withdraw ... so the profiles' fiscal years govern again"; money's `TeamFiscalYearReader`); the reading is port question 5, left with the coordinator.
- **V11 rejected.** Time withholds an event the call may not see from the instance it derives and from the walk, as absent (`p80hn5`), so money never reads one and has nothing to withhold; withholding on an event money is never told of would need time to say it exists.
- **V12 fixed.** The row's currency is put before an amount that reads with none, a scale word ("2.1M") included.
- **V13 fixed.** A bound row is refused `period_malformed` (detail `zone`) where the jurisdiction holds no zone, as `recordFact` is.
- **V14 fixed.** A detector evaluates each subject's facts, and the population, within one kind, phase or stage, basis, currency and period, as a sum must; an evaluation refused or unsettled is held as undetermined and counted apart in `detectorResults`' new `undetermined`.
- **V15 fixed.** An inclusion proposal carries its reason, which the member takes up as proposed or edits, and is held as theirs; a set that is not a trail takes no inclusion proposal (`arguments_malformed`).
- **V16 fixed.** A debt fact is placed at the first dated event it names (as the money lane places it), not the lowest id. A fact with no dated event still has no row: that needs contracts' `undated` list (port question 6).
- **V17 fixed.** `fundTypeOf` answers its basis: the passage (`null` to a call that may not see its document) or the member's word.
- **V18 fixed.** `followFlow`'s doc says why a foreign code or a nonconforming answer is a defect: the flow kind's only read is money's, which refuses nothing and pages consistently. Settles traverse's open item.
- **V19 fixed** (own_words_required rejected). Cases added for hidden lines, a fact resolving through the record, the hub bound (1,001 flows), row refusals `figure_malformed`, `stage_mismatch` and `period_malformed`, summable's phase and stage, reconcile's kind, phase, stage, currency and parties, and V3, V5, V6 and V14. `own_words_required` cannot be reached: neither of money's work kinds vouches; nor can a row's `entity_unknown`, since both parties resolved first.
- **V20 fixed.** A walk to a contract's events cut by a hub or a bound makes committed the refusal `concerning_events_cut` and each check undetermined with that reason (a case with 1,001 events).
- **V21 fixed.** A code outside `RowRefusal` cannot be met by a row's fields, so it throws as a defect instead of being relabeled `vocabulary_unknown`.
- **V22 fixed.** The literals `attribution`, `debt` and `''` are bound.
- **V23 fixed.** The three slots' docs no longer enumerate codes.
- **V24 fixed.** The named cases cite what they prove; the assertion that `ours` is absent, which the type proves, is removed.

### Contract changes (users from `grep` of `packages/*/*/contract.ts`)

1. `MONEY_FACT_ID` is opaque. The type `MoneyFactId` is unchanged; ids it names change form. Users of `MoneyFactId`: `substrate/analysis`, `substrate/obligations`, `substrate/organisations`.
2. `fundTypeOf` answers `FundTypeRead`, adding `basis`. Users: none.
3. `detectorResults` answers `undetermined` beside its page. Users: none.
4. `MoneyProposal`'s inclusion carries `reason` (so `MONEY_WORK_KINDS`' proposal type). Users: none.
5. Docs: `TextMalformed`, `followFlow`, `contractMoneyReader`, `registerLineReader`, `registerBindingResolver`, `registerHypothesisTest`. Users of none.
